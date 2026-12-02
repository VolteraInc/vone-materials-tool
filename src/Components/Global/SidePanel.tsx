import { useLayoutEffect, useRef, useState, CSSProperties, ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "@phosphor-icons/react";
import useModalFocus from "./useModalFocus";
import './SidePanel.scss'

interface SidePanelProps {
    open: boolean;
    onClose: () => void;
    children: ReactNode;
    title?: ReactNode;        // simple title in the default header
    header?: ReactNode;       // replaces the default header entirely
    footer?: ReactNode;       // pinned to the bottom (e.g. Save / Cancel)
    width?: number | string;  // default 420
    closeOnBackdrop?: boolean;
    className?: string;
    borderColor?: string;
}

let panelCount = 0;

export default function SidePanel({
    open,
    onClose,
    children,
    title,
    header,
    footer,
    width = 420,
    closeOnBackdrop = true,
    className = "",
    borderColor,
}: SidePanelProps) {
    const rootRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLElement>(null);
    const [titleId] = useState(() => `side-panel-title-${++panelCount}`);

    // The panel stays mounted for its slide animation, so while closed its
    // contents must not be reachable by Tab or assistive technology.
    useLayoutEffect(() => {
        panelRef.current?.toggleAttribute("inert", !open);
    }, [open]);

    // Focus moves to the panel container (tabIndex=-1); the next Tab hits the first control.
    useModalFocus({ open, dialogRef: panelRef, rootRef, onEscape: onClose });

    const style = {
        width: typeof width === "number" ? `min(${width}px, 100vw)` : width,
        ...(borderColor && { "--side-panel-border-color": borderColor }),
    } as CSSProperties;

    return createPortal(
        <div ref={rootRef}>
            <div
                className={`side-panel__backdrop ${open ? "is-open" : ""}`}
                onClick={closeOnBackdrop ? onClose : undefined}
            />
            <aside
                ref={panelRef}
                className={`side-panel ${open ? "is-open" : ""} ${className}`}
                style={style}
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-hidden={!open}
                aria-labelledby={header ? undefined : titleId}
            >
                {header ?? (
                    <header className="side-panel__header">
                        <h2 id={titleId} className="poppins-semibold">{title}</h2>
                        <button className="side-panel__close-button" type="button" onClick={onClose} aria-label="Close panel">
                            <X size={18} weight="bold" />
                        </button>
                    </header>
                )}
                <div className="side-panel__body">{children}</div>
                {footer && <footer className="side-panel__footer">{footer}</footer>}
            </aside>
        </div>,
        document.body
    );
}
