import { useEffect, useRef, useState } from "react";
import type { CatalogTrack } from "../../types/catalog";

type AudioPlayerProps = {
    tracks: CatalogTrack[];
    currentTrack: CatalogTrack | null;
    isPlaying: boolean;
    onSelectTrack: (track: CatalogTrack) => void;
    onTogglePlay: (playing: boolean) => void;
    onError: (message: string) => void;
};

const formatTime = (sec: number) => {
    if (!Number.isFinite(sec)) return "00:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

export default function AudioPlayer({
    tracks,
    currentTrack,
    isPlaying,
    onSelectTrack,
    onTogglePlay,
    onError
}: AudioPlayerProps) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [time, setTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(0.8);

    const apiBase = import.meta.env.VITE_API_URL || "http://localhost:3000";
    const resolveUrl = (url?: string) => {
        if (!url) return "";
        return url.startsWith("http") ? url : `${apiBase}${url.startsWith("/") ? "" : "/"}${url}`;
    };

    const src = resolveUrl(currentTrack?.audioUrl);
    const coverSrc = resolveUrl(currentTrack?.coverUrl);

    const onTogglePlayRef = useRef(onTogglePlay);
    const onErrorRef = useRef(onError);

    useEffect(() => {
        onTogglePlayRef.current = onTogglePlay;
        onErrorRef.current = onError;
    }, [onTogglePlay, onError]);

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = volume;
        }
    }, [volume]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        if (!src) {
            audio.pause();
            if (isPlaying) {
                onTogglePlayRef.current(false);
            }
            return;
        }

        if (isPlaying) {
            audio.play().catch(() => {
                onTogglePlayRef.current(false);
                onErrorRef.current("Could not play this audio file");
            });
        } else {
            audio.pause();
        }
    }, [isPlaying, src]);

    const changeTrack = (step: number) => {
        if (!tracks.length) return;
        const idx = tracks.findIndex((t) => t.id === currentTrack?.id);
        const nextIdx = (idx + step + tracks.length) % tracks.length;
        onSelectTrack(tracks[nextIdx]);
        onTogglePlay(true);
    };

    const togglePlay = () => {
        if (!currentTrack && tracks.length) return changeTrack(0);
        if (!src) return currentTrack && onError(`"${currentTrack.title}" has no audio file yet`);
        onTogglePlay(!isPlaying);
    };

    return (
        <footer className="home-player-bar">
            <audio
                ref={audioRef}
                src={src || undefined}
                onTimeUpdate={() => setTime(audioRef.current?.currentTime || 0)}
                onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
                onEnded={() => changeTrack(1)}
            />

            <div className="player-now-playing">
                <div className="player-mini-cover">
                    {coverSrc
                        ? <img src={coverSrc} alt={currentTrack?.title || "Cover"} />
                        : (currentTrack?.title.slice(0, 2).toUpperCase() || "RM")}
                </div>
                <div className="player-track-info">
                    <h4>{currentTrack?.title || "Select a track"}</h4>
                    <p>{currentTrack?.artistName || "No track selected"}</p>
                </div>
            </div>

            <div className="player-center-controls">
                <div className="player-buttons-row">
                    <button type="button" className="player-icon-btn" onClick={() => changeTrack(-1)}>Prev</button>
                    <button type="button" className="player-icon-btn player-icon-btn-primary" onClick={togglePlay}>
                        {isPlaying ? "Pause" : "Play"}
                    </button>
                    <button type="button" className="player-icon-btn" onClick={() => changeTrack(1)}>Next</button>
                </div>
                <div className="player-progress-row">
                    <span>{formatTime(time)}</span>
                    <input
                        type="range"
                        className="player-range"
                        min={0}
                        max={duration || 0}
                        value={time}
                        onChange={(e) => {
                            const val = Number(e.target.value);
                            setTime(val);
                            if (audioRef.current) audioRef.current.currentTime = val;
                        }}
                    />
                    <span>{formatTime(duration)}</span>
                </div>
            </div>

            <div className="player-volume-area">
                <span>Vol</span>
                <input
                    type="range"
                    className="player-range player-volume-range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={volume}
                    onChange={(e) => {
                        const val = Number(e.target.value);
                        setVolume(val);
                        if (audioRef.current) audioRef.current.volume = val;
                    }}
                />
            </div>
        </footer>
    );
}