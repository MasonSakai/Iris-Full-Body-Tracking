import { createContext, useContext, type ReactNode } from 'react';
import type { SetState } from '@app/utils';

export type GlobalContextType = {
    flash_msg: any[];
}
export type SiteContentType = {
    NavComponents: ReactNode[];
}

// --- Contexts ---
export const GlobalContext = createContext<GlobalContextType>(null);
export const SiteContext = createContext<SiteContentType>(null);

export const useGlobalContext = () => useContext(GlobalContext);
export const useSiteContext = () => useContext(SiteContext);

export const registerPage = (Component: any) => {
  window.__CURRENT_PAGE__ = Component;
  window.dispatchEvent(new CustomEvent('react:page-registered'));
};