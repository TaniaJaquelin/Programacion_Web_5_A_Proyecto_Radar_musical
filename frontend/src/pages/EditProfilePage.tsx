import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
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
import { uploadArtistAvatar } from "../services/avatar.service";
import Sidebar from "../components/organisms/Sidebar";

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
    const [sending, setSending] = useState(false);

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
        if (!avatarFile) {
            setAlert({
                type: "warning",
                message: "Please select a profile picture"
            });
            return false;
        }

        const validType = ["image/jpeg", "image/png"]
            .includes(avatarFile.type);

        const validName = /\.(jpg|jpeg|png)$/i.test(avatarFile.name);

        if (!validType || !validName) {
            setAlert({
                type: "warning",
                message: "Only JPG and PNG images are allowed"
            });
            return false;
        }

        if (avatarFile.size > 5 * 1024 * 1024) {
            setAlert({
                type: "warning",
                message: "Image must be smaller than 5 MB"
            });
            return false;
        }

        return true;
    }

    const sendForm = async (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        setAlert(null);

        if (sending) return;

        if (!validateForm() || !avatarFile) {
            return;
        }

        const token = sessionStorage.getItem("authToken");

        if (!token) {
            setAlert({
                type: "error",
                message: "Please sign in with an artist account"
            });
            return;
        }

        setSending(true);

        try {
            await uploadArtistAvatar(avatarFile, token);

            setAlert({
                type: "success",
                message: "Profile picture updated successfully."
            });

        } catch (error) {
            let message = "Could not update profile picture";

            if (axios.isAxiosError(error)) {
                const serverMessage = error.response?.data?.message;

                if (typeof serverMessage === "string") {
                    message = serverMessage;
                }
            }

            setAlert({
                type: "error",
                message
            });

        } finally {
            setSending(false);
        }
    }

    return (
        <div className="profile-layout">
            <Sidebar />

            <section className="profile-container">
                <div className="profile-area">
                    <header className="profile-header">
                        <h1>Edit Profile</h1>
                        <Link to="/upload" className="upload-nav-link">
                            Upload Music
                        </Link>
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
                                    accept="image/png,image/jpeg"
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

                            <Button
                                buttonType="submit"
                                buttonText={sending ? "Saving..." : "Save Profile Picture"}
                                disabled={sending}
                            />
                        </div>
                    </form>
                </div>
            </section>
        </div>
    )
}