import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import LabelInput from "../components/molecules/LabelInput";
import LabelSelect from "../components/molecules/LabelSelect";
import LabelTextArea from "../components/molecules/LabelTextArea";
import FileUploadField from "../components/molecules/FileUploadField";
import "./UploadMusicPage.css";

const GENRE_OPTIONS = [
  { value: "rock", label: "Rock" },
  { value: "pop", label: "Pop" },
  { value: "indie", label: "Indie" },
  { value: "hip-hop", label: "Hip-Hop / Rap" },
  { value: "electronic", label: "Electronic" },
  { value: "regional", label: "Regional / Folk" },
  { value: "jazz", label: "Jazz / Soul" },
];

export default function UploadMusicPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("");
  const [description, setDescription] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage(
      `Ready to publish "${title || "Untitled Track"}" (${genre || "No genre"}).`
    );
  };

  return (
    <div className="upload-page-wrapper">
      <div className="upload-global-container">
        <header className="upload-header">
          <Link to="/artists" className="upload-brand">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="#7c3aed" strokeWidth="2.2" />
              <circle cx="12" cy="12" r="4" fill="#3b82f6" />
            </svg>
            <h1 className="upload-brand-title">Radar Musical</h1>
          </Link>

          <nav className="upload-nav-links">
            <Link to="/artists" className="upload-nav-link">
              Artists
            </Link>
            <Link to="/profile/edit" className="upload-nav-link">
              Edit Profile
            </Link>
          </nav>
        </header>

        <h2 className="upload-page-heading">Upload New Track</h2>

        {statusMessage && (
          <div className="upload-status-banner">{statusMessage}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="upload-form-grid">
            <div className="upload-media-column">
              <FileUploadField
                labelText="Cover Artwork"
                buttonText="Choose Cover Image"
                accept="image/png,image/jpeg,image/webp"
                hintText="PNG, JPG or WEBP (recommended 1:1)"
                variant="accent"
                showImagePreview
                file={coverFile}
                onFileSelect={setCoverFile}
              />

              <FileUploadField
                labelText="Audio File (MP3)"
                buttonText="Select Audio Track"
                accept="audio/mpeg,audio/mp3,audio/*"
                hintText="MP3 format up to 15 MB"
                file={audioFile}
                onFileSelect={setAudioFile}
              />
            </div>

            <div className="upload-fields-column">
              <LabelInput
                labelText="Track Title"
                inputType="text"
                placeHolder="Enter track title"
                value={title}
                fnOnChange={setTitle}
              />

              <LabelSelect
                labelText="Music Genre"
                placeholder="Select a genre"
                options={GENRE_OPTIONS}
                value={genre}
                fnOnChange={setGenre}
              />

              <LabelTextArea
                labelText="Track Description / Credits"
                placeHolder="Tell listeners about this release, collaborators or lyrics..."
                value={description}
                rows={5}
                fnOnChange={setDescription}
              />
            </div>
          </div>

          <div className="upload-actions-row">
            <button
              type="button"
              className="upload-btn-back"
              onClick={() => navigate("/artists")}
            >
              Back
            </button>
            <button type="submit" className="upload-btn-publish">
              Publish
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}