
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getArtists, getArtistById } from "./artist.service";
import type { ArtistData } from "./artist.service";
import "./artist.css";

function Artist() {
    //get artist id from url
    const { id } = useParams();

    //creating artist hooks
    const [artist, setArtist] = useState<ArtistData | null>(null);
    const [artists, setArtists] = useState<ArtistData[]>([]);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [refresh, setRefresh] = useState(0);

    //get artists from backend
    useEffect(() => {
        let active = true;

        const loadData = async () => {
            setLoading(true);
            setMessage("");
            setArtist(null);
            setArtists([]);

            if (id) {
                //get one artist
                const artistId = Number(id);

                if (!Number.isInteger(artistId) || artistId <= 0) {
                    setMessage("Invalid artist ID");
                } else {
                    const data = await getArtistById(artistId);

                    if (!active) return;

                    if (data && data.id) {
                        setArtist(data);
                    } else {
                        setMessage("Artist not found or server unavailable");
                    }
                }
            } else {
                //get all artists
                const data = await getArtists();

                if (!active) return;

                if (data) {
                    setArtists(data);
                } else {
                    setMessage("Could not load artists");
                }
            }

            if (active) setLoading(false);
        };

        loadData();

        return () => {
            active = false;
        };
    }, [id, refresh]);

    //search artists by name
    const filteredArtists = artists.filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
    );

    //reload artist data
    const reloadData = () => {
        setRefresh(refresh + 1);
    };

    return (
        <div className="artist-page">
            <header className="artist-header">
                <h1>Radar Musical</h1>
                <p>Artist Profile</p>
            </header>

            <div className="artist-layout">
                <aside className="artist-sidebar">
                    <Link to="/artists" className="artist-active">
                        Local Artists
                    </Link>
                </aside>

                <main className="artist-main">
                    <div className="artist-actions">
                        <h2>{id ? "Artist Profile" : "Discover Artists"}</h2>

                        <button type="button" onClick={reloadData}>
                            Refresh
                        </button>
                    </div>

                    {loading && <p>Loading artists...</p>}

                    {!loading && message && (
                        <section className="artist-profile-box">
                            <div className="artist-information">
                                <h2>Artist unavailable</h2>
                                <p>{message}</p>
                                <Link to="/artists">View all artists</Link>
                            </div>
                        </section>
                    )}

                    {/*show artists list*/}
                    {!loading && !message && !id && (
                        <section className="artist-songs-box">
                            <label htmlFor="artistSearch">
                                Search artist
                            </label>

                            <input
                                id="artistSearch"
                                type="text"
                                placeholder="Search by name"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />

                            <p>{filteredArtists.length} artists found</p>

                            {filteredArtists.map((item) => (
                                <Link
                                    key={item.id}
                                    to={`/artists/${item.id}`}
                                    className="artist-result"
                                >
                                    <h3>{item.name}</h3>
                                    <p>{item.bio || "Independent artist"}</p>
                                    <span>View profile</span>
                                </Link>
                            ))}

                            {filteredArtists.length === 0 && (
                                <p>No artists found</p>
                            )}
                        </section>
                    )}

                    {/*show selected artist*/}
                    {!loading && artist && (
                        <>
                            <section className="artist-profile-box">
                                <div className="artist-photo">
                                    {artist.avatarUrl ? (
                                        <img
                                            src={artist.avatarUrl}
                                            alt={artist.name}
                                        />
                                    ) : (
                                        <span>
                                            {artist.name.charAt(0).toUpperCase()}
                                        </span>
                                    )}
                                </div>

                                <div className="artist-information">
                                    <p className="artist-label">
                                        LOCAL ARTIST
                                    </p>

                                    <h2>{artist.name}</h2>
                                    <p>{artist.bio || "No description yet"}</p>

                                    <Link to="/artists">
                                        Back to artists
                                    </Link>
                                </div>
                            </section>

                            <section className="artist-songs-box">
                                <h2>Songs</h2>

                                {artist.songs && artist.songs.length > 0 ? (
                                    <div className="artist-song-list">
                                        {artist.songs.map((song, index) => (
                                            <div
                                                className="artist-song-row"
                                                key={song.id}
                                            >
                                                <span>{index + 1}</span>

                                                <div>
                                                    <h3>{song.title}</h3>
                                                    <p>{song.genre || "No genre"}</p>

                                                    {song.audioUrl && (
                                                        <audio
                                                            controls
                                                            preload="none"
                                                            src={song.audioUrl}
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="artist-empty">
                                        No songs available yet
                                    </p>
                                )}
                            </section>

                            <section className="artist-about-box">
                                <h2>About the Artist</h2>
                                <p>{artist.bio || "No description yet"}</p>
                            </section>
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}

export default Artist;
