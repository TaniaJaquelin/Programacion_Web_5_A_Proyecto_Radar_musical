import { Request, Response } from 'express';
import { User, Song, MusicGenre } from '../models';
import { toResponseArtistDto } from '../dtos/artists/ResponseArtistDto';

export class ArtistsController {
  getAllArtists = async (_req: Request, res: Response): Promise<void> => {
    try {
      const artists = await User.findAll({
        where: { role: 'artist' },
        attributes: { exclude: ['password'] },
        include: [
          {
            model: Song,
            as: 'songs',
            include: [{ model: MusicGenre, as: 'genre', attributes: ['id', 'name'] }],
          },
        ],
      });

      const formattedArtists = artists.map(toResponseArtistDto);
      res.status(200).json(formattedArtists);
    } catch (error) {
      console.error('Error retrieving artists:', error);
      res.status(500).json({ message: 'Internal server error while retrieving artists' });
    }
  };

  getArtistById = async (req: Request, res: Response): Promise<void> => {
    try {
      const artistId = Number(req.params.id);

      if (Number.isNaN(artistId)) {
        res.status(400).json({ message: 'Invalid artist ID' });
        return;
      }

      const artist = await User.findOne({
        where: { id: artistId, role: 'artist' },
        attributes: { exclude: ['password'] },
        include: [
          {
            model: Song,
            as: 'songs',
            include: [{ model: MusicGenre, as: 'genre', attributes: ['id', 'name'] }],
          },
        ],
      });

      if (!artist) {
        res.status(404).json({ message: 'Artist not found' });
        return;
      }

      res.status(200).json(toResponseArtistDto(artist));
    } catch (error) {
      console.error('Error retrieving artist by id:', error);
      res.status(500).json({ message: 'Internal server error while retrieving artist' });
    }
  };
}