
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import express from "express";
import jwt from "jsonwebtoken";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { SongsRoutes } from "../src/routes/songs.routes";

describe("Songs integration tests", () => {
    const app = express();
    app.use("/api/v1/songs", SongsRoutes.router);

    let server: Server;
    let baseUrl: string;
    const originalSecret = process.env.JWT_SECRET;

    beforeAll(async () => {
        process.env.JWT_SECRET = "integration-test-secret";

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

        if (originalSecret === undefined) {
            delete process.env.JWT_SECRET;
        } else {
            process.env.JWT_SECRET = originalSecret;
        }
    });

    it("should reject upload without token", async () => {
        const response = await fetch(`${baseUrl}/api/v1/songs`, {
            method: "POST"
        });

        expect(response.status).toBe(401);
    });

    it("should reject an invalid token", async () => {
        const response = await fetch(`${baseUrl}/api/v1/songs`, {
            method: "POST",
            headers: {
                Authorization: "Bearer invalid-token"
            }
        });

        expect(response.status).toBe(401);
    });

    it("should reject listener accounts", async () => {
        const token = jwt.sign(
            { id: 1, role: "listener" },
            "integration-test-secret"
        );

        const response = await fetch(`${baseUrl}/api/v1/songs`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        expect(response.status).toBe(403);
    });


    it("should reject upload without MP3", async () => {
        const token = jwt.sign(
            { id: 1, role: "artist" },
            "integration-test-secret"
        );

        const formData = new FormData();
        formData.append("title", "Test song");
        formData.append("genreId", "1");

        const response = await fetch(`${baseUrl}/api/v1/songs`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: formData
        });

        expect(response.status).toBe(400);
    });

    it("should reject invalid audio format", async () => {
        const token = jwt.sign(
            { id: 1, role: "artist" },
            "integration-test-secret"
        );

        const formData = new FormData();
        formData.append("title", "Test song");
        formData.append("genreId", "1");
        formData.append(
            "audio",
            new Blob(["not an mp3"], { type: "text/plain" }),
            "test.txt"
        );

        const response = await fetch(`${baseUrl}/api/v1/songs`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: formData
        });

        expect(response.status).toBe(400);
    });

});
