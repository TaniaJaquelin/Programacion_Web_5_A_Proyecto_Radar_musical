import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./UploadMusicPage.css";
import LabelInput from "../components/molecules/LabelInput";
import LabelSelect from "../components/molecules/LabelSelect";
import LabelTextArea from "../components/molecules/LabelTextArea";
import FileUploadField from "../components/molecules/FileUploadField";
import AlertMessage from "../components/molecules/AlertMessage";
import Button from "../components/atoms/Button";
import type { AlertState } from "../types/alert";
import type { SelectOption } from "../types/forms";

const GENRE_OPTIONS: SelectOption[] = [
    { value: "rock", label: "Rock" },
    { value: "pop", label: "Pop" },
    { value: "indie", label: "Indie" },
    { value: "hip-hop", label: "Hip-Hop / Rap" },
    { value: "electronic", label: "Electronic" },
    { value: "regional", label: "Regional / Folk" },
    { value: "jazz", label: "Jazz / Soul" }
];

export default function UploadMusicPage() {
    const navigate = useNavigate();

    //creating upload hooks
    const [title, setTitle] = useState("");
    const [genre, setGenre] = useState("");
    const [description, setDescription] = useState("");
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [audioFile, setAudioFile] = useState<File | null>(null);

    //validation and alert hooks
    const [titleError, setTitleError] = useState("");
    const [genreError, setGenreError] = useState("");
    const [audioError, setAudioError] = useState("");
    const [coverError, setCoverError] = useState("");
    const [alert, setAlert] = useState<AlertState>(null);

    //creating upload events
    const manageTitle = (inputText: string) => {
        setTitle(inputText);
        setTitleError("");
    }

    const manageGenre = (inputText: string) => {
        setGenre(inputText);
        setGenreError("");
    }

    const manageDescription = (inputText: string) => {
        setDescription(inputText);
    }

    const manageCoverFile = (newFile: File | null) => {
        setCoverFile(newFile);
        setCoverError("");
    }

    const manageAudioFile = (newFile: File | null) => {
        setAudioFile(newFile);
        setAudioError("");
    }

    const validateForm = () => {
        let isValid = true;

        if (!title.trim()) {
            setTitleError("Track title is required");
            isValid = false;
        } else if (title.trim().length < 2) {
            setTitleError("Track title must have at least 2 characters");
            isValid = false;
        }

        if (!genre.trim()) {
            setGenreError("Please select a music genre");
            isValid = false;
        }

        if (!audioFile) {
            setAudioError("An audio file (MP3) is required");
            isValid = false;
        } else if (audioFile.size > 15 * 1024 * 1024) {
            setAudioError("Audio file must be smaller than 15 MB");
            isValid = false;
        }

        if (coverFile && coverFile.size > 5 * 1024 * 1024) {
            setCoverError("Cover image must be smaller than 5 MB");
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
                message: "Please complete all required track fields before publishing"
            });
            return;
        }

        setAlert({
            type: "success",
            message: `Track "${title.trim()}" validated and ready to publish`
        });
    }

    return (
        <section className="upload-container">
            <div className="upload-area">
                <header className="upload-header">
                    <Link to="/artists" className="upload-brand">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                            <circle cx="12" cy="12" r="10" stroke="#7C3AED" strokeWidth="2.2" />
                            <circle cx="12" cy="12" r="4" fill="#3B82F6" />
                        </svg>
                        <h1>Radar Musical</h1>
                    </Link>

                    <nav className="upload-nav">
                        <Link to="/artists" className="upload-nav-link">Artists</Link>
                        <Link to="/profile/edit" className="upload-nav-link">Edit Profile</Link>
                    </nav>
                </header>

                <h2 className="upload-subtitle">Upload New Track</h2>

                {alert && (
                    <AlertMessage
                        type={alert.type}
                        message={alert.message}
                        onClose={() => setAlert(null)}
                    />
                )}

                <form className="form-container" onSubmit={sendForm} noValidate>
                    <div className="upload-columns">
                        <div className="upload-left-column">
                            <FileUploadField
                                labelText="Cover Artwork"
                                buttonText="Choose Cover Image"
                                accept="image/png,image/jpeg,image/webp"
                                hintText="PNG, JPG or WEBP (max 5 MB)"
                                variant="accent"
                                showImagePreview
                                file={coverFile}
                                error={coverError}
                                fnOnChange={manageCoverFile}
                            />

                            <FileUploadField
                                labelText="Audio File (MP3) *"
                                buttonText="Select Audio Track"
                                accept="audio/mpeg,audio/mp3,audio/*"
                                hintText="MP3 format up to 15 MB"
                                file={audioFile}
                                error={audioError}
                                fnOnChange={manageAudioFile}
                            />
                        </div>

                        <div className="upload-right-column">
                            <LabelInput
                                labelText="Track Title *"
                                inputType="text"
                                placeHolder="Enter track title"
                                value={title}
                                error={titleError}
                                fnOnChange={manageTitle}
                            />

                            <LabelSelect
                                labelText="Music Genre *"
                                placeholder="Select a genre"
                                options={GENRE_OPTIONS}
                                value={genre}
                                error={genreError}
                                fnOnChange={manageGenre}
                            />

                            <LabelTextArea
                                labelText="Track Description / Credits"
                                placeHolder="Tell listeners about this release, collaborators or lyrics..."
                                value={description}
                                rows={5}
                                fnOnChange={manageDescription}
                            />
                        </div>
                    </div>

                    <div className="upload-buttons-row">
                        <button
                            type="button"
                            className="secondary-button"
                            onClick={() => navigate("/artists")}
                        >
                            Back
                        </button>
                        <Button buttonType="submit" buttonText="Publish" />
                    </div>
                </form>
            </div>
        </section>
    )
}
