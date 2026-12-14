
import { client } from "../conf/axios";

//music genre data
export type MusicGenre = {
    id: number;
    name: string;
};

//get genres from backend
export const getMusicGenres = async (): Promise<MusicGenre[]> => {
    const response = await client.get<MusicGenre[]>("/songs/genres");
    return response.data;
};

//upload new song
export const uploadSong = async (
    formData: FormData,
    token: string
): Promise<void> => {
    await client.post("/songs", formData, {
        headers: {
            Authorization: `Bearer ${token}`
        },
        timeout: 120000
    });
};
