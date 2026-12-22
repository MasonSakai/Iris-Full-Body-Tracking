import React, { useState, useEffect, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal } from 'react-dom';
import { Col, Container, Navbar } from 'react-bootstrap';
import { GlobalContext, SiteContext } from '@app/contexts';
import { ModalRenderer } from '@base/ModalRenderer';
import { ToastRenderer } from '@base/ToastRenderer';
import { ToastContext, Toasts } from '@app/Toasts';
import { ModalContext, Modals } from '@app/Modals';

const readJson = (id: string) => JSON.parse(document.getElementById(id)?.textContent || '{}');

function ShellApp() {
    const [PageComponent, setPageComponent] = useState(() => window.__CURRENT_PAGE__ || null);
    const toasts = useSyncExternalStore(Toasts.Subscribe, () => Toasts.Snapshot);
    const stack = useSyncExternalStore(Modals.Subscribe, () => Modals.Snapshot);

    const globalData = readJson('global-context-data');
    const siteData = readJson('site-context-data');
    const pageContainer = document.getElementById('page-root');

    useEffect(() => {
        const onRegister = () => setPageComponent(() => window.__CURRENT_PAGE__);
        window.addEventListener('react:page-registered', onRegister);
        return () => window.removeEventListener('react:page-registered', onRegister);
    }, []);

  return (
        <GlobalContext.Provider value={globalData}>
            <ToastContext.Provider value={{ toasts, addToast: Toasts.addToast, removeToast: Toasts.removeToast, replaceToast: Toasts.replaceToast }}>
                    <ModalContext.Provider value={{ stack, pushModal: Modals.pushModal, popModal: Modals.popModal, popModalItem: Modals.popModalItem, clearModals: Modals.clearModals }}>
                    {/* Persistent Outer Chrome */}
                    <Navbar expand='lg' bg='body-tertiary'>
                        <Container fluid>
                            <Navbar.Brand href="/">Iris FBT</Navbar.Brand>
                            <Navbar.Toggle />
                            <Navbar.Collapse>
                                {
                                    
                                }
                            </Navbar.Collapse>
                            <Col />
                            <Navbar.Brand className="bi bi-github fs-4 p-0" href="https://github.com/MasonSakai/Iris-Full-Body-Tracking" target="_blank" />
                        </Container>
                    </Navbar>

                    {/* Inner Page rendered INSIDE the outer provider tree via Portal */}
                    {PageComponent && pageContainer && createPortal(
                        <SiteContext.Provider value={siteData}>
                            <PageComponent />
                        </SiteContext.Provider>,
                        pageContainer
                    )}

                    <ModalRenderer/>
                    <ToastRenderer/>
                </ModalContext.Provider>
            </ToastContext.Provider>
        </GlobalContext.Provider>
    );
}

// Guard against duplicate createRoot calls during Vite HMR
const container = document.getElementById('shell-root');
if (!window.__SHELL_ROOT__) {
    window.__SHELL_ROOT__ = createRoot(container);
}
window.__SHELL_ROOT__.render(<ShellApp />);