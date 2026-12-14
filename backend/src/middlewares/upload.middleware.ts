
import multer from "multer";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { Request, Response, NextFunction } from "express";

//create upload folders
const audioFolder = path.resolve("uploads/audio");
const coverFolder = path.resolve("uploads/covers");

mkdirSync(audioFolder, { recursive: true });
mkdirSync(coverFolder, { recursive: true });

//save uploaded files
const storage = multer.diskStorage({
    destination: (_req, file, callback) => {
        const folder = file.fieldname === "audio"
            ? audioFolder
            : coverFolder;

        callback(null, folder);
    },

    filename: (_req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();

        callback(null, randomUUID() + extension);
    }
});

//validate file extensions
const fileFilter: multer.Options["fileFilter"] = (
    _req,
    file,
    callback
) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const validAudio =
        file.fieldname === "audio" &&
        extension === ".mp3" &&
        ["audio/mpeg", "audio/mp3"].includes(file.mimetype);

    const validCover =
        file.fieldname === "cover" &&
        (
            (extension === ".png" && file.mimetype === "image/png") ||
            ([".jpg", ".jpeg"].includes(extension) &&
                file.mimetype === "image/jpeg") ||
            (extension === ".webp" && file.mimetype === "image/webp")
        );

    if (validAudio || validCover) {
        callback(null, true);
        return;
    }

    callback(new Error("Invalid file type"));
};

//configure multer
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 15 * 1024 * 1024,
        files: 2,
        fields: 3
    }
}).fields([
    { name: "audio", maxCount: 1 },
    { name: "cover", maxCount: 1 }
]);

//handle uploaded files
export const receiveSongFiles = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    upload(req, res, (error: unknown) => {
        if (error) {
            const message = error instanceof Error
                ? error.message
                : "Upload failed";

            res.status(400).json({ message });
            return;
        }

        next();
    });
};
