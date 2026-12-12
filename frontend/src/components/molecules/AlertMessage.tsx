import "./AlertMessage.css";
import type { AlertVariant } from "../../types/alert";

type AlertMessageProps = {
    type: AlertVariant;
    message: string;
    onClose: () => void;
}

export default function AlertMessage({ type, message, onClose }: AlertMessageProps) {
    if (!message) {
        return null;
    }

    return (
        <div className={`alert-box alert-${type}`}>
            <p className="alert-text">{message}</p>
            <button className="alert-close-button" type="button" onClick={onClose}>
                x
            </button>
        </div>
    )
}