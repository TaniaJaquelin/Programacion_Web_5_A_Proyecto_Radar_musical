import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response } from 'express';
import { ExternalMusicController } from '../src/controllers/externalMusic.controller';
import { ExternalMusicService } from '../src/services/externalMusic.service';

describe('ExternalMusicController', () => {
  let controller: ExternalMusicController;
  let mockService: Partial<ExternalMusicService>;
  let req: Partial<Request>;
  let res: Partial<Response>;

  beforeEach(() => {
    vi.clearAllMocks();
    mockService = {
      searchTracks: vi.fn(),
      searchArtists: vi.fn(),
    };
    controller = new ExternalMusicController(mockService as ExternalMusicService);
    req = { query: {} };
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
  });

  it('should return 400 when query parameter "q" is missing on searchTracks', async () => {
    await controller.searchTracks(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'Query parameter "q" is required' });
  });

  it('should return 200 and Spotify tracks when valid query is provided', async () => {
    req.query = { q: 'Daft Punk', limit: '5' };
    const fakeTracks = [
      {
        id: '123',
        title: 'Get Lucky',
        artist: 'Daft Punk',
        album: 'Random Access Memories',
        coverUrl: null,
        previewUrl: null,
        externalUrl: null,
        source: 'spotify' as const,
      },
    ];
    vi.mocked(mockService.searchTracks!).mockResolvedValue(fakeTracks);

    await controller.searchTracks(req as Request, res as Response);

    expect(mockService.searchTracks).toHaveBeenCalledWith('Daft Punk', 5);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(fakeTracks);
  });

  it('should return 503 when Spotify credentials are missing', async () => {
    req.query = { q: 'Queen' };
    vi.mocked(mockService.searchArtists!).mockRejectedValue(new Error('MISSING_EXTERNAL_CREDENTIALS'));

    await controller.searchArtists(req as Request, res as Response);

    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Spotify API credentials are not configured',
    });
  });

  it('should return 200 and Spotify artists when valid query is provided', async () => {
    req.query = { q: 'Soda Stereo' };
    const fakeArtists = [
      {
        id: '456',
        name: 'Soda Stereo',
        genres: ['rock en espanol'],
        imageUrl: null,
        externalUrl: null,
        source: 'spotify' as const,
      },
    ];
    vi.mocked(mockService.searchArtists!).mockResolvedValue(fakeArtists);

    await controller.searchArtists(req as Request, res as Response);

    expect(mockService.searchArtists).toHaveBeenCalledWith('Soda Stereo', 10);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(fakeArtists);
  });
});