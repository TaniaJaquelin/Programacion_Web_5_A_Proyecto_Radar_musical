import { client } from "../conf/axios";

//update artist profile picture
export const uploadArtistAvatar = async (
    avatarFile: File,
    token: string
): Promise<string> => {
    const formData = new FormData();
    formData.append("avatar", avatarFile);

    const response = await client.patch<{
        message: string;
        avatarUrl: string;
    }>("/artists/me/avatar", formData, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    return response.data.avatarUrl;
};
