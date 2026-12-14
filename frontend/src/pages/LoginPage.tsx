import { useState } from "react";
import "./LoginPage.css";
import { loginUser } from "../auth/services/auth.service";
import LabelInput from "../components/molecules/LabelInput";
import Button from "../components/atoms/Button";
import AlertMessage from "../components/molecules/AlertMessage";
import type { AlertState } from "../types/alert";
import { Link, useNavigate } from "react-router-dom";

function LoginPage() {
    const navigate = useNavigate();

    //creating login hooks
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [emailError, setEmailError] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [alert, setAlert] = useState<AlertState>(null);
    const [loading, setLoading] = useState(false);

    //creating login events
    const manageEmail = (inputText: string) => {
        setEmail(inputText);
        setEmailError("");
    }

    const managePassword = (inputText: string) => {
        setPassword(inputText);
        setPasswordError("");
    }

    const validateForm = () => {
        let isValid = true;

        if (!email.trim()) {
            setEmailError("Email is required");
            isValid = false;
        } else if (!email.includes("@") || !email.includes(".")) {
            setEmailError("Enter a valid email address");
            isValid = false;
        }

        if (!password.trim()) {
            setPasswordError("Password is required");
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
                message: "Please complete all required fields correctly"
            });
            return;
        }

        setLoading(true);
        const login = await loginUser({ email: email.trim(), password });
        setLoading(false);

        if (!login.ok) {
            setAlert({
                type: "error",
                message: login.message
            });
            return;
        }

        //save login token
        const loginData = login.data as { token?: string } | undefined;

        if (!loginData?.token) {
            setAlert({
                type: "error",
                message: "Authentication token was not received"
            });
            return;
        }

        sessionStorage.setItem("authToken", loginData.token);


        setAlert({
            type: "success",
            message: login.message
        });

        setTimeout(() => {
            navigate("/artists");
        }, 1000);
    }

    return (
        <>
            <section>
                <div className="login-container">
                    <div className="sign-in-area">
                        <img src="./images/login/logo_icon.svg" alt="Radar Musical" />
                        <h1>Radar Musical</h1>
                        <p>Discover your favorite music style and local artists</p>

                        <form className="form-container" onSubmit={sendForm} noValidate>
                            {alert && (
                                <AlertMessage
                                    type={alert.type}
                                    message={alert.message}
                                    onClose={() => setAlert(null)}
                                />
                            )}

                            <LabelInput
                                labelText="Email adressed"
                                inputType="email"
                                placeHolder="name@example.com"
                                value={email}
                                error={emailError}
                                fnOnChange={manageEmail}
                            />

                            <LabelInput
                                labelText="Password"
                                inputType="password"
                                placeHolder="*************"
                                value={password}
                                error={passwordError}
                                fnOnChange={managePassword}
                            />

                            <Button
                                buttonType="submit"
                                buttonText={loading ? "Signing in..." : "Sign In"}
                                disabled={loading}
                            />
                        </form>
                    </div>
                    <div className="sign-up-area">
                        <p>Don't have an account? <Link to="/register">Sign up</Link></p>
                    </div>
                </div>
            </section>
        </>
    )
}

export default LoginPage