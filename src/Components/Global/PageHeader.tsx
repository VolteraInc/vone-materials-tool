import type { ReactNode } from "react";
import "./PageHeader.scss";

interface PageHeaderProps {
    title: string;
    actions?: ReactNode;
}

function PageHeader({ title, actions }: PageHeaderProps) {
    return (
        <header className="page-header__container">
            <h1 className="poppins-semibold">{title}</h1>
            {actions && <div className="page-header__actions">{actions}</div>}
        </header>
    );
}

export default PageHeader;