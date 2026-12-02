import type { ButtonHTMLAttributes, ReactNode } from "react";
import "./PageButton.scss";

export type PageButtonVariant = "primary" | "secondary" | "tertiary" | "danger";

interface PageButtonProps
    extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "title"> {
    title?: string;
    icon?: ReactNode;
    variant?: PageButtonVariant;
}

function PageButton({
    title,
    icon,
    variant = "primary",
    type = "button",
    className,
    ...buttonProps
}: PageButtonProps) {
    const classes = ["page-button__button", `page-button__button--${variant}`, className]
        .filter(Boolean)
        .join(" ");

    return (
        <div className="page-button__container">
            <button className={classes} type={type} {...buttonProps}>
                {icon}
                {title && <span className="page-button__text poppins-regular">{title}</span>}
            </button>
        </div>
    );
}

export default PageButton;