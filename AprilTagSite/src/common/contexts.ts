import { createContext, useContext, type ReactNode } from 'react';

export type GlobalContextType = {
    flash_msg: any[];
}
export type SiteContentType = {
    NavComponents: ReactNode[];
}


export type ToastType = {
    content: string,
    title?: string,
    id: string,
    delay: number,
    hide: boolean,
    destroy: boolean
}

export type ToastContextType = {
	toasts: ToastType[];
    addToast: ({} : { msg: string, title?: string, id?: string, delay?: number, hide?: boolean, destroy?: boolean }) => string;
	removeToast: (id: string) => void;
    replaceToast: (id: string, {} : { msg: string, title?: string, delay?: number, hide?: boolean, destroy?: boolean }) => void;
}


export interface StackItem {
    key: string;
    component: ReactNode;
}

export interface ModalContextType {
	stack: StackItem[];
	// Accepts any React node directly
	pushModal: (component: ReactNode) => void;
	popModal: () => void;
	clearModals: () => void;
}

// --- Contexts ---
export const GlobalContext = createContext<GlobalContextType>(null);
export const SiteContext = createContext<SiteContentType>(null);
export const ToastContext = createContext<ToastContextType>(null);
export const ModalContext = createContext<ModalContextType | null>(null);

export const useGlobalContext = () => useContext(GlobalContext);
export const useSiteContext = () => useContext(SiteContext);
export const useToast = () => useContext(ToastContext);
export const useModals = () => useContext(ModalContext);

export const registerPage = (Component: any) => {
  window.__CURRENT_PAGE__ = Component;
  window.dispatchEvent(new CustomEvent('react:page-registered'));
};