export type PublicRoute =
  | { page: 'home' }
  | { page: 'topics' }
  | { page: 'topic_detail'; id: string }
  | { page: 'narrations' }
  | { page: 'narration_detail'; id: string }
  | { page: 'quran' }
  | { page: 'articles' }
  | { page: 'article_detail'; id: string }
  | { page: 'lectures' }
  | { page: 'lecture_detail'; id: string }
  | { page: 'library' }
  | { page: 'source_detail'; id: string }
  | { page: 'learning' }
  | { page: 'learning_detail'; id: string }
  | { page: 'glossary' }
  | { page: 'glossary_detail'; id: string }
  | { page: 'claims' }
  | { page: 'discussions' }
  | { page: 'about' }
  | { page: 'search'; query: string }
  | { page: 'not_found'; rawPath: string };

export function parsePublicRouteFromHash(hash: string): PublicRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned || cleaned === 'site' || cleaned === 'site/') {
    return { page: 'home' };
  }
  const withoutPrefix = cleaned.startsWith('site/')
    ? cleaned.slice('site/'.length)
    : cleaned;

  const [pathPart, queryPart = ''] = withoutPrefix.split('?');
  const segments = pathPart
    .split('/')
    .map((s) => decodeURIComponent(s).trim())
    .filter(Boolean);

  if (segments.length === 0) return { page: 'home' };

  const [section, id] = segments;

  if (segments.length === 1) {
    switch (section) {
      case 'topics':
        return { page: 'topics' };
      case 'narrations':
        return { page: 'narrations' };
      case 'quran':
        return { page: 'quran' };
      case 'articles':
        return { page: 'articles' };
      case 'lectures':
        return { page: 'lectures' };
      case 'library':
        return { page: 'library' };
      case 'learning':
        return { page: 'learning' };
      case 'glossary':
        return { page: 'glossary' };
      case 'claims':
        return { page: 'claims' };
      case 'discussions':
        return { page: 'discussions' };
      case 'about':
        return { page: 'about' };
      case 'search': {
        const params = new URLSearchParams(queryPart);
        return { page: 'search', query: params.get('q') ?? '' };
      }
      default:
        return { page: 'not_found', rawPath: withoutPrefix };
    }
  }

  if (segments.length === 2 && id) {
    switch (section) {
      case 'topics':
        return { page: 'topic_detail', id };
      case 'narrations':
        return { page: 'narration_detail', id };
      case 'articles':
        return { page: 'article_detail', id };
      case 'lectures':
        return { page: 'lecture_detail', id };
      case 'library':
        return { page: 'source_detail', id };
      case 'learning':
        return { page: 'learning_detail', id };
      case 'glossary':
        return { page: 'glossary_detail', id };
      default:
        return { page: 'not_found', rawPath: withoutPrefix };
    }
  }

  return { page: 'not_found', rawPath: withoutPrefix };
}

export function isPublicSiteHash(hash: string): boolean {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  return cleaned === 'site' || cleaned.startsWith('site/') || cleaned.startsWith('site?');
}
