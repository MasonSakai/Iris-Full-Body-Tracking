import { createContext, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react"
import { CardHandler, type IDisplayCard } from "@apriltag/ui/CardHandler";


type CardContextType = {
	card: IDisplayCard;
	cardSource: any;
	openCard: (card: IDisplayCard, source: any) => void;
	closeCard: (id?: string) => void;
}

const CardContext = createContext<CardContextType | null>(null);
export const useCard = () => useContext(CardContext);

export function CardProvider({ children } : { children: ReactNode }) {
	const csPair = useSyncExternalStore(CardHandler.Subscribe, () => CardHandler.Snapshot);
	const [card, cardSource] = useMemo(() => csPair ?? [null, null], [csPair]);

	return (
		<CardContext.Provider value={{ card, cardSource, openCard: CardHandler.OpenCard, closeCard: CardHandler.CloseCard }}>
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