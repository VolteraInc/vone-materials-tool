import { useEffect, CSSProperties, ReactNode } from "react";
import { X } from "@phosphor-icons/react";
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
    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [open, onClose]);

    const style = {
        width: typeof width === "number" ? `min(${width}px, 100vw)` : width,
        ...(borderColor && { "--side-panel-border-color": borderColor }),
    } as CSSProperties;

    return (
        <>
            <div
                className={`side-panel__backdrop ${open ? "is-open" : ""}`}
                onClick={closeOnBackdrop ? onClose : undefined}
            />
            <aside
                className={`side-panel ${open ? "is-open" : ""} ${className}`}
                style={style}
                role="dialog"
                aria-modal="true"
                aria-hidden={!open}
            >
                {header ?? (
                    <header className="side-panel__header">
                        <h2 className="poppins-semibold">{title}</h2>
                        <button className="side-panel__close-button" type="button" onClick={onClose} aria-label="Close panel">
                            <X size={18} weight="bold" />
                        </button>
                    </header>
                )}
                <div className="side-panel__body">{children}</div>
                {footer && <footer className="side-panel__footer">{footer}</footer>}
            </aside>
        </>
    );
}