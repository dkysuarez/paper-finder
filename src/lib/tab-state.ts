import type { TabState } from './types';

// storage.session sobrevive a que el service worker de MV3 se duerma,
// a diferencia de una variable en memoria, y se borra al cerrar el navegador.

export const tabKey = (tabId: number) => `tab:${tabId}`;

export async function getTabState(tabId: number): Promise<TabState | null> {
  const key = tabKey(tabId);
  const data = await browser.storage.session.get(key);
  return (data[key] as TabState | undefined) ?? null;
}

export async function setTabState(tabId: number, state: TabState): Promise<void> {
  await browser.storage.session.set({ [tabKey(tabId)]: state });
}

export async function clearTabState(tabId: number): Promise<void> {
  await browser.storage.session.remove(tabKey(tabId));
}
