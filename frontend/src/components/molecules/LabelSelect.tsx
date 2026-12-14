import "./LabelInput.css";
import "./LabelSelect.css";
import type { SelectOption } from "../../types/forms";

type LabelSelectProps = {
    labelText: string;
    options: SelectOption[];
    value: string;
    placeholder?: string;
    error?: string;
    fnOnChange: (newValue: string) => void;
}

export default function LabelSelect({
    labelText,
    options,
    value,
    placeholder = "Select an option",
    error,
    fnOnChange
}: LabelSelectProps) {
    return (
        <div className="labelInput-container">
            <label className="field-label">{labelText}</label>
            <select
                className={error ? "field-select field-input-error" : "field-select"}
                value={value}
                onChange={(evento) => fnOnChange(evento.target.value)}
            >
                <option value="">{placeholder}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            {error && <span className="field-error-message">{error}</span>}
        </div>
    )
}