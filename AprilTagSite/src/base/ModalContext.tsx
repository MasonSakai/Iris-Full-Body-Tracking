// ModalContext.tsx
import { type ModalContent, type ModalStackItem, type ModalResult, ModalContext } from '@app/contexts';
import React, { useState, useCallback, type ReactNode } from 'react';

export const ModalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
	const [stack, setStack] = useState<ModalStackItem[]>([]);

	const pushModal = useCallback(<T,>(content: ModalContent) => {
		return new Promise<ModalResult<T>>((resp) => {
			setStack((prev) => [
				...prev,
				{
					key: crypto.randomUUID(),
					content, callback: resp as (resp: ModalResult<unknown>) => void
				},
			]);
		});
	}, []);

	const popModal = useCallback(() => {
		setStack((prev) => prev.slice(0, -1));
	}, []);

	const clearModals = useCallback(() => {
		setStack([]);
	}, []);

	return (
		<ModalContext.Provider value={{ stack, setStack, pushModal, popModal, clearModals }}>
			{children}
		</ModalContext.Provider>
	);
};