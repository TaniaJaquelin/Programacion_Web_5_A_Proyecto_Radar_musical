import { client } from "../conf/axios";

export type UserProfile = {
    id: number;
    name: string;
    email: string;
    role: "artist" | "listener";
    bio: string;
    avatarUrl: string;
};

export type UpdateProfileData = {
    name: string;
    email: string;
    bio: string;
};

//get current user profile
export const getMyProfile = async (
    token: string
): Promise<UserProfile> => {
    const response = await client.get<UserProfile>(
        "/auth/me",
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};

//update current user profile
export const updateMyProfile = async (
    data: UpdateProfileData,
    token: string
): Promise<UserProfile> => {
    const response = await client.patch<{
        message: string;
        profile: UserProfile;
    }>(
        "/auth/me",
        data,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data.profile;
};