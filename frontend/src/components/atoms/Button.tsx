import "./Button.css"

type ButtonProps = {
    buttonType:"submit"|"reset"|"button";
    buttonText:string;
}

export default function Button({buttonType,buttonText}:ButtonProps) {
    return (
        <div>
            <button className="input-button" type={buttonType}>{buttonText}</button>
        </div>
    )
}