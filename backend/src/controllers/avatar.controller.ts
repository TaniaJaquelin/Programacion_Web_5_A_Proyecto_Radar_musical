import { Request, Response } from "express";
import { User } from "../models";

export class AvatarController {

    //update artist profile picture
    updateAvatar = async (req: Request, res: Response): Promise<void> => {
        try {
            if (!req.file) {
                res.status(400).json({
                    message: "Profile picture is required"
                });
                return;
            }

            const artist = await User.findByPk(req.user?.id);

            if (!artist || artist.role !== "artist" || !artist.active) {
                res.status(403).json({
                    message: "Artist account required"
                });
                return;
            }

            const avatarUrl =
                `${req.protocol}://${req.get("host")}/uploads/avatars/${req.file.filename}`;

            await artist.update({
                profile_Picture: avatarUrl
            });

            res.status(200).json({
                message: "Profile picture updated successfully",
                avatarUrl
            });

        } catch (error) {
            console.log(error);

            res.status(500).json({
                message: "Could not update profile picture"
            });
        }
    };
}
