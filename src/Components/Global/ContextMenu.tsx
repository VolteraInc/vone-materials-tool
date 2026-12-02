import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "./ContextMenu.scss";

export interface ContextMenuItem {
    label: string;
    onClick: () => void;
    icon?: ReactNode;
    disabled?: boolean;
}

interface ContextMenuProps {
    open: boolean;
    anchor: { x: number; y: number } | null; // viewport coordinates
    items: ContextMenuItem[];
    onClose: () => void;
    title?: string;
    boundarySelector?: string;
}

export default function ContextMenu({ open, anchor, items, onClose, title,
    boundarySelector = ".main-container",
}: ContextMenuProps) {
    const menuRef = useRef<HTMLDivElement>(null);
    const [pos, setPos] = useState({ left: 0, top: 0, maxHeight: undefined as number | undefined });

    // Keep the menu inside the viewport (runs before paint, so no flicker)
    useLayoutEffect(() => {
        if (!open || !anchor || !menuRef.current) return;

        const margin = 16;
        const { width, height } = menuRef.current.getBoundingClientRect();

        // Bounds: the container if found, otherwise the viewport
        const el = document.querySelector(boundarySelector);
        const b = el
            ? el.getBoundingClientRect()
            : { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };

        const maxHeight = b.bottom - b.top - margin * 2;
        const h = Math.min(height, maxHeight);

        setPos({
            left: Math.max(b.left + margin, Math.min(anchor.x, b.right - width - margin)),
            top: Math.max(b.top + margin, Math.min(anchor.y, b.bottom - h - margin)),
            maxHeight,
        });
    }, [open, anchor, items.length, boundarySelector]);

    const openerRef = useRef<HTMLElement | null>(null);
    useEffect(() => {
        if (open) {
            openerRef.current = document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
        }
    }, [open]);

    useEffect(() => {
        if (!open) return;

        menuRef.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();

        const onMouseDown = (e: MouseEvent) => {
            if (!menuRef.current?.contains(e.target as Node)) onClose();
        };
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.preventDefault();
                onClose();
                if (openerRef.current?.isConnected) {
                    openerRef.current.focus({ preventScroll: true });
                }
                return;
            }
            if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
            e.preventDefault();
            const buttons = Array.from(
                menuRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []
            );
            const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
            const next = e.key === "ArrowDown" ? i + 1 : i - 1;
            buttons[(next + buttons.length) % buttons.length]?.focus();
        };

        const onScroll = (e: Event) => {
            if (e.target instanceof Node && menuRef.current?.contains(e.target)) return;
            onClose();
        };

        document.addEventListener("mousedown", onMouseDown);
        document.addEventListener("keydown", onKeyDown);
        window.addEventListener("resize", onClose);
        window.addEventListener("scroll", onScroll, true);
        return () => {
            document.removeEventListener("mousedown", onMouseDown);
            document.removeEventListener("keydown", onKeyDown);
            window.removeEventListener("resize", onClose);
            window.removeEventListener("scroll", onScroll, true);
        };
    }, [open, onClose]);

    if (!open || !anchor) return null;

    return createPortal(
        <div
            ref={menuRef}
            className="context-menu"
            role="menu"
            style={{ left: pos.left, top: pos.top, maxHeight: pos.maxHeight }}
        >
            {/* {title && <p className="context-menu__title">{title}</p>} */}
            {items.map((item) => (
                <button
                    key={item.label}
                    className="context-menu__item"
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onClick={() => {
                        item.onClick();
                        onClose();
                    }}
                >
                    {item.icon}
                    <span>{item.label}</span>
                </button>
            ))}
        </div>,
        document.body
    );
}