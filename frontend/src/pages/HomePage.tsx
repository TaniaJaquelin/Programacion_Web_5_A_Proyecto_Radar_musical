import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./HomePage.css";
import { getArtists, type ArtistData } from "../components/artist/artist.service";
import AlertMessage from "../components/molecules/AlertMessage";
import type { AlertState } from "../types/alert";
import type { CatalogTrack } from "../types/catalog";
import Recommendations from "../components/recommendations/Recommendations";

const GENRE_FILTERS = ["All", "Electronic", "Indie Rock", "Ambient", "Neo-Soul", "Synthwave", "Rock", "Pop"];

export default function HomePage() {
    //creating catalog hooks
    const [artists, setArtists] = useState<ArtistData[]>([]);
    const [tracks, setTracks] = useState<CatalogTrack[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedGenre, setSelectedGenre] = useState("All");
    const [currentTrack, setCurrentTrack] = useState<CatalogTrack | null>(null);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState<AlertState>(null);

    useEffect(() => {
        const loadCatalog = async () => {
            setLoading(true);
            const data = await getArtists();

            if (!data) {
                setAlert({
                    type: "error",
                    message: "Unable to load artist and song catalog from server"
                });
                setLoading(false);
                return;
            }

            setArtists(data);

            const extractedTracks: CatalogTrack[] = [];
            for (const artist of data) {
                if (artist.songs && artist.songs.length > 0) {
                    for (const song of artist.songs) {
                        extractedTracks.push({
                            id: song.id,
                            title: song.title,
                            genre: song.genre || "Indie",
                            artistId: artist.id,
                            artistName: artist.name,
                            audioUrl: song.audioUrl,
                            coverUrl: song.coverUrl
                        });
                    }
                }
            }

            setTracks(extractedTracks);
            if (extractedTracks.length > 0) {
                setCurrentTrack(extractedTracks[0]);
            }
            setLoading(false);
        };

        loadCatalog();
    }, []);

    //creating filter events
    const manageSearch = (inputText: string) => {
        setSearchQuery(inputText);
    }

    const manageGenre = (genre: string) => {
        setSelectedGenre(genre);
    }

    const manageSelectTrack = (track: CatalogTrack) => {
        setCurrentTrack(track);
    }

    const normalizedSearch = searchQuery.trim().toLowerCase();

    const filteredTracks = tracks.filter((track) => {
        const matchesGenre =
            selectedGenre === "All" ||
            track.genre.toLowerCase() === selectedGenre.toLowerCase();

        const matchesSearch =
            !normalizedSearch ||
            track.title.toLowerCase().includes(normalizedSearch) ||
            track.artistName.toLowerCase().includes(normalizedSearch);

        return matchesGenre && matchesSearch;
    });

    const filteredArtists = artists.filter((artist) => {
        if (!normalizedSearch) {
            return true;
        }
        return (
            artist.name.toLowerCase().includes(normalizedSearch) ||
            (artist.bio && artist.bio.toLowerCase().includes(normalizedSearch))
        );
    });

    const featuredArtist = artists.length > 0 ? artists[0] : null;

    return (
        <>
            <div className="home-layout">
                <aside className="home-sidebar">
                    <div>
                        <div className="home-logo">
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="12" r="10" stroke="#7C3AED" strokeWidth="2.2" />
                                <circle cx="12" cy="12" r="4" fill="#3B82F6" />
                            </svg>
                            <h2>Radar Musical</h2>
                        </div>

                        <nav className="home-nav">
                            <Link to="/home" className="home-nav-link home-nav-link-active">Home</Link>
                            <Link to="/artists" className="home-nav-link">Artists</Link>
                            <Link to="/upload" className="home-nav-link">Upload Music</Link>
                            <Link to="/profile/edit" className="home-nav-link">Edit Profile</Link>
                            <Link to="/" className="home-nav-link">Sign Out</Link>
                        </nav>
                    </div>

                    <div className="home-user-card">
                        <div className="home-user-avatar">RM</div>
                        <div className="home-user-info">
                            <span className="home-user-name">Explorer</span>
                            <span className="home-user-role">Radar Member</span>
                        </div>
                    </div>
                </aside>

                <main className="home-main">
                    <header className="home-topbar">
                        <input
                            className="home-search-input"
                            type="text"
                            placeholder="Search artists, tracks..."
                            value={searchQuery}
                            onChange={(evento) => manageSearch(evento.target.value)}
                        />
                    </header>

                    {alert && (
                        <AlertMessage
                            type={alert.type}
                            message={alert.message}
                            onClose={() => setAlert(null)}
                        />
                    )}

                    <div className="home-filters">
                        {GENRE_FILTERS.map((genre) => (
                            <button
                                key={genre}
                                type="button"
                                className={
                                    selectedGenre === genre
                                        ? "home-filter-btn home-filter-btn-active"
                                        : "home-filter-btn"
                                }
                                onClick={() => manageGenre(genre)}
                            >
                                {genre}
                            </button>
                        ))}
                    </div>

                    <section className="home-hero">
                        <span className="home-hero-tag">ARTIST HIGHLIGHT</span>
                        <h1>{featuredArtist ? featuredArtist.name : "Discover Local Talent"}</h1>
                        <p>
                            {featuredArtist?.bio
                                ? featuredArtist.bio
                                : "Explore independent artists, stream original tracks and support emerging music on Radar Musical."}
                        </p>
                        <div className="home-hero-actions">
                            {filteredTracks.length > 0 && (
                                <button
                                    type="button"
                                    className="home-primary-btn"
                                    onClick={() => manageSelectTrack(filteredTracks[0])}
                                >
                                    Play Featured
                                </button>
                            )}
                            <Link
                                to={featuredArtist ? `/artists/${featuredArtist.id}` : "/artists"}
                                className="home-secondary-btn"
                            >
                                View Artist Profile
                            </Link>
                        </div>
                    </section>

                    <section className="home-section">
                        <div className="home-section-header">
                            <h2>Song Catalog</h2>
                            <span className="home-section-count">{filteredTracks.length} tracks</span>
                        </div>

                        {loading ? (
                            <div className="home-empty-state">Loading catalog...</div>
                        ) : filteredTracks.length === 0 ? (
                            <div className="home-empty-state">
                                No tracks found matching your current filter.
                            </div>
                        ) : (
                            <div className="home-grid">
                                {filteredTracks.map((track) => (
                                    <article key={track.id} className="catalog-card">
                                        <div className="catalog-card-cover">
                                            {track.coverUrl ? (
                                                <img src={track.coverUrl} alt={track.title} />
                                            ) : (
                                                <span>{track.title.slice(0, 2).toUpperCase()}</span>
                                            )}
                                        </div>
                                        <h3>{track.title}</h3>
                                        <p className="catalog-card-subtitle">{track.artistName}</p>
                                        <div className="catalog-card-footer">
                                            <span className="catalog-badge">{track.genre}</span>
                                            <button
                                                type="button"
                                                className="catalog-play-btn"
                                                onClick={() => manageSelectTrack(track)}
                                            >
                                                Play
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                     <Recommendations songId={currentTrack?.id ?? null} />
                    <section className="home-section">
                        <div className="home-section-header">
                            <h2>Artists Catalog</h2>
                            <span className="home-section-count">{filteredArtists.length} artists</span>
                        </div>

                        {loading ? (
                            <div className="home-empty-state">Loading artists...</div>
                        ) : filteredArtists.length === 0 ? (
                            <div className="home-empty-state">
                                No artists found in the catalog.
                            </div>
                        ) : (
                            <div className="home-grid">
                                {filteredArtists.map((artist) => (
                                    <article key={artist.id} className="catalog-card">
                                        <div className="catalog-card-cover">
                                            {artist.avatarUrl ? (
                                                <img src={artist.avatarUrl} alt={artist.name} />
                                            ) : (
                                                <span>{artist.name.slice(0, 2).toUpperCase()}</span>
                                            )}
                                        </div>
                                        <h3>{artist.name}</h3>
                                        <p className="catalog-card-subtitle">
                                            {artist.bio || "Independent Artist"}
                                        </p>
                                        <div className="catalog-card-footer">
                                            <span className="catalog-badge">
                                                {artist.songs?.length ?? 0} tracks
                                            </span>
                                            <Link
                                                to={`/artists/${artist.id}`}
                                                className="catalog-play-btn"
                                            >
                                                Profile
                                            </Link>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </main>
            </div>

            <footer className="home-player-bar">
                <div className="player-now-playing">
                    <div className="player-mini-cover">
                        {currentTrack?.coverUrl ? (
                            <img src={currentTrack.coverUrl} alt={currentTrack.title} />
                        ) : (
                            <span>{currentTrack ? currentTrack.title.slice(0, 2).toUpperCase() : "RM"}</span>
                        )}
                    </div>
                    <div className="player-track-info">
                        <h4>{currentTrack ? currentTrack.title : "Select a track"}</h4>
                        <p>{currentTrack ? currentTrack.artistName : "No track selected"}</p>
                    </div>
                </div>

                <div className="player-center-controls">
                    <div className="player-buttons-row">
                        <button type="button" className="player-icon-btn">Prev</button>
                        <button type="button" className="player-icon-btn player-icon-btn-primary">Play</button>
                        <button type="button" className="player-icon-btn">Next</button>
                    </div>
                    <div className="player-progress-row">
                        <span>00:00</span>
                        <div className="player-progress-track">
                            <div className="player-progress-fill"></div>
                        </div>
                        <span>00:00</span>
                    </div>
                </div>

                <div className="player-volume-area">
                    <span>Vol</span>
                    <div className="player-volume-bar"></div>
                </div>
            </footer>
        </>
    )
}