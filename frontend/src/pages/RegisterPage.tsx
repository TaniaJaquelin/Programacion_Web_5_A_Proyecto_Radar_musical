import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./RegisterPage.css";
import LabelInput from "../components/molecules/LabelInput";
import Button from "../components/atoms/Button";
import AlertMessage from "../components/molecules/AlertMessage";
import type { AlertState } from "../types/alert";
import { RegisterUser } from "../auth/services/auth.service";


export default function RegisterPage() {
    const navigate = useNavigate();

    //creating register hooks
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [repeatPassword, setRepeatPassword] = useState("");
    const [role, setRole] = useState("");
    const [bio, setBio] = useState("");

    //validation and alert hooks
    const [nameError, setNameError] = useState("");
    const [emailError, setEmailError] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [repeatPasswordError, setRepeatPasswordError] = useState("");
    const [roleError, setRoleError] = useState("");
    const [alert, setAlert] = useState<AlertState>(null);
    const [loading, setLoading] = useState(false);

    //creating register events
    const manageName = (inputText: string) => {
        setName(inputText);
        setNameError("");
    }

    const manageEmail = (inputText: string) => {
        setEmail(inputText);
        setEmailError("");
    }

    const managePassword = (inputText: string) => {
        setPassword(inputText);
        setPasswordError("");
    }

    const manageRepeatPassword = (inputText: string) => {
        setRepeatPassword(inputText);
        setRepeatPasswordError("");
    }

    const manageRole = (inputText: string) => {
        setRole(inputText);
        setRoleError("");
    }

    const manageBio = (inputText: string) => {
        setBio(inputText);
    }

    const validateForm = () => {
        let isValid = true;

        if (!name.trim()) {
            setNameError("User name is required");
            isValid = false;
        } else if (name.trim().length < 3) {
            setNameError("User name must have at least 3 characters");
            isValid = false;
        }

        if (!email.trim()) {
            setEmailError("Email is required");
            isValid = false;
        } else if (!email.includes("@") || !email.includes(".")) {
            setEmailError("Enter a valid email address");
            isValid = false;
        }

        if (!password) {
            setPasswordError("Password is required");
            isValid = false;
        } else if (password.length < 6) {
            setPasswordError("Password must have at least 6 characters");
            isValid = false;
        }

        if (!repeatPassword) {
            setRepeatPasswordError("Repeat your password");
            isValid = false;
        } else if (password !== repeatPassword) {
            setRepeatPasswordError("Passwords do not match");
            isValid = false;
        }

        const cleanRole = role.trim().toLowerCase();
        if (!cleanRole) {
            setRoleError("Role is required");
            isValid = false;
        } else if (cleanRole !== "artist" && cleanRole !== "listener") {
            setRoleError("Role must be artist or listener");
            isValid = false;
        }

        return isValid;
    }

    const sendForm = async (event: React.SubmitEvent<HTMLFormElement>) => {
        //this avoid to refresh the page (inputs won't errase)
        event.preventDefault();
        setAlert(null);

        if (!validateForm()) {
            setAlert({
                type: "warning",
                message: "Please fix the marked fields before creating your account"
            });
            return;
        }

        setLoading(true);
        const register = await RegisterUser({
            name: name.trim(),
            email: email.trim(),
            password,
            repeatPassword,
            role: role.trim().toLowerCase(),
            bio: bio.trim()
        });
        setLoading(false);

        if (!register.ok) {
            setAlert({
                type: "error",
                message: register.message
            });
            return;
        }

        setAlert({
            type: "success",
            message: register.message
        });

        setTimeout(() => {
            navigate("/");
        }, 1200);
    }

    return (
        <>
            <section>
                <div className="Register-container">
                    <div className="register-area">
                        <img src="../../images/login/logo_icon.svg" alt="Radar Musical" />
                        <h1>CREATE YOUR ACCOUNT</h1>
                        <p>Enter your data to create an account (* obligatory)</p>

                        <form className="form-container" onSubmit={sendForm} noValidate>
                            {alert && (
                                <AlertMessage
                                    type={alert.type}
                                    message={alert.message}
                                    onClose={() => setAlert(null)}
                                />
                            )}

                            <LabelInput
                                labelText="User name *"
                                inputType="text"
                                placeHolder="Name LastName"
                                value={name}
                                error={nameError}
                                fnOnChange={manageName}
                            />

                            <LabelInput
                                labelText="Email adressed *"
                                inputType="email"
                                placeHolder="name@example.com"
                                value={email}
                                error={emailError}
                                fnOnChange={manageEmail}
                            />

                            <LabelInput
                                labelText="Password *"
                                inputType="password"
                                placeHolder="write your password"
                                value={password}
                                error={passwordError}
                                fnOnChange={managePassword}
                            />

                            <LabelInput
                                labelText="Repeat password *"
                                inputType="password"
                                placeHolder="repeat your password"
                                value={repeatPassword}
                                error={repeatPasswordError}
                                fnOnChange={manageRepeatPassword}
                            />

                            <LabelInput
                                labelText="Role *"
                                inputType="text"
                                placeHolder="listener | artist"
                                value={role}
                                error={roleError}
                                fnOnChange={manageRole}
                            />

                            <LabelInput
                                labelText="Bio"
                                inputType="text"
                                placeHolder="describe yourself (opt to you)"
                                value={bio}
                                fnOnChange={manageBio}
                            />

                            <Button
                                buttonType="submit"
                                buttonText={loading ? "Creating..." : "Create account"}
                                disabled={loading}
                            />
                        </form>
                        <p>Already have an account? <Link to="/">Sign in</Link></p>
                    </div>
                </div>
            </section>
        </>
    )
}