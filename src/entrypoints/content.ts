export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    const arxivId = detectArxivId();

    if (arxivId) {
      console.log('[paper-finder] arXiv ID detectado:', arxivId);
      browser.runtime.sendMessage({
        type: 'ARXIV_DETECTED',
        arxivId: arxivId,
      });
      return;
    }

    const doi = detectDoi();

    if (doi) {
      console.log('[paper-finder] DOI detectado:', doi);
    } else {
      console.log('[paper-finder] No se detectó DOI ni arXiv ID en esta página.');
    }

    browser.runtime.sendMessage({
      type: 'DOI_DETECTED',
      doi: doi,
    });
  },
});

function detectDoi(): string | null {
  const metaDoi = document.querySelector('meta[name="citation_doi"]');
  if (metaDoi) {
    const content = metaDoi.getAttribute('content');
    if (content) return content.trim();
  }

  const urlMatch = window.location.href.match(/10\.\d{4,9}\/[^\s&?#]+/);
  if (urlMatch) return urlMatch[0];

  return null;
}

function detectArxivId(): string | null {
  // 1. Meta tag estándar que usa arXiv en sus propias páginas.
  const metaArxiv = document.querySelector('meta[name="citation_arxiv_id"]');
  if (metaArxiv) {
    const content = metaArxiv.getAttribute('content');
    if (content) return content.trim();
  }

  // 2. Patrón en la URL: arxiv.org/abs/2301.00001 o arxiv.org/pdf/2301.00001
  const urlMatch = window.location.href.match(
    /arxiv\.org\/(?:abs|pdf)\/(\d{4}\.\d{4,5})/i
  );
  if (urlMatch) return urlMatch[1];

  return null;
}