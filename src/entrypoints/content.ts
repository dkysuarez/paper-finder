import { detectPaperIds } from '@/lib/ids';
import type { PaperDetectedMessage } from '@/lib/types';

export default defineContentScript({
  // Hace falta en todas las páginas porque los papers viven en miles de dominios,
  // pero el script es mínimo: solo lee <meta> y la URL, y no envía nada si no hay paper.
  matches: ['<all_urls>'],
  runAt: 'document_idle',
  main() {
    const metas = Array.from(document.querySelectorAll<HTMLMetaElement>('meta[name], meta[property]')).map((m) => ({
      name: m.getAttribute('name') ?? m.getAttribute('property') ?? '',
      content: m.content ?? '',
    }));

    const ids = detectPaperIds(metas, window.location.href);
    if (!ids.doi && !ids.arxivId) return;

    const message: PaperDetectedMessage = { type: 'PAPER_DETECTED', ids };
    browser.runtime.sendMessage(message).catch(() => {
      // El background puede estar reiniciándose; no es grave.
    });
  },
});
