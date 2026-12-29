# paper-finder

**A browser extension that tells you whether the paper you are looking at has a free, legal version, and takes you to it.**

Open an article page and paper-finder detects the paper, checks five open-access sources at once and shows the result on its toolbar icon. It only links to copies that publishers, repositories or authors already share openly.

## How it works

1. **Detect.** A content script looks for an arXiv ID or a DOI in the page's citation metadata, and then in the URL.
2. **Look up.** arXiv papers link straight to their PDF. For a DOI, the extension calls [paper-finder-api](https://github.com/dkysuarez/paper-finder-api), which queries every source in parallel.
3. **Show.** The icon badge gives the answer at a glance, and the popup has the link.

| Badge | Meaning |
| --- | --- |
| `…` | Searching |
| `✓` | Open-access version found |
| `✕` | No open-access version found |
| `!` | The API could not be reached |

## Sources

When several sources have the paper, the first one in this order is used:

1. [Unpaywall](https://unpaywall.org)
2. [OpenAlex](https://openalex.org)
3. [CORE](https://core.ac.uk)
4. [Semantic Scholar](https://www.semanticscholar.org)
5. [PubMed Central](https://pmc.ncbi.nlm.nih.gov)

A source that fails or doesn't respond correctly is skipped, so the others can still answer.

## Run it locally

You need Node.js and both repositories. The extension expects the API at `http://127.0.0.1:8787`.

**1. Start the API**

```bash
git clone https://github.com/dkysuarez/paper-finder-api.git
cd paper-finder-api
npm install
npm run dev
```

To include CORE, create a `.dev.vars` file in that folder with your own key before starting. Without it, the other four sources still work.

```
CORE_API_KEY=your_key
```

**2. Build the extension** (in another terminal)

```bash
git clone https://github.com/dkysuarez/paper-finder.git
cd paper-finder
npm install
npm run build
```

**3. Load it in Chrome**

Go to `chrome://extensions`, turn on Developer mode, choose **Load unpacked** and select the `.output/chrome-mv3` folder.

For Firefox, `npm run build:firefox` creates the build in `.output/firefox-mv3`. For development with automatic reload, use `npm run dev` or `npm run dev:firefox`.

## Project structure

```
src/entrypoints/
├── content.ts      # Detects the DOI or arXiv ID on the page
├── background.ts   # Calls the API, keeps the result per tab, updates the badge
└── popup/          # Svelte popup with the result and link
```

## Tech stack

TypeScript, [Svelte 5](https://svelte.dev) and [WXT](https://wxt.dev) (Manifest V3) for the extension. [Hono](https://hono.dev) on Cloudflare Workers for the API.

## Current limitations

- It is not in the browser stores yet, and the API has to run on your computer.
- It needs a DOI or a modern arXiv ID (such as `2301.00001`) on the page. It does not search by title.
- The popup is in Spanish.

## Author

**Ali Suárez González** · [GitHub](https://github.com/dkysuarez) · [LinkedIn](https://www.linkedin.com/in/alisuarezgonzalez)
