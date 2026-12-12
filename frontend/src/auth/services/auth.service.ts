import axios from "axios";
import { client } from "../../conf/axios";
import type { Login } from "../../types/login";
import type { Register } from "../../types/register.ts";

export type AuthResponse = {
    ok: boolean;
    message: string;
    data?: unknown;
}

export const RegisterUser = async (data: Register): Promise<AuthResponse> => {
    try {
        const response = await client.post("/auth/register", data);
        if (response.status !== 201) {
            return {
                ok: false,
                message: response.data?.message || "Could not create account"
            };
        }
        return {
            ok: true,
            message: response.data?.message || "User created successfully",
            data: response.data
        };
    } catch (error) {
        if (axios.isAxiosError(error) && error.response?.data?.message) {
            return {
                ok: false,
                message: error.response.data.message
            };
        }
        return {
            ok: false,
            message: "Connection error with server"
        };
    }
}

export const loginUser = async (data: Login): Promise<AuthResponse> => {
    try {
        const response = await client.post("/auth/login", data);
        if (response.status !== 202) {
            return {
                ok: false,
                message: response.data?.message || "Invalid login response"
            };
        }
        return {
            ok: true,
            message: response.data?.message || "Login successful",
            data: response.data
        };
    } catch (error) {
        if (axios.isAxiosError(error) && error.response?.data?.message) {
            return {
                ok: false,
                message: error.response.data.message
            };
        }
        return {
            ok: false,
            message: "Unable to sign in, verify your credentials"
        };
    }
}