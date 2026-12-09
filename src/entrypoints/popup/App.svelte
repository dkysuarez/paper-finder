<script lang="ts">
  import { onMount } from 'svelte';
  import { getTabState, tabKey } from '@/lib/tab-state';
  import {
    SOURCE_LABELS,
    STATUS_LABELS,
    VERSION_HINTS,
    VERSION_LABELS,
    hostName,
    licenseLabel,
  } from '@/lib/labels';
  import type { RetryLookupMessage, SourceName, SourceStatus, TabState } from '@/lib/types';

  let tabId = $state<number | null>(null);
  let tabState = $state<TabState | null>(null);
  let ready = $state(false);
  let copied = $state(false);

  const response = $derived(tabState?.status === 'done' ? tabState.response : null);
  const others = $derived(response ? response.versions.slice(1) : []);
  const doi = $derived(response?.doi ?? tabState?.ids.doi ?? null);
  const arxivId = $derived(tabState?.ids.arxivId ?? null);
  const sourceEntries = $derived(
    response
      ? (Object.entries(response.sources) as [SourceName, SourceStatus][]).filter(([, s]) => s !== 'skipped')
      : [],
  );
  const failedSources = $derived(sourceEntries.filter(([, s]) => s === 'error' || s === 'timeout'));
  const scholarUrl = $derived(
    doi ? `https://scholar.google.com/scholar?q=${encodeURIComponent(doi)}` : null,
  );

  onMount(() => {
    const onChanged = (changes: Record<string, { newValue?: unknown }>, area: string) => {
      if (area !== 'session' || tabId === null) return;
      const change = changes[tabKey(tabId)];
      if (change) tabState = (change.newValue as TabState | undefined) ?? null;
    };
    browser.storage.onChanged.addListener(onChanged);

    (async () => {
      const [activeTab] = await browser.tabs.query({ active: true, currentWindow: true });
      if (activeTab?.id !== undefined) {
        tabId = activeTab.id;
        tabState = await getTabState(activeTab.id);
      }
      ready = true;
    })();

    return () => browser.storage.onChanged.removeListener(onChanged);
  });

  function retry() {
    if (tabId === null || !tabState) return;
    const message: RetryLookupMessage = { type: 'RETRY_LOOKUP', tabId, ids: tabState.ids };
    void browser.runtime.sendMessage(message);
  }

  async function copyDoi() {
    if (!doi) return;
    await navigator.clipboard.writeText(`https://doi.org/${doi}`);
    copied = true;
    setTimeout(() => (copied = false), 1500);
  }
</script>

