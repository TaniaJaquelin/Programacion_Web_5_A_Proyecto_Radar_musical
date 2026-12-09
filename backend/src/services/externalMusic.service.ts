import {
  ExternalArtistDto,
  ExternalTrackDto,
  toSpotifyArtistDto,
  toSpotifyTrackDto,
} from '../dtos/external/ExternalMusicDto';

export class ExternalMusicService {
  private spotifyToken: string | null = null;
  private spotifyTokenExpiresAt = 0;

  private async getSpotifyAccessToken(): Promise<string> {
    if (this.spotifyToken && Date.now() < this.spotifyTokenExpiresAt) {
      return this.spotifyToken;
    }

    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      throw new Error('MISSING_EXTERNAL_CREDENTIALS');
    }

    const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    });

    if (!response.ok) {
      throw new Error(`Spotify auth failed with status ${response.status}`);
    }

    const data = (await response.json()) as { access_token: string; expires_in: number };
    this.spotifyToken = data.access_token;
    this.spotifyTokenExpiresAt = Date.now() + (data.expires_in - 60) * 1000;

    return this.spotifyToken;
  }

  async searchTracks(query: string, limit = 10): Promise<ExternalTrackDto[]> {
    const token = await this.getSpotifyAccessToken();
    const url = `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=${limit}`;

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      throw new Error(`Spotify search tracks failed with status ${response.status}`);
    }

    const data = (await response.json()) as { tracks?: { items?: any[] } };
    const items = data.tracks?.items ?? [];
    return items.map(toSpotifyTrackDto);
  }

  async searchArtists(query: string, limit = 10): Promise<ExternalArtistDto[]> {
    const token = await this.getSpotifyAccessToken();
    const url = `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=artist&limit=${limit}`;

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      throw new Error(`Spotify search artists failed with status ${response.status}`);
    }

    const data = (await response.json()) as { artists?: { items?: any[] } };
    const items = data.artists?.items ?? [];
    return items.map(toSpotifyArtistDto);
  }
}