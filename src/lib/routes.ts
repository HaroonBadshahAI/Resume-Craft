export type AppRouteId =
  | 'home'
  | 'builder'
  | 'templates'
  | 'template-detail'
  | 'examples'
  | 'example-detail'
  | 'guides'
  | 'guide-detail'
  | 'preview'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'not-found';

export interface RouteMatch {
  id: AppRouteId;
  pathname: string;
  params: Record<string, string>;
}

export function normalizePathname(rawPathname: string): string {
  const pathOnly = rawPathname.split('?')[0].split('#')[0] || '/';
  if (pathOnly === '/') return '/';
  const collapsed = pathOnly.replace(/\/+/g, '/').replace(/\/+$/, '');
  return collapsed || '/';
}

export function matchRoute(rawPathname: string): RouteMatch {
  const pathname = normalizePathname(rawPathname);

  if (pathname === '/') {
    return { id: 'home', pathname, params: {} };
  }
  if (pathname === '/builder') {
    return { id: 'builder', pathname, params: {} };
  }
  if (pathname === '/templates') {
    return { id: 'templates', pathname, params: {} };
  }
  if (pathname.startsWith('/templates/')) {
    const slug = decodeURIComponent(pathname.slice('/templates/'.length));
    if (slug && !slug.includes('/')) {
      return { id: 'template-detail', pathname, params: { slug } };
    }
  }
  if (pathname === '/examples') {
    return { id: 'examples', pathname, params: {} };
  }
  if (pathname.startsWith('/examples/')) {
    const slug = decodeURIComponent(pathname.slice('/examples/'.length));
    if (slug && !slug.includes('/')) {
      return { id: 'example-detail', pathname, params: { slug } };
    }
  }
  if (pathname === '/guides') {
    return { id: 'guides', pathname, params: {} };
  }
  if (pathname.startsWith('/guides/')) {
    const slug = decodeURIComponent(pathname.slice('/guides/'.length));
    if (slug && !slug.includes('/')) {
      return { id: 'guide-detail', pathname, params: { slug } };
    }
  }
  if (pathname === '/preview') {
    return { id: 'preview', pathname, params: {} };
  }
  if (pathname === '/about') {
    return { id: 'about', pathname, params: {} };
  }
  if (pathname === '/contact') {
    return { id: 'contact', pathname, params: {} };
  }
  if (pathname === '/privacy') {
    return { id: 'privacy', pathname, params: {} };
  }
  if (pathname === '/terms') {
    return { id: 'terms', pathname, params: {} };
  }

  return { id: 'not-found', pathname, params: {} };
}
