import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response } from 'express';
import { ArtistsController } from '../src/controllers/artists.controller';
import { User, MusicGenre } from '../src/models';

vi.mock('../src/models', () => ({
  User: {
    findAll: vi.fn(),
    findOne: vi.fn(),
  },
  Song: {},
  MusicGenre: { findAll: vi.fn() },
}));

describe('ArtistsController', () => {
  let controller: ArtistsController;
  let req: Partial<Request>;
  let res: Partial<Response>;

  beforeEach(() => {
    vi.clearAllMocks();
    controller = new ArtistsController();
    req = {};
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
  });

  it('should return 200 and a list of artists', async () => {
    const mockArtists = [
      { id: 1, name: 'Artista Uno', email: 'uno@radar.com', songs: [] },
    ];
    vi.mocked(User.findAll).mockResolvedValue(mockArtists as any);

    await controller.getAllArtists(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([
      { id: 1, name: 'Artista Uno', email: 'uno@radar.com', bio: null, avatarUrl: null, songs: [] },
    ]);
  });

  it('should return 404 when artist is not found', async () => {
    req.params = { id: '999' };
    vi.mocked(User.findOne).mockResolvedValue(null);

    await controller.getArtistById(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Artist not found' });
  });

  it('should return 400 when artist id is invalid', async () => {
    req.params = { id: 'abc' };

    await controller.getArtistById(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'Invalid artist ID' });
  });

  it('should return 400 when genres parameter is missing', async () => {
    req.query = {};
    await controller.getSimilarArtists(req as Request, res as Response);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('should return empty list when no local genre matches', async () => {
    req.query = { genres: 'k-pop' };
    vi.mocked(MusicGenre.findAll).mockResolvedValue([{ id: 1, name: 'Jazz' }] as any);
    await controller.getSimilarArtists(req as Request, res as Response);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([]);
  });

  it('should match specific Spotify genres with general local genres', async () => {
    req.query = { genres: 'french house,filter house' };
    vi.mocked(MusicGenre.findAll).mockResolvedValue([{ id: 5, name: 'Electronic' }] as any);
    vi.mocked(User.findAll).mockResolvedValue([
      { id: 1, name: 'Artista Uno', email: 'uno@radar.com', songs: [] },
    ] as any);
    await controller.getSimilarArtists(req as Request, res as Response);
    expect(User.findAll).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
  });
});