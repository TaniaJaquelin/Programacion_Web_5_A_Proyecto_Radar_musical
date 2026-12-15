import { AuthMiddleware } from "../middlewares/auth.middleware";
import { AvatarController } from "../controllers/avatar.controller";
import { receiveAvatar } from "../middlewares/avatar.middleware";
import { Router } from 'express';
import { ArtistsController } from '../controllers/artists.controller';

export class ArtistsRoutes {
    static get router(): Router {
        const router = Router();
        const artistsController = new ArtistsController();

        router.get('/', artistsController.getAllArtists);
        router.get('/similar', artistsController.getSimilarArtists);
        router.get('/:id', artistsController.getArtistById);
        //update artist avatar
        router.patch(
            "/me/avatar",
            AuthMiddleware.authenticate,
            AuthMiddleware.authorizeRoles("artist"),
            receiveAvatar,
            new AvatarController().updateAvatar
        );

        return router;
    }
}