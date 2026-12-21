// ModalRenderer.tsx
import React from 'react';
import { Modal } from 'react-bootstrap';
import { useModals } from '@app/contexts';

export const ModalRenderer: React.FC = () => {
	const { stack, popModal } = useModals();

	if (stack.length === 0) return null;

	return (
		<>
			{stack.map((item, index) => {
				const baseZIndex = 1050 + index * 10;
				const backdropZIndex = baseZIndex;
				const dialogZIndex = baseZIndex + 5;
				const isTopModal = index === stack.length - 1;

				return (
					<Modal
						key={item.key}
						show={true}
						onHide={popModal}
						backdrop={true}
						keyboard={isTopModal}
						enforceFocus={isTopModal}
						style={{ zIndex: dialogZIndex }}
						backdropClassName={`custom-dynamic-backdrop-${index}`}
						centered
						dialogClassName='w-fit mw-modal'
					>
						<style>{`
							.custom-dynamic-backdrop-${index} {
								z-index: ${backdropZIndex} !important;
								opacity: ${index === 0 ? '0.5' : '0.2'} !important;
							}
						`}</style>
						
						{/* The individual modal provides its own headers/footers internally */}
						{item.component}
					</Modal>
				);
			})}
		</>
	);
};