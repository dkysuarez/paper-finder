<script lang="ts">
  import { onMount } from 'svelte';

  type LookupResult = {
    doi: string;
    found: boolean;
    url: string | null;
    source: string;
  };

  let result: LookupResult | null = $state(null);
  let noDoiDetected: boolean = $state(false);
  let loading: boolean = $state(true);

  onMount(async () => {
    const [activeTab] = await browser.tabs.query({
      active: true,
      currentWindow: true,
    });

    if (activeTab?.id) {
      const response = await browser.runtime.sendMessage({
        type: 'GET_DOI_FOR_TAB',
        tabId: activeTab.id,
      });
      result = response?.result ?? null;
      noDoiDetected = result === null;
    }

    loading = false;
  });
</script>

<main>
  <h1>paper-finder</h1>

  {#if loading}
    <p>Buscando...</p>
  {:else if noDoiDetected}
    <p>No se detectó ningún paper en esta página.</p>
  {:else if result?.found}
    <p class="status ok">✓ Versión de acceso abierto encontrada</p>
    <a href={result.url} target="_blank" rel="noopener noreferrer">
      {result.url}
    </a>
  {:else}
    <p class="status no">✕ No se encontró versión de acceso abierto</p>
    <p class="doi">DOI: {result?.doi}</p>
  {/if}
</main>

<style>
  main {
    width: 300px;
    padding: 16px;
    font-family: system-ui, sans-serif;
  }

  h1 {
    font-size: 16px;
    margin: 0 0 12px 0;
  }

  .status {
    font-weight: bold;
  }

  .status.ok {
    color: #27ae60;
  }

  .status.no {
    color: #c0392b;
  }

  a {
    display: block;
    word-break: break-all;
    font-size: 13px;
  }

  .doi {
    font-size: 12px;
    color: #666;
  }
</style>