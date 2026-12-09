import type { SourceName, SourceStatus, Version, VersionType } from './types';

export const VERSION_LABELS: Record<VersionType, string> = {
  publishedVersion: 'Versión publicada',
  acceptedVersion: 'Manuscrito aceptado',
  submittedVersion: 'Preprint',
  unknown: 'Versión sin identificar',
};

export const VERSION_HINTS: Record<VersionType, string> = {
  publishedVersion: 'El artículo final, tal como salió en la revista.',
  acceptedVersion: 'Texto final revisado por pares, sin la maquetación de la revista.',
  submittedVersion: 'Versión enviada antes de la revisión por pares; puede cambiar.',
  unknown: 'La fuente no indica qué versión es.',
};

export const SOURCE_LABELS: Record<SourceName, string> = {
  unpaywall: 'Unpaywall',
  openalex: 'OpenAlex',
  core: 'CORE',
  semanticscholar: 'Semantic Scholar',
  pmc: 'PubMed Central',
  arxiv: 'arXiv',
};

export const STATUS_LABELS: Record<SourceStatus, string> = {
  found: 'encontró copias',
  not_found: 'sin copias',
  error: 'falló',
  timeout: 'no respondió a tiempo',
  skipped: 'no consultada',
};

export function hostName(v: Version): string {
  if (v.host) return v.host;
  try {
    return new URL(v.url).hostname.replace(/^www\./, '');
  } catch {
    return v.url;
  }
}

export function licenseLabel(license: string | null): string | null {
  if (!license) return null;
  const l = license.toLowerCase();
  if (l === 'cc0') return 'CC0';
  if (l.startsWith('cc-')) return 'CC ' + l.slice(3).toUpperCase(); // cc-by-nc → CC BY-NC
  if (l === 'public-domain') return 'Dominio público';
  if (l.includes('implied') || l.includes('publisher-specific')) return 'Licencia del editor';
  return license;
}
