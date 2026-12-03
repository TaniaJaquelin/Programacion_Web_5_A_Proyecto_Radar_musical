import { client } from "../../conf/axios";

//artist data from backend
export type ArtistData = {
    id: number;
    name: string;
    email: string;
    bio?: string | null;
    avatarUrl?: string | null;
    songs?: {
        id: number;
        title: string;
        genre?: string;
        audioUrl?: string;
        coverUrl?: string;
    }[];
};

//get all artists
export const getArtists = async (): Promise<ArtistData[] | null> => {
    try {
        const response = await client.get<ArtistData[]>("/artists");
        return response.data;
    } catch (error) {
        console.log(error);
        return null;
    }
};

//get artist by id
export const getArtistById = async (id: number): Promise<ArtistData | null> => {
    try {
        const response = await client.get<ArtistData>(`/artists/${id}`);
        return response.data;
    } catch (error) {
        console.log(error);
        return null;
    }
};
