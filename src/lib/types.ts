// Mismo contrato que paper-finder-api/src/types.ts.

export type VersionType = 'publishedVersion' | 'acceptedVersion' | 'submittedVersion' | 'unknown';
export type HostType = 'publisher' | 'repository' | 'unknown';
export type SourceName = 'unpaywall' | 'openalex' | 'core' | 'semanticscholar' | 'pmc' | 'arxiv';
export type SourceStatus = 'found' | 'not_found' | 'error' | 'timeout' | 'skipped';

export type Version = {
  url: string;
  pdfUrl: string | null;
  landingUrl: string | null;
  versionType: VersionType;
  license: string | null;
  hostType: HostType;
  host: string | null;
  sources: SourceName[];
};

export type LookupResponse = {
  doi: string | null;
  arxivId: string | null;
  found: boolean;
  best: Version | null;
  versions: Version[];
  sources: Partial<Record<SourceName, SourceStatus>>;
  cached: boolean;
};

export type PaperIds = { doi: string | null; arxivId: string | null };

/** Lo que se guarda por pestaña en storage.session. */
export type TabState =
  | { status: 'loading'; ids: PaperIds }
  | { status: 'done'; ids: PaperIds; response: LookupResponse }
  | { status: 'error'; ids: PaperIds; message: string };

export type PaperDetectedMessage = { type: 'PAPER_DETECTED'; ids: PaperIds };
export type RetryLookupMessage = { type: 'RETRY_LOOKUP'; tabId: number; ids: PaperIds };
