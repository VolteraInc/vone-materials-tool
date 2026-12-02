import { useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import PageButton from "./PageButton";
import useModalFocus from "./useModalFocus";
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
    const backdropRef = useRef<HTMLDivElement>(null);
    const dialogRef = useRef<HTMLDivElement>(null);

    useModalFocus({
        open,
        dialogRef,
        rootRef: backdropRef,
        onEscape: onCancel,
        // Focus the safe option (Cancel, the first button) by default
        initialFocus: () => dialogRef.current?.querySelector<HTMLElement>("button"),
    });

    if (!open) return null;

    return createPortal(
        <div ref={backdropRef} className="confirm-dialog__backdrop" onClick={onCancel}>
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
