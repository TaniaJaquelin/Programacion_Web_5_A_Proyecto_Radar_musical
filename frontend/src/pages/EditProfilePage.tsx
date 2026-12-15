import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./UploadMusicPage.css";
import "./EditProfilePage.css";
import LabelInput from "../components/molecules/LabelInput";
import LabelTextArea from "../components/molecules/LabelTextArea";
import FileUploadField from "../components/molecules/FileUploadField";
import AlertMessage from "../components/molecules/AlertMessage";
import Button from "../components/atoms/Button";
import type { AlertState } from "../types/alert";
import { uploadArtistAvatar } from "../services/avatar.service";
import { getMyProfile, updateMyProfile } from "../services/profile.service";
import Sidebar from "../components/organisms/Sidebar";

const getErrorMessage = (error: unknown, fallback: string) => {
    if (axios.isAxiosError(error)) {
        const serverMessage = error.response?.data?.message;

        if (typeof serverMessage === "string") {
            return serverMessage;
        }
    }

    return fallback;
};

export default function EditProfilePage() {
    const navigate = useNavigate();

    //creating profile hooks
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("artist");
    const [bio, setBio] = useState("");
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [profileLoaded, setProfileLoaded] = useState(false);

    //validation and alert hooks
    const [nameError, setNameError] = useState("");
    const [emailError, setEmailError] = useState("");
    const [alert, setAlert] = useState<AlertState>(null);

    //load current profile
    useEffect(() => {
        let active = true;
        const token = sessionStorage.getItem("authToken");

        const loadProfile = async () => {
            if (!token) {
                if (active) {
                    setAlert({
                        type: "error",
                        message: "Please sign in first"
                    });

                    setLoading(false);
                }
                return;
            }

            try {
                const profile = await getMyProfile(token);

                if (!active) return;

                setName(profile.name);
                setEmail(profile.email);
                setRole(profile.role);
                setBio(profile.bio ?? "");
                setProfileLoaded(true);

            } catch (error) {
                if (!active) return;

                setAlert({
                    type: "error",
                    message: getErrorMessage(error, "Could not load profile")
                });

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        void loadProfile();

        return () => {
            active = false;
        };
    }, []);

    //creating profile events
    const manageName = (inputText: string) => {
        setName(inputText);
        setNameError("");
    };

    const manageEmail = (inputText: string) => {
        setEmail(inputText);
        setEmailError("");
    };

    const manageBio = (inputText: string) => {
        setBio(inputText);
    };

    const manageAvatarFile = (newFile: File | null) => {
        setAvatarFile(newFile);
    };

    //validate profile fields
    const validateForm = () => {
        let isValid = true;

        setNameError("");
        setEmailError("");

        if (!name.trim() || name.trim().length > 255) {
            setNameError("Name is required (maximum 255 characters)");
            isValid = false;
        }

        if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            email.trim().length > 254
        ) {
            setEmailError("Enter a valid email address");
            isValid = false;
        }

        if (bio.trim().length > 255) {
            setAlert({
                type: "warning",
                message: "Biography must be 255 characters or less"
            });
            isValid = false;
        }

        //picture is optional
        if (avatarFile) {
            const validType = [
                "image/jpeg",
                "image/png"
            ].includes(avatarFile.type);

            const validName = /\.(jpg|jpeg|png)$/i.test(avatarFile.name);

            if (
                !validType ||
                !validName ||
                avatarFile.size > 5 * 1024 * 1024
            ) {
                setAlert({
                    type: "warning",
                    message: "Choose a JPG or PNG image smaller than 5 MB"
                });
                isValid = false;
            }

            if (role !== "artist") {
                setAlert({
                    type: "warning",
                    message: "Only artist accounts can upload profile pictures"
                });
                isValid = false;
            }
        }

        return isValid;
    };

    //save profile information
    const sendForm = async (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        setAlert(null);

        if (sending || !profileLoaded || !validateForm()) {
            return;
        }

        const token = sessionStorage.getItem("authToken");

        if (!token) {
            setAlert({
                type: "error",
                message: "Please sign in first"
            });
            return;
        }

        setSending(true);
        let detailsSaved = false;

        try {
            //save text fields
            const profile = await updateMyProfile(
                {
                    name: name.trim(),
                    email: email.trim(),
                    bio: bio.trim()
                },
                token
            );

            detailsSaved = true;

            setName(profile.name);
            setEmail(profile.email);
            setBio(profile.bio);

            //upload picture only when selected
            if (avatarFile) {
                await uploadArtistAvatar(avatarFile, token);
                setAvatarFile(null);
            }

            setAlert({
                type: "success",
                message: "Profile updated successfully"
            });

        } catch (error) {
            const fallback = detailsSaved
                ? "Profile details were saved, but the picture could not be updated"
                : "Could not update profile";

            setAlert({
                type: detailsSaved ? "warning" : "error",
                message: detailsSaved
                    ? `${fallback}: ${getErrorMessage(error, "Please choose another image")}`
                    : getErrorMessage(error, fallback)
            });

        } finally {
            setSending(false);
        }
    };

    return (
        <div className="profile-layout">
            <Sidebar />

            <section className="profile-container">
                <div className="profile-area">
                    <header className="profile-header">
                        <h1>Edit Profile</h1>

                        <Link
                            to="/upload"
                            className="upload-nav-link"
                        >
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

                    {loading && (
                        <p>Loading profile...</p>
                    )}

                    {!loading && profileLoaded && (
                        <form
                            className="form-container"
                            onSubmit={sendForm}
                            noValidate
                        >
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

                                    <div className="labelInput-container">
                                        <label className="field-label">
                                            Account Role
                                        </label>

                                        <select
                                            className="field-select"
                                            value={role}
                                            disabled
                                        >
                                            <option value="artist">
                                                Artist
                                            </option>
                                            <option value="listener">
                                                Listener
                                            </option>
                                        </select>
                                    </div>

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
                                    buttonText={
                                        sending
                                            ? "Saving..."
                                            : "Save Profile"
                                    }
                                    disabled={sending}
                                />
                            </div>
                        </form>
                    )}
                </div>
            </section>
        </div>
    );
}