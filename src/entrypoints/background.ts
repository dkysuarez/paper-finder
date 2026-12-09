import { lookupPaper } from '@/lib/api';
import { clearTabState, getTabState, setTabState } from '@/lib/tab-state';
import type { PaperDetectedMessage, PaperIds, RetryLookupMessage, TabState } from '@/lib/types';

const COLORS = { loading: '#8a8f98', found: '#1e9e5a', notFound: '#c0392b', error: '#e08e0b' };

async function setBadge(tabId: number, text: string, color: string) {
  await Promise.all([
    browser.action.setBadgeText({ text, tabId }),
    browser.action.setBadgeBackgroundColor({ color, tabId }),
  ]).catch(() => {
    // La pestaña pudo cerrarse mientras tanto.
  });
}

function sameIds(a: PaperIds, b: PaperIds) {
  return a.doi === b.doi && a.arxivId === b.arxivId;
}

/** Evita que una respuesta lenta pise el estado de una página nueva en la misma pestaña. */
async function stillCurrent(tabId: number, ids: PaperIds) {
  const current = await getTabState(tabId);
  return current?.status === 'loading' && sameIds(current.ids, ids);
}

async function handlePaper(tabId: number, ids: PaperIds) {
  await setTabState(tabId, { status: 'loading', ids });
  await setBadge(tabId, '…', COLORS.loading);

  let next: TabState;
  try {
    const response = await lookupPaper(ids);
    next = { status: 'done', ids, response };
  } catch (err) {
    console.error('[paper-finder] Error consultando el backend:', err);
    next = { status: 'error', ids, message: err instanceof Error ? err.message : String(err) };
  }

  if (!(await stillCurrent(tabId, ids))) return;
  await setTabState(tabId, next);

  if (next.status === 'error') {
    await setBadge(tabId, '!', COLORS.error);
  } else if (next.response.found) {
    const n = next.response.versions.length;
    await setBadge(tabId, n > 9 ? '9+' : String(n), COLORS.found);
  } else {
    await setBadge(tabId, '✕', COLORS.notFound);
  }
}

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message: unknown, sender) => {
    const msg = message as PaperDetectedMessage | RetryLookupMessage | undefined;
    if (msg?.type === 'PAPER_DETECTED' && sender.tab?.id !== undefined) {
      void handlePaper(sender.tab.id, msg.ids);
    } else if (msg?.type === 'RETRY_LOOKUP') {
      // Desde el popup: reintenta con los mismos identificadores.
      void handlePaper(msg.tabId, msg.ids);
    }
  });

  // Al navegar, se borra el resultado anterior; si la nueva página es un paper,
  // el content script lo volverá a detectar.
  browser.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (changeInfo.status === 'loading' && changeInfo.url) {
      void clearTabState(tabId);
      void setBadge(tabId, '', COLORS.loading);
    }
  });

  browser.tabs.onRemoved.addListener((tabId) => {
    void clearTabState(tabId);
  });
});
