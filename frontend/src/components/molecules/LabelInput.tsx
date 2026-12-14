import "./LabelInput.css";

type LabelInputFieldProps = {
    labelText: string;
    inputType: string;
    placeHolder?: string;
    value: string;
    error?: string;
    fnOnChange: (newValue: string) => void;
}

export default function LabelInput({ labelText, inputType, placeHolder, value, error, fnOnChange }: LabelInputFieldProps) {
    return (
        <div className="labelInput-container">
            <label className="field-label">{labelText}</label>
            <input
                className={error ? "field-input field-input-error" : "field-input"}
                type={inputType}
                placeholder={placeHolder}
                value={value}
                onChange={(evento) => fnOnChange(evento.target.value)}
            />
            {error && <span className="field-error-message">{error}</span>}
        </div>
    )
}