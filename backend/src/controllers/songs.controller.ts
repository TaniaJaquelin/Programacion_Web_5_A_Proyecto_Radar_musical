
import { Request, Response } from "express";
import { open, unlink } from "node:fs/promises";
import { User, Song, MusicGenre } from "../models";

//get uploaded files
const getFiles = (req: Request) => {
    return req.files as {
        [fieldname: string]: Express.Multer.File[];
    } | undefined;
};

//delete files if something fails
const deleteFiles = async (req: Request) => {
    const files = getFiles(req);

    for (const file of Object.values(files ?? {}).flat()) {
        await unlink(file.path).catch(() => {});
    }
};

//read file header
const readHeader = async (filePath: string): Promise<Buffer> => {
    const file = await open(filePath, "r");

    try {
        const buffer = Buffer.alloc(12);
        const result = await file.read(buffer, 0, 12, 0);
        return buffer.subarray(0, result.bytesRead);
    } finally {
        await file.close();
    }
};

//check mp3 file
const isMp3 = (header: Buffer): boolean => {
    return header.toString("ascii", 0, 3) === "ID3" ||
        (header.length >= 2 &&
            header[0] === 0xff &&
            (header[1] & 0xe0) === 0xe0);
};

//check image file
const isImage = (header: Buffer, name: string): boolean => {
    const extension = name.toLowerCase().split(".").pop();

    if (extension === "png") {
        return header.subarray(0, 8).toString("hex") ===
            "89504e470d0a1a0a";
    }

    if (extension === "jpg" || extension === "jpeg") {
        return header.subarray(0, 3).toString("hex") === "ffd8ff";
    }

    if (extension === "webp") {
        return header.toString("ascii", 0, 4) === "RIFF" &&
            header.toString("ascii", 8, 12) === "WEBP";
    }

    return false;
};

export class SongsController {

    //get all active genres
    getGenres = async (_req: Request, res: Response): Promise<void> => {
        try {
           
            const genres = await MusicGenre.findAll({
                where: { active: true },
                attributes: ["id", "name"]
            });

            res.status(200).json(genres);
        } catch (error) {
            console.log(error);

            res.status(500).json({
                message: "Could not load music genres"
            });
        }
    };

    //create a new song
    createSong = async (req: Request, res: Response): Promise<void> => {
        const files = getFiles(req);
        const audio = files?.audio?.[0];
        const cover = files?.cover?.[0];

        try {
            const title = String(req.body.title ?? "").trim();
            const genreId = Number(req.body.genreId);

            //validate form data
            if (title.length < 2 || title.length > 150) {
                await deleteFiles(req);
                res.status(400).json({ message: "Invalid song title" });
                return;
            }

            if (!Number.isInteger(genreId) || genreId <= 0) {
                await deleteFiles(req);
                res.status(400).json({ message: "Invalid genre ID" });
                return;
            }

            if (!audio) {
                await deleteFiles(req);
                res.status(400).json({ message: "MP3 file required" });
                return;
            }

            if (cover && cover.size > 5 * 1024 * 1024) {
                await deleteFiles(req);
                res.status(400).json({ message: "Cover exceeds 5 MB" });
                return;
            }

            //validate file content
            const audioHeader = await readHeader(audio.path);

            if (!isMp3(audioHeader)) {
                await deleteFiles(req);
                res.status(400).json({ message: "Invalid MP3 content" });
                return;
            }

            if (cover) {
                const coverHeader = await readHeader(cover.path);

                if (!isImage(coverHeader, cover.originalname)) {
                    await deleteFiles(req);
                    res.status(400).json({ message: "Invalid image content" });
                    return;
                }
            }

            //check authenticated artist
            const artist = await User.findByPk(req.user?.id);

            if (!artist || artist.role !== "artist" || !artist.active) {
                await deleteFiles(req);
                res.status(403).json({ message: "Artist account required" });
                return;
            }

            //check genre
            const genre = await MusicGenre.findByPk(genreId);

            if (!genre || !genre.active) {
                await deleteFiles(req);
                res.status(404).json({ message: "Genre not found" });
                return;
            }

            //get uploaded file urls
            const baseUrl = `${req.protocol}://${req.get("host")}`;
            const audioUrl = `${baseUrl}/uploads/audio/${audio.filename}`;

            const coverUrl = cover
                ? `${baseUrl}/uploads/covers/${cover.filename}`
                : "";

            //save song in database
            const song = Song.build();

            song.user_id = artist.id;
            song.title = title;
            song.music_genre = genre.id;
            song.audio_Url = audioUrl;
            song.cover_Url = coverUrl;

            await song.save();

            res.status(201).json({
                message: "Song uploaded successfully",
                song: {
                    id: song.id,
                    title: song.title,
                    audioUrl,
                    coverUrl
                }
            });

        } catch (error) {
            await deleteFiles(req);
            console.log(error);

            res.status(500).json({
                message: "Could not upload song"
            });
        }
    };
}
