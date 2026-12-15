import { Link } from "react-router-dom";
import type { ArtistData } from "../artist/artist.service";

type SimilarLocalArtistsProps = {
    commercialArtistName: string;
    artists: ArtistData[];
    loading: boolean;
    message: string;
};

const apiBase = import.meta.env.VITE_API_URL;

// funtion to show relative urls
const resolveUrl = (rawUrl?: string | null) => {
    if (!rawUrl) return "";
    return rawUrl.startsWith("http")
        ? rawUrl
        : `${apiBase}${rawUrl.startsWith("/") ? "" : "/"}${rawUrl}`;
};

export default function SimilarLocalArtists({commercialArtistName, artists, loading, message}: SimilarLocalArtistsProps) {
    return (
        <section className="home-section similar-section">
            <div className="home-section-header">
                <h2>Similar Local Artists</h2>
                <span className="home-section-count">
                    Because you searched {commercialArtistName}
                </span>
            </div>

            {loading && (
                <div className="home-empty-state">Looking for local artists...</div>
            )}

            {!loading && message && (
                <div className="home-empty-state">{message}</div>
            )}

            {!loading && !message && artists.length === 0 && (
                <div className="home-empty-state">
                    No local artists with this genre yet.
                </div>
            )}

            {!loading && !message && artists.length > 0 && (
                <div className="home-grid">
                    {artists.map((artist) => {
                        const avatarSrc = resolveUrl(artist.avatarUrl);

                        return (
                            <article key={artist.id} className="catalog-card">
                                <div className="catalog-card-cover">
                                    {avatarSrc ? (
                                        <img src={avatarSrc} alt={artist.name} />
                                    ) : (
                                        <span>{artist.name.toUpperCase()}</span>
                                    )}
                                </div>
                                <h3>{artist.name}</h3>
                                <p className="catalog-card-subtitle">
                                    {artist.bio || "Independent Artist"}
                                </p>
                                <div className="catalog-card-footer">
                                    <span className="catalog-badge">
                                        {artist.songs?.[0]?.genre ?? "Indie"}
                                    </span>
                                    <Link
                                        to={`/artists/${artist.id}`}
                                        className="catalog-play-btn"
                                    >
                                        Listen
                                    </Link>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}