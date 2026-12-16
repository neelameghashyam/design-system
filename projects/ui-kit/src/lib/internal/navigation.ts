import { getCurrentInstance } from 'vue';
import type { IconSource, LinkTarget } from './types';

export interface NavigationItem {
  label: string;
  icon?: IconSource;
  to?: LinkTarget;
  href?: string;
  external?: boolean;
  /** A short text after the label, such as a count. */
  badge?: string | number;
  disabled?: boolean;
  /** Marks the current page. Found by itself when the app uses vue-router and `to`. */
  active?: boolean;
  children?: NavigationItem[];
}

/** `page` for the current page, `section` when the current page is somewhere below it. */
export type Active = 'page' | 'section' | undefined;

interface Globals {
  $route?: { path: string };
  $router?: { resolve: (to: LinkTarget) => { path: string } };
}

/** Call in `setup`. Reads the router from the app, which keeps it optional. */
export function useActive(): (item: NavigationItem) => Active {
  const globals = getCurrentInstance()!.appContext.config.globalProperties as Globals;

  function active(item: NavigationItem): Active {
    if (item.active) return 'page';
    if (item.active === undefined && item.to !== undefined && globals.$router && globals.$route) {
      const { path } = globals.$router.resolve(item.to);
      if (globals.$route.path === path) return 'page';
      if (path !== '/' && globals.$route.path.startsWith(`${path}/`)) return 'section';
    }
    return item.children?.some(active) ? 'section' : undefined;
  }

  return active;
}
