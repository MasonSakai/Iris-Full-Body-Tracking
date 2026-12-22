// ModalRenderer.tsx
import React, { Suspense, use, useEffect, useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { ModalItemContext, useModalItem, useModals, type ModalResult } from '@app/contexts';

export const ModalRenderer: React.FC = () => {
	const { stack, setStack } = useModals();

	if (stack.length === 0) return null;

	return (
		<>
			{stack.map((item, index) => {
				const baseZIndex = 1050 + index * 10;
				const backdropZIndex = baseZIndex;
				const dialogZIndex = baseZIndex + 5;
				const isTopModal = index === stack.length - 1;

				const popModalItem = () => setStack(prev => prev.filter((_, i) => i !== index));

				return (
					<ModalItemContext.Provider key={item.key} value={{
						index, isTopModal, popModalItem,
						modalCallback: item.callback
					}}>
						<Modal
							show={true}
							onHide={() => { popModalItem(); item.callback({ confirmed: false }); }}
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
							{ item.content.type === 'react' && item.content.component }
							{ item.content.type === 'html' && (
								<Suspense>
									<RenderHTMLModal href={item.content.href} callback={item.callback}/>
								</Suspense>
							)}
						</Modal>
					</ModalItemContext.Provider>
				);
			})}
		</>
	);
};

type LoadFn = (url: string, options?: RequestInit) => void;

function RenderHTMLModal({ href, callback } : { href: string, callback: (resp: ModalResult<unknown>) => void }) {
	const { popModalItem } = useModalItem();

	const fetchModalStep = async (
		targetUrl: string,
		options: RequestInit = {}
	): Promise<string | null> => {
		const response = await fetch(targetUrl, {
			...options,
			headers: {
				'X-Requested-With': 'XMLHttpRequest',
				...options.headers,
			},
		});

		// Full page redirect header
		const redirectHeader = response.headers.get('X-Modal-Redirect');
		if (redirectHeader) {
			window.location.href = redirectHeader;
			return null;
		}

		const contentType = response.headers.get('content-type') || '';

		// Success / Redirect JSON
		if (contentType.includes('application/json')) {
			const data = await response.json();

			if (data.redirect) {
				window.location.href = data.redirect;
				return null;
			}

			if (data.success) {
				popModalItem();
				callback({ confirmed: true, value: data });
				return null;
			}
		}

		// Otherwise HTML
		const html = await response.text();

		// Safety fallback: full layout accidentally returned
		if (html.includes('<html')) {
			window.location.href = targetUrl;
			return null;
		}

		return html;
	};

	// 2. Store the active promise in state (runs initial load once on mount)
	const [requestPromise, setRequestPromise] = useState<Promise<string | null>>(
		() => fetchModalStep(href)
	);

	// 3. Function passed to `wire` to load new URLs/forms in the SAME modal frame
	const loadInModal: LoadFn = (nextUrl, options) => {
		setRequestPromise(fetchModalStep(nextUrl, options));
	};

	return (
		<Suspense fallback={<div className="app-modal-loading">Loading...</div>}>
			<HTMLModalContent
				requestPromise={requestPromise}
				load={loadInModal}
				callback={callback}
			/>
		</Suspense>
	);
}

function HTMLModalContent({
	requestPromise,
	load,
	callback
} : {
	requestPromise: Promise<string | null>,
	load: LoadFn,
	callback: (resp: ModalResult<unknown>) => void }
) {
	const { pushModal } = useModals();
	const { popModalItem } = useModalItem();

	const containerRef = useRef<HTMLDivElement>(null);
	const html = use(requestPromise);

	useEffect(() => {
		const container = containerRef.current;
		if (!container || html === null) return;

		container.querySelectorAll('form').forEach(form => {
			form.addEventListener('submit', async (e) => {
				e.preventDefault();

				const formData = new FormData(form);

				load(form.action, {
					method: form.method || 'POST',
					body: formData,
					headers: {
						'X-Requested-With': 'XMLHttpRequest'
					}
				});
			});
		});

		// Links that open in the modal
		container.querySelectorAll<Element & { href: string, method?: string }>('[data-modal]').forEach(link => {
			link.addEventListener('click', async (e) => {
				if (DoConfirmation(link, e)) return;
				e.preventDefault();
				load(link.href, {
					method: link.method ?? 'GET',
					headers: {
						'X-Requested-With': 'XMLHttpRequest'
					}
				});
			});
		});

		// Links that open another modal
		container.querySelectorAll<Element & { href: string }>('[data-modal-new]').forEach(link => {
			link.addEventListener('click', (e) => {
				if (DoConfirmation(link, e)) return;
				e.preventDefault();
				pushModal({ type: 'html', href: link.href }).catch(() => { });
			});
		});

		// Links that break out to full page
		container.querySelectorAll<Element & { href: string }>('[data-full-page]').forEach(link => {
			link.addEventListener('click', (e) => {
				if (DoConfirmation(link, e)) return;
				e.preventDefault();
				window.location.href = link.href;
			});
		});

		// Cancel buttons
		container.querySelectorAll('[data-modal-close]').forEach(btn => {
			btn.addEventListener('click', (e) => {
				if (DoConfirmation(btn, e)) return;
				popModalItem();
				callback({ confirmed: false });
			});
		});
	}, [html]);

	if (html === null) return null;

	return <div ref={containerRef} dangerouslySetInnerHTML={{ __html: html }}/>
}

function DoConfirmation(el: Element, e: Event) {
	if (el.hasAttribute('data-text-confirm-exhaust')) return false;
	let text = el.getAttribute('data-text-confirm');
	if (!text) return false;
	el.textContent = text;
	el.toggleAttribute('data-text-confirm-exhaust', true);
	e.stopPropagation();
	e.preventDefault();
	return true;
}
