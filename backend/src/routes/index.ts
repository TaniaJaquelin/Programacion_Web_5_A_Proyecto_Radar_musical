import { Router } from 'express';
import '../models';
import { AuthRoutes } from './auth.routes';
import { ArtistsRoutes } from './artists.routes';
import { ExternalMusicRoutes } from './externalMusic.routes';

export class AppRoutes {
  static get router(): Router {
    const router = Router();

    router.use('/auth', AuthRoutes.router);
    router.use('/artists', ArtistsRoutes.router);
    router.use('/external', ExternalMusicRoutes.router);

    return router;
  }
}