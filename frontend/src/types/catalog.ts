export type CatalogTrack = {
    id: number;
    title: string;
    genre: string;
    artistId: number;
    artistName: string;
    audioUrl?: string;
    coverUrl?: string;
}