<main>
  <header>
    <h1>Paper Finder</h1>
    {#if doi || arxivId}
      <button class="id" onclick={copyDoi} title="Copiar enlace DOI" disabled={!doi}>
        {copied ? '¡Copiado!' : doi ? `DOI ${doi}` : `arXiv ${arxivId}`}
      </button>
    {/if}
  </header>

  {#if !ready}
    <p class="muted">Cargando…</p>
  {:else if !tabState}
    <section class="empty">
      <p>No se detectó ningún artículo en esta página.</p>
      <p class="muted">
        Abre la página de un artículo (de una revista, PubMed, arXiv…) y el icono mostrará cuántas
        versiones libres hay.
      </p>
    </section>
  {:else if tabState.status === 'loading'}
    <p class="muted">Buscando en Unpaywall, OpenAlex, CORE, Semantic Scholar y PubMed Central…</p>
  {:else if tabState.status === 'error'}
    <section class="problem">
      <p><strong>No se pudo consultar el servidor.</strong></p>
      <p class="muted">{tabState.message}</p>
      <button class="primary" onclick={retry}>Reintentar</button>
    </section>
  {:else if response?.found && response.best}
    {@const best = response.best}
    <section class="best">
      <div class="tag {best.versionType}" title={VERSION_HINTS[best.versionType]}>
        {VERSION_LABELS[best.versionType]}
      </div>
      <a class="primary" href={best.url} target="_blank" rel="noopener noreferrer">
        {best.pdfUrl ? 'Abrir PDF' : 'Abrir'}
      </a>
      <p class="meta">
        {hostName(best)}
        {#if licenseLabel(best.license)}· {licenseLabel(best.license)}{/if}
      </p>
      <p class="hint">{VERSION_HINTS[best.versionType]}</p>
    </section>

    {#if others.length > 0}
      <h2>Otras versiones ({others.length})</h2>
      <ul class="versions">
        {#each others as v (v.url)}
          <li>
            <a href={v.url} target="_blank" rel="noopener noreferrer">{hostName(v)}</a>
            <span class="tag small {v.versionType}" title={VERSION_HINTS[v.versionType]}>
              {VERSION_LABELS[v.versionType]}
            </span>
            {#if v.pdfUrl}<span class="muted">PDF</span>{/if}
            {#if licenseLabel(v.license)}<span class="muted">{licenseLabel(v.license)}</span>{/if}
          </li>
        {/each}
      </ul>
    {/if}
  {:else}
    <section class="problem">
      <p><strong>No encontramos una versión libre y legal.</strong></p>
      {#if scholarUrl}
        <p class="muted">
          Puedes probar en <a href={scholarUrl} target="_blank" rel="noopener noreferrer">Google Scholar</a>,
          que a veces enlaza copias en webs personales de los autores.
        </p>
      {/if}
    </section>
  {/if}

  {#if failedSources.length > 0}
    <p class="warning">
      Ojo: {failedSources.map(([n, s]) => `${SOURCE_LABELS[n]} ${STATUS_LABELS[s]}`).join(', ')}. El resultado
      puede estar incompleto.
      <button class="link" onclick={retry}>Reintentar</button>
    </p>
  {/if}

  {#if sourceEntries.length > 0}
    <footer>
      {#each sourceEntries as [name, status] (name)}
        <span class="source {status}" title={STATUS_LABELS[status]}>{SOURCE_LABELS[name]}</span>
      {/each}
      {#if response?.cached}<span class="muted">· en caché</span>{/if}
    </footer>
  {/if}
</main>

<style>
  main {
    width: 340px;
    padding: 14px 16px 12px;
  }

  header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 12px;
  }

  h1 {
    font-size: 15px;
    margin: 0;
  }

  h2 {
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--muted);
    margin: 14px 0 6px;
  }

  .id {
    font: 11px ui-monospace, monospace;
    color: var(--muted);
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    max-width: 190px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .muted {
    color: var(--muted);
    font-size: 12px;
  }

  .best {
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 12px;
  }

  .meta {
    margin: 8px 0 2px;
    font-size: 12px;
  }

  .hint {
    margin: 0;
    font-size: 11px;
    color: var(--muted);
  }

  .primary {
    display: block;
    text-align: center;
    margin-top: 10px;
    padding: 8px;
    border-radius: 8px;
    border: none;
    background: var(--accent);
    color: white;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
    width: 100%;
    box-sizing: border-box;
    font-size: 13px;
  }

  .tag {
    display: inline-block;
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--tag-unknown);
  }
  .tag.small {
    font-size: 10px;
    padding: 1px 6px;
  }
  .tag.publishedVersion {
    background: var(--tag-published);
  }
  .tag.acceptedVersion {
    background: var(--tag-accepted);
  }
  .tag.submittedVersion {
    background: var(--tag-submitted);
  }

  .versions {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .versions li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    padding: 6px 0;
    border-top: 1px solid var(--border);
    font-size: 12px;
  }
  .versions a {
    font-weight: 600;
    margin-right: auto;
  }

  .problem p {
    margin: 0 0 8px;
  }

  .warning {
    font-size: 11px;
    color: var(--warn);
    margin: 10px 0 0;
  }

  .link {
    background: none;
    border: none;
    padding: 0;
    color: var(--accent);
    cursor: pointer;
    font-size: 11px;
    text-decoration: underline;
  }

  footer {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 12px;
    padding-top: 8px;
    border-top: 1px solid var(--border);
  }

  .source {
    font-size: 10px;
    padding: 1px 6px;
    border-radius: 4px;
    border: 1px solid var(--border);
    color: var(--muted);
  }
  .source.found {
    color: var(--ok);
    border-color: var(--ok);
  }
  .source.error,
  .source.timeout {
    color: var(--warn);
    border-color: var(--warn);
  }
</style>
