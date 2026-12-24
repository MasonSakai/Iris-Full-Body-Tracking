import { createContext, useContext, useMemo, useState, type ReactNode } from "react"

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

type CardContextType = {
	card: IDisplayCard;
	cardSource: any;
	openCard: (card: IDisplayCard, source: any) => void;
	closeCard: () => void;
}

const CardContext = createContext<CardContextType | null>(null);
export const useCard = () => useContext(CardContext);

export function CardProvider({ children } : { children: ReactNode }) {
	const [cardPair, setCardPair] = useState<[IDisplayCard, any]>(null);
	const [card, cardSource] = useMemo(() => cardPair ?? [null, null], [cardPair]);
	
	const openCard = (c: IDisplayCard, source: any = null) => {
		if (c.CardId === card?.CardId) return;
		card?.OnClose?.();
		c.OnOpen?.(source);
		setCardPair([c, source]);
	}
	const closeCard = () => {
		card?.OnClose?.();
		setCardPair(null);
	};

	return (
		<CardContext.Provider value={{ card, cardSource, openCard, closeCard }}>
			{ children }
		</CardContext.Provider>
	);
};

export function CardRenderer() {
	const { card, cardSource } = useCard();

	if (!card) return null;

	const ActiveCard = card.CardComponent;

	return (
		<div className="position-absolute top-0 start-0 m-2 p-0" style={{ minWidth: '18rem' }}>
			<ActiveCard key={card.CardId} item={card} source={cardSource} />
		</div>
	);
}