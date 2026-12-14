import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import LabelInput from "../components/molecules/LabelInput";
import LabelSelect from "../components/molecules/LabelSelect";
import LabelTextArea from "../components/molecules/LabelTextArea";
import FileUploadField from "../components/molecules/FileUploadField";
import "./UploadMusicPage.css";
import "./EditProfilePage.css";

const ROLE_OPTIONS = [
  { value: "artist", label: "Artist" },
  { value: "listener", label: "Listener" },
];

export default function EditProfilePage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("artist");
  const [bio, setBio] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavedNotice(`Profile layout ready for "${name || "User"}".`);
  };

  return (
    <div className="profile-edit-wrapper">
      <div className="profile-edit-card">
        <header className="profile-edit-header">
          <h1 className="profile-edit-title">Edit Profile</h1>
          <Link to="/upload" className="upload-nav-link">
            Upload Music
          </Link>
        </header>

        {savedNotice && (
          <div className="upload-status-banner">{savedNotice}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="profile-edit-grid">
            <FileUploadField
              labelText="Profile Picture"
              buttonText="Upload Avatar"
              accept="image/png,image/jpeg,image/webp"
              hintText="Square image recommended"
              showImagePreview
              file={avatarFile}
              onFileSelect={setAvatarFile}
            />

            <div>
              <LabelInput
                labelText="Display Name"
                inputType="text"
                placeHolder="Artist or listener name"
                value={name}
                fnOnChange={setName}
              />

              <LabelInput
                labelText="Contact Email"
                inputType="email"
                placeHolder="you@example.com"
                value={email}
                fnOnChange={setEmail}
              />

              <LabelSelect
                labelText="Account Role"
                options={ROLE_OPTIONS}
                value={role}
                fnOnChange={setRole}
              />

              <LabelTextArea
                labelText="Biography"
                placeHolder="Share your musical style, influences or location..."
                value={bio}
                rows={4}
                fnOnChange={setBio}
              />
            </div>
          </div>

          <div className="profile-edit-actions">
            <button
              type="button"
              className="upload-btn-back"
              onClick={() => navigate("/artists")}
            >
              Cancel
            </button>
            <button type="submit" className="upload-btn-publish">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}