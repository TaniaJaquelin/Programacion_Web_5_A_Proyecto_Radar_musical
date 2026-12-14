import { Request, Response } from "express";
import { Op } from "sequelize";
import { Song, User, MusicGenre } from "../models";
import type { IUser } from "../models/User";

export class RecommendationsController {

    //get songs from the same genre
    getRecommendations = async (req: Request, res: Response): Promise<void> => {
        try {
            const songId = Number(req.params.songId);

            //validate song id
            if (!Number.isInteger(songId) || songId <= 0) {
                res.status(400).json({
                    message: "Invalid song ID"
                });
                return;
            }

            //find selected song
            const selectedSong = await Song.findByPk(songId);

            if (!selectedSong || !selectedSong.active) {
                res.status(404).json({
                    message: "Song not found"
                });
                return;
            }

            //find music genre
            const genre = await MusicGenre.findByPk(
                selectedSong.music_genre
            );

            if (!genre || !genre.active) {
                res.status(404).json({
                    message: "Music genre not found"
                });
                return;
            }

            //find songs with the same genre
            const songs = await Song.findAll({
                where: {
                    music_genre: genre.id,
                    active: true,
                    id: {
                        [Op.ne]: selectedSong.id
                    }
                },
                include: [
                    {
                        model: User,
                        as: "artist",
                        attributes: ["id", "name"],
                        where: {
                            role: "artist",
                            active: true
                        },
                        required: true
                    }
                ],
                order: [
                    ["date", "DESC"],
                    ["id", "DESC"]
                ],
                limit: 5
            });

            //prepare recommendations
            const recommendations = songs.map((song) => {
                const artist = song.get("artist") as IUser;

                return {
                    id: song.id,
                    title: song.title,
                    genre: genre.name,
                    artistId: artist.id,
                    artistName: artist.name,
                    audioUrl: song.audio_Url,
                    coverUrl: song.cover_Url
                };
            });

            res.status(200).json({
                genre: {
                    id: genre.id,
                    name: genre.name
                },
                songs: recommendations
            });

        } catch (error) {
            console.log(error);

            res.status(500).json({
                message: "Could not load recommendations"
            });
        }
    };
}
