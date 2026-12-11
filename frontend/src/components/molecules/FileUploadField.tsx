import { useRef, useState, useEffect } from "react";
import "./FileUploadField.css";

type FileUploadFieldProps = {
  labelText: string;
  buttonText: string;
  accept: string;
  hintText?: string;
  variant?: "default" | "accent";
  showImagePreview?: boolean;
  file: File | null;
  onFileSelect: (file: File | null) => void;
};

export default function FileUploadField({
  labelText,
  buttonText,
  accept,
  hintText,
  variant = "default",
  showImagePreview = false,
  file,
  onFileSelect,
}: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file || !showImagePreview) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file, showImagePreview]);

  return (
    <div className="rm-field-group">
      <span className="rm-field-label">{labelText}</span>
      <div
        className={`rm-file-box ${variant === "accent" ? "rm-file-box--accent" : ""}`}
      >
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Selected preview"
            className="rm-file-preview"
          />
        )}

        <button
          type="button"
          className="rm-file-trigger"
          onClick={() => inputRef.current?.click()}
        >
          {buttonText}
        </button>

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="rm-file-hidden-input"
          onChange={(event) => {
            const selected = event.target.files?.[0] ?? null;
            onFileSelect(selected);
          }}
        />

        <span className="rm-file-name">
          {file ? file.name : "No file selected"}
        </span>

        {hintText && <span className="rm-file-hint">{hintText}</span>}
      </div>
    </div>
  );
}