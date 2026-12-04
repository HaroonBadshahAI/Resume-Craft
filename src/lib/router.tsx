import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { matchRoute, RouteMatch } from './routes';

interface RouterContextValue {
  location: string;
  pathname: string;
  search: string;
  match: RouteMatch;
  navigate: (to: string, options?: { replace?: boolean }) => void;
}

function readCurrentLocation(): { pathname: string; search: string; full: string } {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '', full: '/' };
  }
  const pathname = window.location.pathname || '/';
  const search = window.location.search || '';
  return { pathname, search, full: `${pathname}${search}` };
}

const RouterContext = createContext<RouterContextValue>({
  location: '/',
  pathname: '/',
  search: '',
  match: matchRoute('/'),
  navigate: () => {},
});

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [loc, setLoc] = useState(readCurrentLocation);

  useEffect(() => {
    const handlePopState = () => {
      setLoc(readCurrentLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback(
    (to: string, options?: { replace?: boolean }) => {
      if (typeof window === 'undefined') return;
      const targetUrl = new URL(to, window.location.origin);
      const nextFull = `${targetUrl.pathname}${targetUrl.search}`;

      if (targetUrl.pathname !== window.location.pathname || targetUrl.search !== window.location.search) {
        if (options?.replace) {
          window.history.replaceState({}, '', `${nextFull}${targetUrl.hash}`);
        } else {
          window.history.pushState({}, '', `${nextFull}${targetUrl.hash}`);
        }
        setLoc({
          pathname: targetUrl.pathname || '/',
          search: targetUrl.search || '',
          full: nextFull,
        });
      }

      if (targetUrl.hash) {
        const targetId = targetUrl.hash.slice(1);
        window.requestAnimationFrame(() => {
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    []
  );

  const match = useMemo(() => matchRoute(loc.pathname), [loc.pathname]);

  const value = useMemo<RouterContextValue>(
    () => ({
      location: loc.full,
      pathname: loc.pathname,
      search: loc.search,
      match,
      navigate,
    }),
    [loc.full, loc.pathname, loc.search, match, navigate]
  );

  return (
    <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
  );
};

export function useRouter(): RouterContextValue {
  return useContext(RouterContext);
}

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  replace?: boolean;
}

export const Link: React.FC<LinkProps> = ({
  to,
  replace,
  onClick,
  children,
  ...rest
}) => {
  const { navigate } = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      e.shiftKey ||
      rest.target === '_blank'
    ) {
      return;
    }
    if (/^(mailto:|tel:|https?:\/\/)/i.test(to)) {
      return;
    }
    e.preventDefault();
    navigate(to, { replace });
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
};
