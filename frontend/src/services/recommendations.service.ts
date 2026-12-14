import { client } from "../conf/axios";

//recommended song data
export type RecommendedSong = {
    id: number;
    title: string;
    genre: string;
    artistId: number;
    artistName: string;
    audioUrl?: string;
    coverUrl?: string;
};

//recommendations response
export type RecommendationsData = {
    genre: {
        id: number;
        name: string;
    };
    songs: RecommendedSong[];
};

//get recommendations from backend
export const getRecommendations = async (
    songId: number
): Promise<RecommendationsData> => {
    const response = await client.get<RecommendationsData>(
        `/recommendations/${songId}`
    );

    return response.data;
};
