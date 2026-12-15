import { Request, Response, NextFunction } from "express";
import multer from "multer";
import path from "node:path";
import { mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { readFile, unlink } from "node:fs/promises";

//save profile pictures
const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        const folder = path.resolve("uploads/avatars");
        mkdirSync(folder, { recursive: true });
        cb(null, folder);
    },
    filename: (_req, file, cb) => {
        const extension = file.mimetype === "image/png" ? ".png" : ".jpg";
        cb(null, `${randomUUID()}${extension}`);
    }
});

//validate image format
const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (_req, file, cb) => {
        const validType = ["image/jpeg", "image/png"]
            .includes(file.mimetype);

        const validName = /\.(jpg|jpeg|png)$/i.test(file.originalname);

        if (!validType || !validName) {
            cb(new Error("Only JPG and PNG images are allowed"));
            return;
        }

        cb(null, true);
    }
}).single("avatar");

//receive profile picture
export const receiveAvatar = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    upload(req, res, async (error) => {
        if (error) {
            res.status(400).json({
                message: error.message
            });
            return;
        }

        if (!req.file) {
            next();
            return;
        }

        try {
            //validate image content
            const bytes = await readFile(req.file.path);

            const isJpg =
                bytes.length >= 3 &&
                bytes[0] === 0xff &&
                bytes[1] === 0xd8 &&
                bytes[2] === 0xff;

            const isPng =
                bytes.length >= 8 &&
                bytes.subarray(0, 8).equals(
                    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
                );

            const validImage =
                (req.file.mimetype === "image/jpeg" && isJpg) ||
                (req.file.mimetype === "image/png" && isPng);

            if (!validImage) {
                await unlink(req.file.path);

                res.status(400).json({
                    message: "Invalid image content"
                });
                return;
            }

            next();

        } catch (error) {
            await unlink(req.file.path).catch(() => {});

            res.status(500).json({
                message: "Could not process profile picture"
            });
        }
    });
};
