import { client } from "../conf/axios";
import type { ArtistData } from "../components/artist/artist.service";

//commercial artist data (Spotify)
export type ExternalArtist = {
    id: string;
    name: string;
    genres: string[];
    imageUrl: string | null;
    externalUrl: string | null;
};

//search commercial artists in Spotify
export const searchExternalArtists = async (query: string): Promise<ExternalArtist[]> => {
    const response = await client.get<ExternalArtist[]>("/external/artists", {
        params: { q: query, limit: 5 }
    });

    return response.data;
};

//get local artists with the same genres of a commercial artist
export const getSimilarLocalArtists = async (genres: string[]): Promise<ArtistData[]> => {
    const response = await client.get<ArtistData[]>("/artists/similar", {
        params: { genres: genres.join(",") }
    });

    return response.data;
};