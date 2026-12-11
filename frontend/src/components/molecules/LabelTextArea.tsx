import "./LabelSelect.css";
import "./LabelTextArea.css";

type LabelTextAreaProps = {
  labelText: string;
  placeHolder?: string;
  value: string;
  rows?: number;
  fnOnChange: (newValue: string) => void;
};

export default function LabelTextArea({
  labelText,
  placeHolder,
  value,
  rows = 4,
  fnOnChange,
}: LabelTextAreaProps) {
  return (
    <div className="rm-field-group">
      <label className="rm-field-label">{labelText}</label>
      <textarea
        className="rm-field-textarea"
        placeholder={placeHolder}
        value={value}
        rows={rows}
        onChange={(event) => fnOnChange(event.target.value)}
      />
    </div>
  );
}