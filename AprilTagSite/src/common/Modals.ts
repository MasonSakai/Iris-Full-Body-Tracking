import { createContext, useCallback, useContext, type ReactNode } from "react";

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
    pushModal: <T>(content: ModalContent) => Promise<ModalResult<T>>;
    popModal: () => void;
    popModalItem: (id: string | number) => void;
    clearModals: () => void;
}

interface ModalItemContextType {
    index: number,
    isTopModal: boolean,
    popModalItem: () => void;
    modalCallback: (resp: ModalResult) => void;
}

export const ModalContext = createContext<ModalContextType | null>(null);
export const ModalItemContext = createContext<ModalItemContextType | null>(null);

export const useModals = () => useContext(ModalContext);
export const useModalItem = () => useContext(ModalItemContext);

export class Modals {

    static #modals: ModalStackItem[] = [];
    static #listeners = new Set<() => void>();

    static #snapshot = Modals.#modals;

    static get Modals() { return Modals.#modals; }
    static get Snapshot() { return Modals.#snapshot; }
    static NotifyChange() {
        Modals.#snapshot = [...Modals.#modals];
        Modals.#listeners.forEach(l => l());
    }
    static Subscribe(listener: () => void) {
        Modals.#listeners.add(listener);
        return () => Modals.#listeners.delete(listener);
    }

    static pushModal = <T,>(content: ModalContent) => {
		return new Promise<ModalResult<T>>((resp) => {
			this.#modals.push({
                key: crypto.randomUUID(),
                content, callback: resp as (resp: ModalResult<unknown>) => void
            });
            this.NotifyChange();
		});
	}

	static popModal = () => {
		this.#modals.pop();
        this.NotifyChange();
	}

	static popModalItem = (id: string | number) => {
        var i = (typeof id === 'number') ? id : this.#modals.findIndex(m => m.key === id);
        if (i === -1) return;
		this.#modals.splice(i, 1);
        this.NotifyChange();
	}

	static clearModals = () => {
		this.#modals = []
        this.NotifyChange();
	}
}

window.Modals = Modals;