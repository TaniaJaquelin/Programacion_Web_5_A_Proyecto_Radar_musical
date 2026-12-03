import { Router } from 'express';
import '../models';
import { AuthRoutes } from './auth.routes';
import { ArtistsRoutes } from './artists.routes';

export class AppRoutes {
  static get router(): Router {
    const router = Router();

    router.use('/auth', AuthRoutes.router);
    router.use('/artists', ArtistsRoutes.router);

    return router;
  }
}