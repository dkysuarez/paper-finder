import { describe, expect, it } from 'vitest';
import { detectPaperIds, findDoiInText, normalizeDoi } from './ids';

const meta = (name: string, content: string) => ({ name, content });

describe('detectPaperIds', () => {
  it('lee citation_doi', () => {
    expect(detectPaperIds([meta('citation_doi', '10.1038/nature12373')], 'https://www.nature.com/articles/nature12373'))
      .toEqual({ doi: '10.1038/nature12373', arxivId: null });
  });

  it('lee dc.identifier con prefijo doi: y en mayúsculas', () => {
    expect(detectPaperIds([meta('DC.Identifier', 'doi:10.1016/J.CELL.2020.01.001')], 'https://x.org').doi).toBe(
      '10.1016/j.cell.2020.01.001',
    );
  });

  it('ignora dc.identifier que no es un DOI y sigue buscando', () => {
    const ids = detectPaperIds(
      [meta('dc.identifier', 'ISBN 978-3-16-148410-0'), meta('prism.doi', '10.1000/abc')],
      'https://x.org',
    );
    expect(ids.doi).toBe('10.1000/abc');
  });

  it('saca el DOI de la URL cuando no hay meta', () => {
    expect(detectPaperIds([], 'https://onlinelibrary.wiley.com/doi/full/10.1002/anie.201915678?af=R').doi).toBe(
      '10.1002/anie.201915678',
    );
  });

  it('detecta arXiv por URL (abs, pdf con versión, IDs antiguos) y descarta el DOI genérico de arXiv', () => {
    expect(detectPaperIds([], 'https://arxiv.org/pdf/2301.00001v2')).toEqual({ doi: null, arxivId: '2301.00001' });
    expect(detectPaperIds([], 'https://arxiv.org/abs/hep-th/9901001').arxivId).toBe('hep-th/9901001');
    expect(
      detectPaperIds([meta('citation_doi', '10.48550/arXiv.2301.00001'), meta('citation_arxiv_id', '2301.00001')], ''),
    ).toEqual({ doi: null, arxivId: '2301.00001' });
  });

  it('no detecta nada en una página cualquiera', () => {
    expect(detectPaperIds([meta('description', 'hola')], 'https://example.com')).toEqual({ doi: null, arxivId: null });
  });
});

describe('normalizeDoi / findDoiInText', () => {
  it('limpia sufijos y puntuación', () => {
    expect(normalizeDoi('https://doi.org/10.1000/ABC.')).toBe('10.1000/abc');
    expect(findDoiInText('ver https://doi.org/10.1000/xyz/pdf')).toBe('10.1000/xyz');
  });
});
