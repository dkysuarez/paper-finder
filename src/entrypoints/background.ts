type LookupResult = {
  doi: string;
  found: boolean;
  url: string | null;
  source: string;
};

const API_BASE = 'http://127.0.0.1:8787';

export default defineBackground(() => {
  const resultByTab = new Map<number, LookupResult | null>();

  browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === 'ARXIV_DETECTED') {
      if (!sender.tab?.id) return;
      const tabId = sender.tab.id;

      const result: LookupResult = {
        doi: message.arxivId,
        found: true,
        url: `https://arxiv.org/pdf/${message.arxivId}.pdf`,
        source: 'arxiv',
      };

      resultByTab.set(tabId, result);
      browser.action.setBadgeText({ text: '✓', tabId });
      browser.action.setBadgeBackgroundColor({ color: '#2ecc71', tabId });
      return;
    }

    if (message?.type === 'DOI_DETECTED') {
      if (!sender.tab?.id) return;
      const tabId = sender.tab.id;

      if (!message.doi) {
        resultByTab.set(tabId, null);
        browser.action.setBadgeText({ text: '', tabId });
        return;
      }

      browser.action.setBadgeText({ text: '…', tabId });
      browser.action.setBadgeBackgroundColor({ color: '#999999', tabId });

      fetch(`${API_BASE}/lookup?doi=${encodeURIComponent(message.doi)}`)
        .then((res) => res.json())
        .then((data: LookupResult) => {
          resultByTab.set(tabId, data);

          if (data.found) {
            browser.action.setBadgeText({ text: '✓', tabId });
            browser.action.setBadgeBackgroundColor({ color: '#2ecc71', tabId });
          } else {
            browser.action.setBadgeText({ text: '✕', tabId });
            browser.action.setBadgeBackgroundColor({ color: '#e74c3c', tabId });
          }
        })
        .catch((err) => {
          console.error('[paper-finder] Error consultando el backend:', err);
          browser.action.setBadgeText({ text: '!', tabId });
          browser.action.setBadgeBackgroundColor({ color: '#f39c12', tabId });
        });

      return;
    }

    if (message?.type === 'GET_DOI_FOR_TAB') {
      const result = resultByTab.get(message.tabId) ?? null;
      sendResponse({ result });
      return true;
    }
  });

  browser.tabs.onRemoved.addListener((tabId) => {
    resultByTab.delete(tabId);
  });
});