import { Router } from 'express';
import { ExternalMusicController } from '../controllers/externalMusic.controller';

export class ExternalMusicRoutes {
  static get router(): Router {
    const router = Router();
    const externalMusicController = new ExternalMusicController();

    router.get('/tracks', externalMusicController.searchTracks);
    router.get('/artists', externalMusicController.searchArtists);

    return router;
  }
}