
import { Router } from "express";
import { SongsController } from "../controllers/songs.controller";
import { AuthMiddleware } from "../middlewares/auth.middleware";
import { receiveSongFiles } from "../middlewares/upload.middleware";

export class SongsRoutes {
    static get router(): Router {
        const router = Router();
        const controller = new SongsController();

        //get music genres
        router.get("/genres", controller.getGenres);

        //upload new song
        router.post(
            "/",
            AuthMiddleware.authenticate,
            AuthMiddleware.authorizeRoles("artist"),
            receiveSongFiles,
            controller.createSong
        );

        return router;
    }
}
