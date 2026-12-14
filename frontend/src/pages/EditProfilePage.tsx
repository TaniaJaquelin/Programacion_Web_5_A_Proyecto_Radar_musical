import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./UploadMusicPage.css";
import "./EditProfilePage.css";
import LabelInput from "../components/molecules/LabelInput";
import LabelSelect from "../components/molecules/LabelSelect";
import LabelTextArea from "../components/molecules/LabelTextArea";
import FileUploadField from "../components/molecules/FileUploadField";
import AlertMessage from "../components/molecules/AlertMessage";
import Button from "../components/atoms/Button";
import type { AlertState } from "../types/alert";
import type { SelectOption } from "../types/forms";

const ROLE_OPTIONS: SelectOption[] = [
    { value: "artist", label: "Artist" },
    { value: "listener", label: "Listener" }
];

export default function EditProfilePage() {
    const navigate = useNavigate();

    //creating profile hooks
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("artist");
    const [bio, setBio] = useState("");
    const [avatarFile, setAvatarFile] = useState<File | null>(null);

    //validation and alert hooks
    const [nameError, setNameError] = useState("");
    const [emailError, setEmailError] = useState("");
    const [roleError, setRoleError] = useState("");
    const [alert, setAlert] = useState<AlertState>(null);

    //creating profile events
    const manageName = (inputText: string) => {
        setName(inputText);
        setNameError("");
    }

    const manageEmail = (inputText: string) => {
        setEmail(inputText);
        setEmailError("");
    }

    const manageRole = (inputText: string) => {
        setRole(inputText);
        setRoleError("");
    }

    const manageBio = (inputText: string) => {
        setBio(inputText);
    }

    const manageAvatarFile = (newFile: File | null) => {
        setAvatarFile(newFile);
    }

    const validateForm = () => {
        let isValid = true;

        if (!name.trim()) {
            setNameError("Display name is required");
            isValid = false;
        } else if (name.trim().length < 3) {
            setNameError("Display name must have at least 3 characters");
            isValid = false;
        }

        if (!email.trim()) {
            setEmailError("Contact email is required");
            isValid = false;
        } else if (!email.includes("@") || !email.includes(".")) {
            setEmailError("Enter a valid email address");
            isValid = false;
        }

        if (role !== "artist" && role !== "listener") {
            setRoleError("Select a valid role");
            isValid = false;
        }

        return isValid;
    }

    const sendForm = (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        setAlert(null);

        if (!validateForm()) {
            setAlert({
                type: "warning",
                message: "Please fix the marked profile fields before saving"
            });
            return;
        }

        setAlert({
            type: "success",
            message: `Profile changes for "${name.trim()}" validated and ready to save`
        });
    }

    return (
        <section className="profile-container">
            <div className="profile-area">
                <header className="profile-header">
                    <h1>Edit Profile</h1>
                    <Link to="/upload" className="upload-nav-link">Upload Music</Link>
                </header>

                {alert && (
                    <AlertMessage
                        type={alert.type}
                        message={alert.message}
                        onClose={() => setAlert(null)}
                    />
                )}

                <form className="form-container" onSubmit={sendForm} noValidate>
                    <div className="profile-columns">
                        <div className="profile-avatar-column">
                            <FileUploadField
                                labelText="Profile Picture"
                                buttonText="Upload Avatar"
                                accept="image/png,image/jpeg,image/webp"
                                hintText="Square image recommended"
                                showImagePreview
                                file={avatarFile}
                                fnOnChange={manageAvatarFile}
                            />
                        </div>

                        <div className="profile-fields-column">
                            <LabelInput
                                labelText="Display Name *"
                                inputType="text"
                                placeHolder="Artist or listener name"
                                value={name}
                                error={nameError}
                                fnOnChange={manageName}
                            />

                            <LabelInput
                                labelText="Contact Email *"
                                inputType="email"
                                placeHolder="you@example.com"
                                value={email}
                                error={emailError}
                                fnOnChange={manageEmail}
                            />

                            <LabelSelect
                                labelText="Account Role *"
                                options={ROLE_OPTIONS}
                                value={role}
                                error={roleError}
                                fnOnChange={manageRole}
                            />

                            <LabelTextArea
                                labelText="Biography"
                                placeHolder="Share your musical style, influences or location..."
                                value={bio}
                                rows={4}
                                fnOnChange={manageBio}
                            />
                        </div>
                    </div>

                    <div className="upload-buttons-row">
                        <button
                            type="button"
                            className="secondary-button"
                            onClick={() => navigate("/artists")}
                        >
                            Cancel
                        </button>
                        <Button buttonType="submit" buttonText="Save Changes" />
                    </div>
                </form>
            </div>
        </section>
    )
}