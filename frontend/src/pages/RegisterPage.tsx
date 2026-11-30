import { useState } from "react";
import "./RegisterPage.css";
import LabelInput from "../components/molecules/LabelInput";
import Button from "../components/atoms/Button";
import { RegisterUser } from "../auth/services/auth.service";


export default function RegisterPage() {
    //creating login hooks
    const [name, setName] = useState("");
    const [email,setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [repeatPassword, setRepeatPassword] = useState("");
    const [role, setRole] = useState("");
    const [bio, setBio] = useState("");


    //creating login events
    const manageName = (inputText: string) => {
        setName(inputText);
    }

    const manageEmail = (inputText:string)=>{
        setEmail(inputText);
    }

    const managePassword = (inputText: string) => {
        setPassword(inputText);
    }

    const manageRepeatPassword = (inputText: string) => {
        setRepeatPassword(inputText);
    }

    const manageRole = (inputText: string) => {
        setRole(inputText);
    }

    const manageBio = (inputText: string) => {
        setBio(inputText);
    }

    const sendForm = async (event: React.SubmitEvent<HTMLFormElement>) => {
        //this avoid to refresh the page (inputs won't errase)
        event.preventDefault();
        //we use the auth.service to do a post request
        const register = await RegisterUser({name, email, password, repeatPassword, role, bio});
        console.log(register);
    }

    return (
        <>
            <section>
                <div className="Register-container">
                    <div className="register-area">
                        <img src="../../images/login/logo_icon.svg" />
                        <h1>CREATE YOUR ACCOUNT</h1>
                        <p>Enter your data to create an account (* obligatory)</p>

                        <form className="form-container"
                            onSubmit={sendForm}
                        >
                            <LabelInput labelText="User name *" inputType="text" placeHolder="Name LastName" value={name} fnOnChange={manageName} />

                            <LabelInput labelText="Email adressed *" inputType="email" placeHolder="name@example.com" value={email} fnOnChange={manageEmail} />

                            <LabelInput labelText="Password *" inputType="password" placeHolder="write your password" value={password} fnOnChange={managePassword} />

                            <LabelInput labelText="Repeat password *" inputType="password" placeHolder="repeat your password" value={repeatPassword} fnOnChange={manageRepeatPassword} />

                            <LabelInput labelText="Role *" inputType="text" placeHolder="listener | artist" value={role} fnOnChange={manageRole} />

                            <LabelInput labelText="Bio" inputType="text" placeHolder="describe yourself (opt to you)" value={bio} fnOnChange={manageBio} />

                            <Button buttonType="submit" buttonText="Create account" />
                        </form>
                    </div>
                </div>
            </section>
        </>
    )
}