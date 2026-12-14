import { useState } from "react";
import "./LabelInput.css";
import "./FileUploadField.css";

type FileUploadFieldProps = {
    labelText: string;
    buttonText: string;
    accept: string;
    hintText?: string;
    variant?: "default" | "accent";
    showImagePreview?: boolean;
    file: File | null;
    error?: string;
    fnOnChange: (newFile: File | null) => void;
}

export default function FileUploadField({
    labelText,
    buttonText,
    accept,
    hintText,
    variant = "default",
    showImagePreview = false,
    file,
    error,
    fnOnChange
}: FileUploadFieldProps) {
    const [previewUrl, setPreviewUrl] = useState("");

    const manageFileChange = (evento: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = evento.target.files?.[0] ?? null;
        fnOnChange(selectedFile);

        if (selectedFile && showImagePreview) {
            setPreviewUrl(URL.createObjectURL(selectedFile));
        } else {
            setPreviewUrl("");
        }
    }

    const boxClassName = [
        "file-upload-box",
        variant === "accent" ? "file-upload-box-accent" : "",
        error ? "file-upload-box-error" : ""
    ].join(" ").trim();

    return (
        <div className="labelInput-container">
            <label className="field-label">{labelText}</label>
            <div className={boxClassName}>
                {previewUrl && (
                    <img
                        className="file-upload-preview"
                        src={previewUrl}
                        alt="Selected preview"
                    />
                )}

                <label className="file-upload-button">
                    {buttonText}
                    <input
                        className="file-hidden-input"
                        type="file"
                        accept={accept}
                        onChange={manageFileChange}
                    />
                </label>

                <span className="file-upload-name">
                    {file ? file.name : "No file selected"}
                </span>

                {hintText && <span className="file-upload-hint">{hintText}</span>}
            </div>
            {error && <span className="field-error-message">{error}</span>}
        </div>
    )
}