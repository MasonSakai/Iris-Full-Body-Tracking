import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal } from 'react-dom';
import { Col, Container, Navbar } from 'react-bootstrap';
import { GlobalContext, SiteContext, ToastContext, type ToastType } from '@app/contexts';
import { ModalProvider } from '@base/ModalContext';
import { ModalRenderer } from '@base/ModalRenderer';
import { ToastRenderer } from '@base/ToastRenderer';

const readJson = (id: string) => JSON.parse(document.getElementById(id)?.textContent || '{}');

function ShellApp() {
    const [PageComponent, setPageComponent] = useState(() => window.__CURRENT_PAGE__ || null);
    const [toasts, setToasts] = useState<ToastType[]>([]);

    const globalData = readJson('global-context-data');
    const siteData = readJson('site-context-data');
    const pageContainer = document.getElementById('page-root');

    useEffect(() => {
        const onRegister = () => setPageComponent(() => window.__CURRENT_PAGE__);
        window.addEventListener('react:page-registered', onRegister);
        return () => window.removeEventListener('react:page-registered', onRegister);
    }, []);

    const addToast = ({ msg, title, id=null, delay=3000, hide=true, destroy=true } : { msg: string, title?: string, id?: string, delay?: number, hide?: boolean, destroy?: boolean }) => {
        id ??= crypto.randomUUID();
        setToasts((prev) => [...prev, {
            content: msg, title: title,
            id: id,
            delay: delay, hide: hide,
            destroy: destroy
        }])
        return id;
    };
    const removeToast = (id: string) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    };
    const replaceToast = (id: string, { msg, title, delay, hide, destroy } : { msg: string, title?: string, delay?: number, hide?: boolean, destroy?: boolean }) => {
        setToasts(prev => prev.map(t => (
            t.id !== id ? t : {
                content: msg, id: id,
                title: title ?? t.title,
                delay: delay ?? t.delay,
                hide: hide ?? t.hide,
                destroy: destroy ?? t.destroy
            }
        )));
    }

  return (
        <GlobalContext.Provider value={globalData}>
            <ToastContext.Provider value={{ toasts, addToast, removeToast, replaceToast }}>
                <ModalProvider>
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
                </ModalProvider>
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