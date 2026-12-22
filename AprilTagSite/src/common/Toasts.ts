import { createContext, useContext } from "react";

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

export const ToastContext = createContext<ToastContextType>(null);
export const useToast = () => useContext(ToastContext);

export class Toasts {

    static #toasts: ToastType[] = [];
    static #listeners = new Set<() => void>();

    static #snapshot = Toasts.#toasts;

    static get Toasts() { return Toasts.#toasts; }
    static get Snapshot() { return Toasts.#snapshot; }
    static NotifyChange() {
        Toasts.#snapshot = [...Toasts.#toasts];
        Toasts.#listeners.forEach(l => l());
    }
    static Subscribe(listener: () => void) {
		Toasts.#listeners.add(listener);
		return () => Toasts.#listeners.delete(listener);
	}

    static addToast = ({ msg, title, id=null, delay=3000, hide=true, destroy=true } : { msg: string, title?: string, id?: string, delay?: number, hide?: boolean, destroy?: boolean }) => {
        id ??= crypto.randomUUID();
        this.#toasts.push({
            content: msg, title: title,
            id: id,
            delay: delay, hide: hide,
            destroy: destroy
        });
        this.NotifyChange();
        return id;
    };
    static removeToast = (id: string) => {
        var i = this.#toasts.findIndex(t => t.id === id);
        if (i === -1) return;
        this.#toasts.splice(i, 1);
        this.NotifyChange();
    };
    static replaceToast = (id: string, { msg, title, delay, hide, destroy } : { msg: string, title?: string, delay?: number, hide?: boolean, destroy?: boolean }) => {
        var i = this.#toasts.findIndex(t => t.id === id);
        if (i === -1) return;
        var t = this.#toasts[i];
        this.#toasts[i] = {
            content: msg, id: id,
            title: title ?? t.title,
            delay: delay ?? t.delay,
            hide: hide ?? t.hide,
            destroy: destroy ?? t.destroy
        };
        this.NotifyChange();
    }
}