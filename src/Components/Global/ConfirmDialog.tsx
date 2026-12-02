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

const FOCUSABLE =
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function ConfirmDialog({
    open, title, message,
    confirmLabel = "Confirm", cancelLabel = "Cancel",
    onConfirm, onCancel,
}: ConfirmDialogProps) {
    const backdropRef = useRef<HTMLDivElement>(null);
    const dialogRef = useRef<HTMLDivElement>(null);

    // Keep the latest onCancel without re-running the open/close effect
    // (an inline handler from the parent would otherwise re-focus Cancel every render).
    const onCancelRef = useRef(onCancel);
    useEffect(() => { onCancelRef.current = onCancel; }, [onCancel]);

    useEffect(() => {
        if (!open) return;

        const dialog = dialogRef.current!;
        const previouslyFocused = document.activeElement as HTMLElement | null;

        // Make everything behind the dialog inert (removes it from the tab order
        // and the accessibility tree), remembering prior state so we can undo it.
        const touched: HTMLElement[] = [];
        for (const el of Array.from(document.body.children)) {
            if (el === backdropRef.current || !(el instanceof HTMLElement)) continue;
            if (el.hasAttribute("inert")) continue;
            el.setAttribute("inert", "");
            touched.push(el);
        }

        // Focus the safe option (Cancel, the first button) by default
        dialog.querySelector<HTMLElement>("button")?.focus();

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.stopPropagation();
                onCancelRef.current();
                return;
            }
            if (e.key !== "Tab") return;

            // Fallback trap for when inert is unsupported or focus escaped
            const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE));
            if (items.length === 0) { e.preventDefault(); return; }
            const first = items[0];
            const last = items[items.length - 1];
            const active = document.activeElement;

            if (!dialog.contains(active)) {
                e.preventDefault();
                first.focus();
            } else if (e.shiftKey && active === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && active === last) {
                e.preventDefault();
                first.focus();
            }
        };
        window.addEventListener("keydown", onKeyDown, true);

        return () => {
            window.removeEventListener("keydown", onKeyDown, true);
            touched.forEach((el) => el.removeAttribute("inert"));
            // Restore focus to the control that opened the dialog
            if (previouslyFocused?.isConnected) previouslyFocused.focus();
        };
    }, [open]);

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