import "./LabelSelect.css";

export type SelectOption = {
  value: string;
  label: string;
};

type LabelSelectProps = {
  labelText: string;
  options: SelectOption[];
  value: string;
  placeholder?: string;
  fnOnChange: (newValue: string) => void;
};

export default function LabelSelect({
  labelText,
  options,
  value,
  placeholder = "Select an option",
  fnOnChange,
}: LabelSelectProps) {
  return (
    <div className="rm-field-group">
      <label className="rm-field-label">{labelText}</label>
      <select
        className="rm-field-select"
        value={value}
        onChange={(event) => fnOnChange(event.target.value)}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}