import { createContext, useContext, type ReactNode } from 'react';
import type { SetState } from '@app/utils';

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


export type ModalContent = {
    type: "react";
    component: ReactNode;
} | {
    type: "html";
    href: string;
};
export interface ModalResult<T = unknown> {
    confirmed: boolean;
    value?: T;
}
export interface ModalStackItem {
    key: string;
    callback: (resp: ModalResult) => void;
    content: ModalContent;
}
interface ModalContextType {
    stack: ModalStackItem[];
    setStack: SetState<ModalStackItem[]>;
    pushModal: <T>(content: ModalContent) => Promise<ModalResult<T>>;
    popModal: () => void;
    clearModals: () => void;
}

interface ModalItemContextType {
    index: number,
    isTopModal: boolean,
    popModalItem: () => void;
    modalCallback: (resp: ModalResult) => void;
}

// --- Contexts ---
export const GlobalContext = createContext<GlobalContextType>(null);
export const SiteContext = createContext<SiteContentType>(null);
export const ToastContext = createContext<ToastContextType>(null);
export const ModalContext = createContext<ModalContextType | null>(null);
export const ModalItemContext = createContext<ModalItemContextType | null>(null);

export const useGlobalContext = () => useContext(GlobalContext);
export const useSiteContext = () => useContext(SiteContext);
export const useToast = () => useContext(ToastContext);
export const useModals = () => useContext(ModalContext);
export const useModalItem = () => useContext(ModalItemContext);

export const registerPage = (Component: any) => {
  window.__CURRENT_PAGE__ = Component;
  window.dispatchEvent(new CustomEvent('react:page-registered'));
};