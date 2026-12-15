import { Request, Response } from 'express';
import { User, Song, MusicGenre } from '../models';
import { toResponseArtistDto } from '../dtos/artists/ResponseArtistDto';

//funtion to normalized (space and hyphens) and compare "hiphop" with "Hip-Hop"
const normalize = (text: string): string => text.toLowerCase().replace(/[\s-]/g, '');

// spotify uses very specific genres, our database uses general ones, so this is to relation it
const GENRE_KEYWORDS: Record<string, string[]> = {
  rock: ['punk', 'metal', 'grunge'],
  pop: ['pop'],
  indie: ['indie'],
  hiphop: ['rap', 'trap'],
  electronic: ['electro', 'house', 'techno', 'edm', 'dance', 'trance'],
  regional: ['mexican', 'banda', 'norteno', 'corrido', 'mariachi', 'ranchera', 'cumbia'],
  jazz: ['jazz', 'bebop', 'swing'],
};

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

  getSimilarArtists = async (req: Request, res: Response): Promise<void> => {
    try {
      //validating data
      const genresParam = typeof req.query.genres === 'string' ? req.query.genres : '';
      const commercialGenres = genresParam
        .split(',')
        .map((genre) => normalize(genre.trim()))
        .filter((genre) => genre.length > 0);

      //at least 1 genre was send
      if (commercialGenres.length === 0) {
        res.status(400).json({ message: 'Query parameter "genres" is required' });
        return;
      }

      //local genres that match with genre of the commercial artist
      const localGenres = await MusicGenre.findAll({ where: { active: true } });

      const matchedGenreIds = localGenres
        .filter((local) => {
          //normalized the name local genre
          const key = normalize(local.name);

          //we join the name local genre with a GENRE_KEYWORD
          const keywords = [key, ...(GENRE_KEYWORDS[key] ?? [])];

          //verify if match someone
          return commercialGenres.some((commercial) =>
            keywords.some((keyword) => commercial.includes(keyword))
          );
        })
        .map((local) => local.id);

      //if not matched anyone, we send an empty array (cuz at the end its not an error)
      if (matchedGenreIds.length === 0) {
        res.status(200).json([]);
        return;
      }

      //local artists with songs in those genres
      const artists = await User.findAll({
        where: { role: 'artist', active: true },
        attributes: { exclude: ['password', 'refreshToken'] },
        include: [
          {
            model: Song,
            as: 'songs',
            required: true,
            where: { music_genre: matchedGenreIds, active: true },
            include: [{ model: MusicGenre, as: 'genre', attributes: ['id', 'name'] }],
          },
        ],
      });

      res.status(200).json(artists.slice(0, 12).map(toResponseArtistDto));

    } catch (error) {
      console.error('Error searching similar artists:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  };
}