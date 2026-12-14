import { Router } from 'express';
import '../models';
import { AuthRoutes } from './auth.routes';
import { ArtistsRoutes } from './artists.routes';
import { ExternalMusicRoutes } from './externalMusic.routes';
import { SongsRoutes } from "./songs.routes";
import { RecommendationsRoutes } from "./recommendations.routes";

export class AppRoutes {
  static get router(): Router {
    const router = Router();

    router.use('/auth', AuthRoutes.router);
    router.use('/artists', ArtistsRoutes.router);
    router.use('/external', ExternalMusicRoutes.router);
    router.use("/songs", SongsRoutes.router);
    router.use("/recommendations", RecommendationsRoutes.router);

    return router;
  }
}