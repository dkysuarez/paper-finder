# Paper Finder

Extensión de navegador (Firefox, Chrome, Edge) que, al abrir la página de un artículo científico, encuentra **todas** sus versiones legales y gratuitas —publicada, manuscrito aceptado o preprint— y te dice cuál conviene abrir.

El icono muestra cuántas versiones libres hay (`3`), `✕` si no hay ninguna y `!` si el servidor falló. El popup muestra la versión recomendada con su licencia y las demás, junto con qué fuentes se consultaron.

La búsqueda la hace [paper-finder-api](https://github.com/dkysuarez/paper-finder-api), que consulta Unpaywall, OpenAlex, CORE, Semantic Scholar, PubMed Central y arXiv a la vez.

## Cómo detecta el artículo

El content script solo lee las etiquetas `<meta>` y la URL de la página, y no envía nada si no encuentra un paper:

- DOI en `citation_doi`, `dc.identifier`, `prism.doi`, `bepress_citation_doi` y similares, o dentro de la URL.
- arXiv por `citation_arxiv_id` o por URLs `arxiv.org/abs|pdf|html/...` (IDs nuevos y antiguos). Para un preprint, el backend busca también si ya tiene versión publicada.

## Desarrollo

```bash
npm install
cp .env.example .env      # WXT_API_BASE apunta al backend
npm run dev               # Chrome
npm run dev:firefox       # Firefox
npm test                  # tests de detección de identificadores
npm run check             # svelte-check / TypeScript
```

Para desarrollo local, arranca el backend con `npm run dev` en `paper-finder-api` (queda en `http://127.0.0.1:8787`).

## Build

```bash
WXT_API_BASE=https://paper-finder-api.<tu-subdominio>.workers.dev npm run zip:firefox
```

`WXT_API_BASE` define tanto la URL que usa la extensión como el `host_permissions` del manifest.

## Estructura

```
src/
  entrypoints/
    content.ts      detección de DOI / arXiv en la página
    background.ts   consulta al backend, badge, estado por pestaña (storage.session)
    popup/          interfaz (Svelte 5)
  lib/
    ids.ts          normalización y detección de identificadores (+ tests)
    api.ts          cliente del backend
    tab-state.ts    estado por pestaña en storage.session
    labels.ts       textos en español
    types.ts        contrato compartido con la API
```
