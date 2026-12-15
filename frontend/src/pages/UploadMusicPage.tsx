import { useEffect, useState } from "react";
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
import { getMusicGenres, uploadSong } from "../services/songs.service";
import axios from "axios";



export default function UploadMusicPage() {
    const navigate = useNavigate();


    //save music genres
    const [genreOptions, setGenreOptions] = useState<SelectOption[]>([]);
    const [loadingGenres, setLoadingGenres] = useState(true);
    const [alert, setAlert] = useState<AlertState>(null);

    //load genres from backend
    useEffect(() => {
        let active = true;

        const loadGenres = async () => {
            try {
                const genres = await getMusicGenres();

                if (!active) return;

                const options = genres.map((item) => ({
                    value: String(item.id),
                    label: item.name
                }));

                setGenreOptions(options);
            } catch (error) {
                console.log(error);

                if (active) {
                    setAlert({
                        type: "error",
                        message: "Could not load music genres"
                    });
                }
            } finally {
                if (active) {
                    setLoadingGenres(false);
                }
            }
        };

        loadGenres();

        return () => {
            active = false;
        };
    }, []);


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
    

    //upload status
    const [sending, setSending] = useState(false);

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

    const sendForm = async (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        setAlert(null);

        if (sending) return;

        if (!validateForm()) {
            setAlert({
                type: "warning",
                message: "Please complete all required track fields before publishing"
            });
            return;
        }

        //get login token
        const token = sessionStorage.getItem("authToken");

        if (!token) {
            setAlert({
                type: "error",
                message: "Please sign in with an artist account"
            });
            return;
        }

        if (!audioFile) return;

        //prepare song data
        const formData = new FormData();

        formData.append("title", title.trim());
        formData.append("genreId", genre);
        formData.append("audio", audioFile);

        if (coverFile) {
            formData.append("cover", coverFile);
        }

        setSending(true);

        try {
            //upload song with axios
            await uploadSong(formData, token);

            setAlert({
                type: "success",
                message: "Song uploaded successfully"
            });

        } catch (error) {
            let message = "Could not upload song";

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
                                placeholder={
                                    loadingGenres
                                        ? "Loading genres..."
                                        : genreOptions.length === 0
                                            ? "No genres available"
                                            : "Select a genre"
                                }
                                options={genreOptions}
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
                       
                        <Button
                            buttonType="submit"
                            buttonText={sending ? "Publishing..." : "Publish"}
                            disabled={
                                sending ||
                                loadingGenres ||
                                genreOptions.length === 0
                            }
                        />
                    </div>
                </form>
            </div>
        </section>
    )
}
