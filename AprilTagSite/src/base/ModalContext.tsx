// ModalContext.tsx
import { type StackItem, ModalContext } from '@app/contexts';
import React, { useState, useCallback, type ReactNode } from 'react';

// Define options you might want to customize on a per-modal basis
export interface ModalOptions {
	size?: 'sm' | 'lg' | 'xl';
	title?: string;
}

export const ModalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
	const [stack, setStack] = useState<StackItem[]>([]);

	const pushModal = useCallback((component: ReactNode) => {
		setStack((prev) => [
			...prev,
			{
				// Generate a random key so identical sequential modals render fresh instances
				key: Math.random().toString(36).substring(2, 9),
				component,
			},
		]);
	}, []);

	const popModal = useCallback(() => {
		setStack((prev) => prev.slice(0, -1));
	}, []);

	const clearModals = useCallback(() => {
		setStack([]);
	}, []);

	return (
		<ModalContext.Provider value={{ stack, pushModal, popModal, clearModals }}>
			{children}
		</ModalContext.Provider>
	);
};