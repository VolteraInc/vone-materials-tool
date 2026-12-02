import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE =
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface UseModalFocusOptions {
    /** Whether the modal is currently open. */
    open: boolean;
    /** The element with role="dialog"/"alertdialog" and aria-modal="true". */
    dialogRef: RefObject<HTMLElement>;
    /**
     * The portal root that contains the dialog (and its backdrop). It is the one
     * direct child of document.body that is NOT made inert.
     */
    rootRef: RefObject<HTMLElement>;
    /** Called when Escape is pressed while this modal owns the keyboard. */
    onEscape: () => void;
    /** Element to focus on open. Defaults to the dialog container itself. */
    initialFocus?: () => HTMLElement | null | undefined;
}

/**
 * Shared focus management for modal dialogs:
 *  - moves focus into the dialog when it opens
 *  - makes the rest of the page inert while open
 *  - traps Tab / Shift+Tab inside the dialog (fallback for browsers without `inert`)
 *  - handles Escape
 *  - restores focus to the previously focused element on close
 *
 * Modals can be stacked (e.g. a confirmation over a side panel): a key event is
 * ignored by any modal that does not contain the currently focused element.
 */
export default function useModalFocus({
    open,
    dialogRef,
    rootRef,
    onEscape,
    initialFocus,
}: UseModalFocusOptions) {
    // Latest callbacks without re-running the open/close effect on every parent render
    // (an inline handler would otherwise re-focus and re-restore focus each render).
    const onEscapeRef = useRef(onEscape);
    const initialFocusRef = useRef(initialFocus);
    useEffect(() => {
        onEscapeRef.current = onEscape;
        initialFocusRef.current = initialFocus;
    });

    useEffect(() => {
        if (!open) return;

        const dialog = dialogRef.current;
        if (!dialog) return;
        const previouslyFocused = document.activeElement as HTMLElement | null;

        // Make everything behind the modal inert, remembering what we touched so we
        // only undo our own changes (another modal may have made things inert already).
        const touched: HTMLElement[] = [];
        for (const el of Array.from(document.body.children)) {
            if (el === rootRef.current || !(el instanceof HTMLElement)) continue;
            if (el.hasAttribute("inert")) continue;
            el.setAttribute("inert", "");
            touched.push(el);
        }

        (initialFocusRef.current?.() ?? dialog).focus({ preventScroll: true });

        const onKeyDown = (e: KeyboardEvent) => {
            // A stacked modal owns the keyboard while focus is inside it.
            const owner = (document.activeElement as HTMLElement | null)?.closest('[aria-modal="true"]');
            if (owner && owner !== dialog) return;

            if (e.key === "Escape") {
                e.stopPropagation();
                onEscapeRef.current();
                return;
            }
            if (e.key !== "Tab") return;

            const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE));
            if (items.length === 0) {
                e.preventDefault();
                dialog.focus();
                return;
            }
            const first = items[0];
            const last = items[items.length - 1];
            const active = document.activeElement;

            if (!dialog.contains(active)) {
                e.preventDefault();
                first.focus();
            } else if (e.shiftKey && (active === first || active === dialog)) {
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
            // Restore focus to the control that opened the modal (if it still exists)
            if (previouslyFocused?.isConnected) previouslyFocused.focus();
        };
    }, [open, dialogRef, rootRef]);
}
