
import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from "vitest";
import express from "express";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { Song, MusicGenre } from "../src/models";
import { RecommendationsRoutes } from "../src/routes/recommendations.routes";

//mock database models
vi.mock("../src/models", () => ({
    Song: {
        findByPk: vi.fn(),
        findAll: vi.fn()
    },
    MusicGenre: {
        findByPk: vi.fn()
    },
    User: {}
}));

describe("Recommendations integration tests", () => {
    const app = express();
    app.use("/api/v1/recommendations", RecommendationsRoutes.router);

    let server: Server;
    let baseUrl: string;

    beforeAll(async () => {
        server = await new Promise<Server>((resolve) => {
            const listener = app.listen(0, () => resolve(listener));
        });

        const address = server.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${address.port}`;
    });

    afterAll(async () => {
        await new Promise<void>((resolve, reject) => {
            server.close((error) => {
                if (error) reject(error);
                else resolve();
            });
        });
    });

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("should return 400 for an invalid song ID", async () => {
        const response = await fetch(`${baseUrl}/api/v1/recommendations/abc`);

        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({
            message: "Invalid song ID"
        });
    });

    it("should return songs from the same genre", async () => {
        vi.mocked(Song.findByPk).mockResolvedValue({
            id: 1,
            active: true,
            music_genre: 1
        } as any);

        vi.mocked(MusicGenre.findByPk).mockResolvedValue({
            id: 1,
            name: "Rock",
            active: true
        } as any);

        vi.mocked(Song.findAll).mockResolvedValue([
            {
                id: 2,
                title: "gatitos 2",
                audio_Url: "/uploads/audio/gatitos.mp3",
                cover_Url: "",
                get: () => ({
                    id: 1,
                    name: "taniacantante"
                })
            }
        ] as any);

        const response = await fetch(`${baseUrl}/api/v1/recommendations/1`);
        const data = await response.json();

        expect(response.status).toBe(200);
        expect(data.genre.name).toBe("Rock");
        expect(data.songs).toHaveLength(1);
        expect(data.songs[0].title).toBe("gatitos 2");
        expect(data.songs[0].id).not.toBe(1);
    });

    it("should return an empty list when there are no recommendations", async () => {
        vi.mocked(Song.findByPk).mockResolvedValue({
            id: 1,
            active: true,
            music_genre: 1
        } as any);

        vi.mocked(MusicGenre.findByPk).mockResolvedValue({
            id: 1,
            name: "Rock",
            active: true
        } as any);

        vi.mocked(Song.findAll).mockResolvedValue([] as any);

        const response = await fetch(`${baseUrl}/api/v1/recommendations/1`);
        const data = await response.json();

        expect(response.status).toBe(200);
        expect(data.songs).toEqual([]);
    });
});
