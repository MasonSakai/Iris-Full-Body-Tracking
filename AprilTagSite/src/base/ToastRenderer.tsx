import { useToast } from "@app/contexts";
import { Col, Toast, ToastContainer } from "react-bootstrap";

export function ToastRenderer() {
    const { toasts, removeToast } = useToast()

    return (
        <ToastContainer position='bottom-end' className='m-1 p-1'>
            {toasts.map(t => (
                <Toast
                    key={t.id}
                    onClose={() => {if (t.destroy) removeToast(t.id)}}
                    delay={t.delay}
                    autohide
                >
                    <Toast.Header><Col>{t.title ?? 'Notification'}</Col></Toast.Header>
                    <Toast.Body>{t.content}</Toast.Body>
                </Toast>
            ))}
        </ToastContainer>
    );
} 