import { Request, Response } from "express";
import { UniqueConstraintError } from "sequelize";
import { User } from "../models/User";
import type { IUser } from "../models/User";

const toProfileResponse = (user: IUser) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    bio: user.bio ?? "",
    avatarUrl: user.profile_Picture ?? ""
});

export class ProfileController {

    //get current user profile
    getMyProfile = async (req: Request, res: Response): Promise<void> => {
        try {
            if (!req.user) {
                res.status(401).json({
                    message: "Authentication required"
                });
                return;
            }

            const user = await User.findByPk(req.user.id);

            if (!user || !user.active) {
                res.status(404).json({
                    message: "Active account not found"
                });
                return;
            }

            res.status(200).json(toProfileResponse(user));

        } catch (error) {
            console.error("Error loading profile:", error);

            res.status(500).json({
                message: "Could not load profile"
            });
        }
    };

    //update current user profile
    updateMyProfile = async (req: Request, res: Response): Promise<void> => {
        try {
            if (!req.user) {
                res.status(401).json({
                    message: "Authentication required"
                });
                return;
            }

            const user = await User.findByPk(req.user.id);

            if (!user || !user.active) {
                res.status(404).json({
                    message: "Active account not found"
                });
                return;
            }

            const { name, email, bio } = req.body ?? {};

            if (
                typeof name !== "string" ||
                typeof email !== "string" ||
                (bio !== undefined && typeof bio !== "string")
            ) {
                res.status(400).json({
                    message: "Invalid profile information"
                });
                return;
            }

            const newName = name.trim();
            const newEmail = email.trim();
            const newBio = bio === undefined
                ? (user.bio ?? "")
                : bio.trim();

            if (!newName || newName.length > 255) {
                res.status(400).json({
                    message: "Name is required (maximum 255 characters)"
                });
                return;
            }

            if (
                newEmail.length > 254 ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)
            ) {
                res.status(400).json({
                    message: "Enter a valid email address"
                });
                return;
            }

            if (newBio.length > 255) {
                res.status(400).json({
                    message: "Biography must be 255 characters or less"
                });
                return;
            }

            const existingEmail = await User.findOne({
                where: { email: newEmail }
            });

            if (existingEmail && existingEmail.id !== user.id) {
                res.status(409).json({
                    message: "Email is already registered"
                });
                return;
            }

            //only editable fields are updated
            await user.update({
                name: newName,
                email: newEmail,
                bio: newBio
            });

            res.status(200).json({
                message: "Profile updated successfully",
                profile: toProfileResponse(user)
            });

        } catch (error) {
            if (error instanceof UniqueConstraintError) {
                res.status(409).json({
                    message: "Email is already registered"
                });
                return;
            }

            console.error("Error updating profile:", error);

            res.status(500).json({
                message: "Could not update profile"
            });
        }
    };
}