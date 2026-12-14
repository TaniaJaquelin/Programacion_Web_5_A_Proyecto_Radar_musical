import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    getRecommendations,
    type RecommendationsData
} from "../../services/recommendations.service";

type Props = {
    songId: number | null;
};

export default function Recommendations({ songId }: Props) {

    //creating recommendation hooks
    const [data, setData] = useState<RecommendationsData | null>(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    //load recommendations
    useEffect(() => {
        if (songId === null) {
            setData(null);
            setMessage("");
            setLoading(false);
            return;
        }

        let active = true;

        const loadRecommendations = async () => {
            setLoading(true);
            setMessage("");
            setData(null);

            try {
                const result = await getRecommendations(songId);

                if (active) {
                    setData(result);
                }
            } catch (error) {
                console.log(error);

                if (active) {
                    setMessage("Could not load recommendations");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadRecommendations();

        return () => {
            active = false;
        };
    }, [songId]);

    return (
        <section className="home-section">
            <div className="home-section-header">
                <h2>Recommended for You</h2>

                {data && (
                    <span className="home-section-count">
                        Based on {data.genre.name}
                    </span>
                )}
            </div>

            {songId === null && (
                <div className="home-empty-state">
                    Select a song to see recommendations.
                </div>
            )}

            {loading && (
                <div className="home-empty-state">
                    Loading recommendations...
                </div>
            )}

            {!loading && message && (
                <div className="home-empty-state">
                    {message}
                </div>
            )}

            {!loading && !message && data && data.songs.length === 0 && (
                <div className="home-empty-state">
                    No other songs from this genre yet.
                </div>
            )}

            {!loading && !message && data && data.songs.length > 0 && (
                <div className="home-grid">
                    {data.songs.map((song) => (
                        <article key={song.id} className="catalog-card">
                            <div className="catalog-card-cover">
                                {song.coverUrl ? (
                                    <img src={song.coverUrl} alt={song.title} />
                                ) : (
                                    <span>
                                        {song.title.slice(0, 2).toUpperCase()}
                                    </span>
                                )}
                            </div>

                            <h3>{song.title}</h3>

                            <p className="catalog-card-subtitle">
                                {song.artistName}
                            </p>

                            <div className="catalog-card-footer">
                                <span className="catalog-badge">
                                    {song.genre}
                                </span>

                                <Link
                                    to={`/artists/${song.artistId}`}
                                    className="catalog-play-btn"
                                >
                                    View Artist
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
