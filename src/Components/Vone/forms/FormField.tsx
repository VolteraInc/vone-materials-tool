import "./FormField.scss";

type FormFieldProps = {
    label: string;
    required?: boolean;
    htmlFor?: string;
    className?: string;
    children: React.ReactNode;
};

function FormField({
    label,
    required = false,
    htmlFor,
    className = "",
    children,
}: FormFieldProps) {
    return (
        <label htmlFor={htmlFor} className={`form-field ${className}`}>
            <span className="form-field__label">
                {label}
                {required && <span className="form-field__required"> *</span>}
            </span>
            {children}
        </label>
    );
}

export default FormField;