import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response } from 'express';
import { ArtistsController } from '../src/controllers/artists.controller';
import { User } from '../src/models';

vi.mock('../src/models', () => ({
  User: {
    findAll: vi.fn(),
    findOne: vi.fn(),
  },
  Song: {},
  MusicGenre: {},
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
});