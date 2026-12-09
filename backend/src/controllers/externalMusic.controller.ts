import { Request, Response } from 'express';
import { ExternalMusicService } from '../services/externalMusic.service';

export class ExternalMusicController {
  private readonly externalMusicService: ExternalMusicService;

  constructor(externalMusicService = new ExternalMusicService()) {
    this.externalMusicService = externalMusicService;
  }

  searchTracks = async (req: Request, res: Response): Promise<void> => {
    try {
      const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';

      if (!query) {
        res.status(400).json({ message: 'Query parameter "q" is required' });
        return;
      }

      const rawLimit = Number(req.query.limit);
      const limit = !Number.isNaN(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 50) : 10;

      const tracks = await this.externalMusicService.searchTracks(query, limit);
      res.status(200).json(tracks);
    } catch (error: any) {
      if (error?.message === 'MISSING_EXTERNAL_CREDENTIALS') {
        res.status(503).json({ message: 'Spotify API credentials are not configured' });
        return;
      }

      console.error('Error searching Spotify tracks:', error);
      res.status(502).json({ message: 'Failed to retrieve tracks from Spotify API' });
    }
  };

  searchArtists = async (req: Request, res: Response): Promise<void> => {
    try {
      const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';

      if (!query) {
        res.status(400).json({ message: 'Query parameter "q" is required' });
        return;
      }

      const rawLimit = Number(req.query.limit);
      const limit = !Number.isNaN(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 50) : 10;

      const artists = await this.externalMusicService.searchArtists(query, limit);
      res.status(200).json(artists);
    } catch (error: any) {
      if (error?.message === 'MISSING_EXTERNAL_CREDENTIALS') {
        res.status(503).json({ message: 'Spotify API credentials are not configured' });
        return;
      }

      console.error('Error searching Spotify artists:', error);
      res.status(502).json({ message: 'Failed to retrieve artists from Spotify API' });
    }
  };
}