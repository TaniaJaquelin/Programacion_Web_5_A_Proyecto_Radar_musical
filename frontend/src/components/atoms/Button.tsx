import "./Button.css"

type ButtonProps = {
    buttonType: "submit" | "reset" | "button";
    buttonText: string;
    disabled?: boolean;
}

export default function Button({ buttonType, buttonText, disabled = false }: ButtonProps) {
    return (
        <div>
            <button className="input-button" type={buttonType} disabled={disabled}>
                {buttonText}
            </button>
        </div>
    )
}