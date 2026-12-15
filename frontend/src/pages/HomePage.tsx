import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./HomePage.css";
import { getArtists, type ArtistData } from "../components/artist/artist.service";
import AlertMessage from "../components/molecules/AlertMessage";
import AudioPlayer from "../components/molecules/AudioPlayer";
import type { AlertState } from "../types/alert";
import type { CatalogTrack } from "../types/catalog";
import Recommendations from "../components/recommendations/Recommendations";
import Sidebar from "../components/organisms/Sidebar";
import { searchExternalArtists, getSimilarLocalArtists, type ExternalArtist } from "../services/externalMusic.service";
import SimilarLocalArtists from "../components/organisms/SimilarLocalArtists";

const DEFAULT_GENRE_FILTERS = ["All", "Electronic", "Indie Rock", "Ambient", "Neo-Soul", "Synthwave", "Rock", "Pop"];

export default function HomePage() {
    const [artists, setArtists] = useState<ArtistData[]>([]);
    const [tracks, setTracks] = useState<CatalogTrack[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedGenre, setSelectedGenre] = useState("All");
    const [currentTrack, setCurrentTrack] = useState<CatalogTrack | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState<AlertState>(null);

    const [externalResults, setExternalResults] = useState<ExternalArtist[]>([]);
    const [selectedCommercial, setSelectedCommercial] = useState<ExternalArtist | null>(null);
    const [similarArtists, setSimilarArtists] = useState<ArtistData[]>([]);
    const [loadingSimilar, setLoadingSimilar] = useState(false);
    const [similarMessage, setSimilarMessage] = useState("");
    const [manualGenre, setManualGenre] = useState("");

    const apiBase = import.meta.env.VITE_API_URL || "http://localhost:3000";
    const resolveUrl = (rawUrl?: string | null) => {
        if (!rawUrl) return "";
        return rawUrl.startsWith("http")
            ? rawUrl
            : `${apiBase}${rawUrl.startsWith("/") ? "" : "/"}${rawUrl}`;
    };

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

    const manageSearch = (inputText: string) => {
        setSearchQuery(inputText);
    };

    const manageGenre = (genre: string) => {
        setSelectedGenre(genre);
    };

    const manageSelectTrack = (track: CatalogTrack) => {
        if (currentTrack?.id === track.id) {
            setIsPlaying(!isPlaying);
            return;
        }
        setCurrentTrack(track);
        setIsPlaying(true);
    };

    //search famous artists in Spotify
    const manageExternalSearch = async () => {
        const text = searchQuery.trim();
        if (!text) return;

        setSelectedCommercial(null);
        setSimilarArtists([]);
        setSimilarMessage("");

        try {
            const results = await searchExternalArtists(text);
            setExternalResults(results);

            if (results.length === 0) {
                setAlert({ type: "warning", message: "No famous artists found" });
            }
        } catch (error) {
            console.log(error);
            setAlert({
                type: "error",
                message: "Could not search famous artists right now"
            });
        }
    }

    //find local artists with the genre of the famous artist
    const manageSelectCommercial = async (artist: ExternalArtist) => {
        setSelectedCommercial(artist);
        setSimilarArtists([]);
        setSimilarMessage("");
        setManualGenre("");

        //if spotify does not send genres, the user choose one
        if (artist.genres.length === 0) {
            return;
        }

        setLoadingSimilar(true);

        try {
            const artists = await getSimilarLocalArtists(artist.genres);
            setSimilarArtists(artists);
        } catch (error) {
            console.log(error);
            setSimilarMessage("Could not load similar local artists");
        } finally {
            setLoadingSimilar(false);
        }
    }

    //find local artists using a genre chosen by the user
    const manageManualGenre = async (genre: string) => {
        setManualGenre(genre);
        setSimilarArtists([]);
        setSimilarMessage("");
        setLoadingSimilar(true);

        try {
            const artists = await getSimilarLocalArtists([genre]);
            setSimilarArtists(artists);
        } catch (error) {
            console.log(error);
            setSimilarMessage("Could not load similar local artists");
        } finally {
            setLoadingSimilar(false);
        }
    }

    const dynamicGenres = Array.from(new Set(tracks.map((track) => track.genre)));
    const genreFilters = dynamicGenres.length > 0 ? ["All", ...dynamicGenres] : DEFAULT_GENRE_FILTERS;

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
                <Sidebar />

                <main className="home-main">
                    <header className="home-topbar">
                        <input
                            className="home-search-input"
                            type="text"
                            placeholder="Search artists, tracks... (press Enter to search famous artists)"
                            value={searchQuery}
                            onChange={(evento) => manageSearch(evento.target.value)}
                            onKeyDown={(evento) => {
                                if (evento.key === "Enter") manageExternalSearch();
                            }}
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
                        {genreFilters.map((genre) => (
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

                    {externalResults.length > 0 && (
                        <section className="home-section">
                            <div className="home-section-header">
                                <h2>Famous Artists</h2>
                                <span className="home-section-count">{externalResults.length} results</span>
                            </div>
                            <div className="home-grid">
                                {externalResults.map((artist) => (
                                    <article key={artist.id} className="catalog-card">
                                        <div className="catalog-card-cover">
                                            {artist.imageUrl ? (
                                                <img src={artist.imageUrl} alt={artist.name} />
                                            ) : (
                                                <span>{artist.name.toUpperCase()}</span>
                                            )}
                                        </div>
                                        <h3>{artist.name}</h3>
                                        <p className="catalog-card-subtitle">
                                            {artist.genres.slice(0, 2).join(", ") || "No genres available"}
                                        </p>
                                        <div className="catalog-card-footer">
                                            <button
                                                type="button"
                                                className="catalog-play-btn"
                                                onClick={() => manageSelectCommercial(artist)}
                                            >
                                                Find similar
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </section>
                    )}

                    {selectedCommercial && selectedCommercial.genres.length === 0 && (
                        <section className="home-section">
                            <div className="home-section-header">
                                <h2>Choose a genre for {selectedCommercial.name}</h2>
                            </div>
                            <p className="catalog-card-subtitle">
                                Spotify no longer shares artist genres, so pick the style you want to explore:
                            </p>
                            <div className="home-filters">
                                {genreFilters
                                    .filter((genre) => genre !== "All")
                                    .map((genre) => (
                                        <button
                                            key={genre}
                                            type="button"
                                            className={
                                                manualGenre === genre
                                                    ? "home-filter-btn home-filter-btn-active"
                                                    : "home-filter-btn"
                                            }
                                            onClick={() => manageManualGenre(genre)}
                                        >
                                            {genre}
                                        </button>
                                    ))}
                            </div>
                        </section>
                    )}

                    {selectedCommercial && (selectedCommercial.genres.length > 0 || manualGenre) && (
                        <SimilarLocalArtists
                            commercialArtistName={selectedCommercial.name}
                            artists={similarArtists}
                            loading={loadingSimilar}
                            message={similarMessage}
                        />
                    )}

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
                                {filteredTracks.map((track) => {
                                    const coverSrc = resolveUrl(track.coverUrl);
                                    const isCurrentPlaying = currentTrack?.id === track.id && isPlaying;

                                    return (
                                        <article key={track.id} className="catalog-card">
                                            <div className="catalog-card-cover">
                                                {coverSrc ? (
                                                    <img src={coverSrc} alt={track.title} />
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
                                                    {isCurrentPlaying ? "Pause" : "Play"}
                                                </button>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    <Recommendations
                        key={currentTrack?.id ?? "none"}
                        songId={currentTrack?.id ?? null}
                    />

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
                                {filteredArtists.map((artist) => {
                                    const avatarSrc = resolveUrl(artist.avatarUrl);

                                    return (
                                        <article key={artist.id} className="catalog-card">
                                            <div className="catalog-card-cover">
                                                {avatarSrc ? (
                                                    <img src={avatarSrc} alt={artist.name} />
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
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </main>
            </div>

            <AudioPlayer
                tracks={filteredTracks}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onSelectTrack={setCurrentTrack}
                onTogglePlay={setIsPlaying}
                onError={(msg) => setAlert({ type: "warning", message: msg })}
            />
        </>
    );
}