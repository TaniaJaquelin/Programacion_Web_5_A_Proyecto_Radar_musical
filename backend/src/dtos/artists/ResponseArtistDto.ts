export interface SongSummaryDto {
    id: number;
    title: string;
    audioUrl?: string;
    coverUrl?: string;
    genre?: string;
}

export interface ResponseArtistDto {
    id: number;
    name: string;
    email: string;
    bio?: string | null;
    avatarUrl?: string | null;
    songs?: SongSummaryDto[];
}

export const toResponseArtistDto = (artist: any): ResponseArtistDto => {
    return {
        id: artist.id,
        name: artist.name,
        email: artist.email,
        bio: artist.bio ?? null,
        avatarUrl: artist.avatarUrl ?? null,
        songs: Array.isArray(artist.songs)
            ? artist.songs.map((song: any) => ({
                id: song.id,
                title: song.title,
                audioUrl: song.audioUrl ?? song.audio_Url,
                coverUrl: song.coverUrl ?? song.cover_Url,
                genre: song.genre?.name ?? song.MusicGenre?.name,
            }))
            : undefined,
    };
};