
export interface DisplayCardProps<T = any> {
	item: T;
	source: any;
}

export interface IDisplayCard {
	readonly CardId: any;
	readonly CardComponent: React.ComponentType<DisplayCardProps<any>>;
	readonly OnOpen?: (source: any) => void;
	readonly OnClose?: () => void;
}


export class CardHandler {
	static #card: IDisplayCard = null;
	static #source: any = null;
	static get Card() { return CardHandler.#card; }
	static get CardSource() { return CardHandler.#source; }

	static #listeners = new Set<() => void>();
	static #snapshot: [IDisplayCard, any] = null;
	static get Snapshot() { return CardHandler.#snapshot; }
	static Subscribe(listener: () => void) {
		CardHandler.#listeners.add(listener);
		return () => CardHandler.#listeners.delete(listener);
	}
	static Notify() {
		this.#snapshot = [this.#card, this.#source];
		this.#listeners.forEach(l => l());
	}
	
	
		
	static OpenCard = (c: IDisplayCard, source: any = null) => {
		if (c.CardId === CardHandler.#card?.CardId) return;
		CardHandler.#card?.OnClose?.();
		c.OnOpen?.(source);
		CardHandler.#card = c;
		CardHandler.#source = source;
		CardHandler.Notify();
	}
	static CloseCard = (id: string = null) => {
		if (id && id !== CardHandler.#card?.CardId) return;
		CardHandler.#card?.OnClose?.();
		CardHandler.#card = null;
		CardHandler.#source = null;
		CardHandler.Notify();
	};
}