import type { PaperIds } from './types';

const DOI_RE = /^10\.\d{4,9}\/\S+$/;
const DOI_IN_TEXT_RE = /10\.\d{4,9}\/[^\s&?#"'<>]+/;
const ARXIV_NEW_RE = /^\d{4}\.\d{4,5}$/;
const ARXIV_OLD_RE = /^[a-z-]+(\.[a-z]{2})?\/\d{7}$/;

/** Etiquetas <meta> donde las editoriales y repositorios publican el DOI. */
export const DOI_META_NAMES = [
  'citation_doi',
  'dc.identifier',
  'dc.identifier.doi',
  'prism.doi',
  'bepress_citation_doi',
  'rft_id',
  'eprints.id_number',
];

const ARXIV_META_NAMES = ['citation_arxiv_id'];

function count(text: string, char: string): number {
  return text.split(char).length - 1;
}

/** Igual que normalizeDoi del backend: forma canónica o null. */
export function normalizeDoi(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let doi = raw.trim();
  try {
    doi = decodeURIComponent(doi);
  } catch {
    // Se usa tal cual.
  }
  doi = doi
    .replace(/^(?:https?:\/\/)?(?:dx\.)?doi\.org\//i, '')
    .replace(/^(?:info:)?doi:\s*\/?/i, '')
    .toLowerCase()
    .replace(/\/(?:full|pdf|epdf|abstract|summary|fulltext|html|meta)$/i, '')
    .replace(/[.,;:\]}'"]+$/, '');
  while (doi.endsWith(')') && count(doi, '(') < count(doi, ')')) doi = doi.slice(0, -1);
  return DOI_RE.test(doi) ? doi : null;
}

export function normalizeArxivId(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const id = raw
    .trim()
    .replace(/^arxiv:\s*/i, '')
    .replace(/v\d+$/i, '')
    .toLowerCase();
  return ARXIV_NEW_RE.test(id) || ARXIV_OLD_RE.test(id) ? id : null;
}

/** Busca un DOI dentro de un texto cualquiera (URL, valor de meta...). */
export function findDoiInText(text: string | null | undefined): string | null {
  const match = text?.match(DOI_IN_TEXT_RE);
  return match ? normalizeDoi(match[0]) : null;
}

/**
 * Detecta los identificadores del paper a partir de las etiquetas meta y la URL.
 * Recibe los datos ya extraídos para poder probarla sin un DOM.
 */
export function detectPaperIds(metas: { name: string; content: string }[], url: string): PaperIds {
  const byName = (names: string[]) =>
    metas.filter((m) => names.includes(m.name.toLowerCase())).map((m) => m.content);

  let arxivId: string | null = null;
  for (const value of byName(ARXIV_META_NAMES)) {
    arxivId = normalizeArxivId(value);
    if (arxivId) break;
  }
  if (!arxivId) {
    const m = url.match(/arxiv\.org\/(?:abs|pdf|html)\/([a-z-]+(?:\.[a-z]{2})?\/\d{7}|\d{4}\.\d{4,5})/i);
    if (m) arxivId = normalizeArxivId(m[1]);
  }

  let doi: string | null = null;
  for (const value of byName(DOI_META_NAMES)) {
    // dc.identifier puede contener ISBN, URLs, etc.: solo vale si hay un DOI dentro.
    doi = findDoiInText(value);
    if (doi) break;
  }
  if (!doi) doi = findDoiInText(url);
  // El DOI genérico de arXiv no aporta nada si ya tenemos el ID.
  if (doi?.startsWith('10.48550/') && arxivId) doi = null;

  return { doi, arxivId };
}
