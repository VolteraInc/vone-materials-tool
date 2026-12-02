import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import PageButton from "./PageButton";
import "./ConfirmDialog.scss";

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    message: ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm: () => void;
    onCancel: () => void;
}

export default function ConfirmDialog({
    open, title, message,
    confirmLabel = "Confirm", cancelLabel = "Cancel",
    onConfirm, onCancel,
}: ConfirmDialogProps) {
    const dialogRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        // Focus the safe option (Cancel, the first button) by default
        dialogRef.current?.querySelector<HTMLButtonElement>("button")?.focus();

        const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [open, onCancel]);

    if (!open) return null;

    return createPortal(
        <div className="confirm-dialog__backdrop" onClick={onCancel}>
            <div
                ref={dialogRef}
                className="confirm-dialog poppins-regular"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="confirm-dialog-title"
                aria-describedby="confirm-dialog-message"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 id="confirm-dialog-title" className="confirm-dialog__title">{title}</h2>
                <p id="confirm-dialog-message" className="confirm-dialog__message">{message}</p>
                <div className="confirm-dialog__actions">
                    <PageButton title={cancelLabel} variant="secondary" onClick={onCancel} />
                    <PageButton title={confirmLabel} variant="danger" onClick={onConfirm} />
                </div>
            </div>
        </div>,
        document.body
    );
}