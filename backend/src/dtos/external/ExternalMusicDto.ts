export interface ExternalTrackDto {
  id: string;
  title: string;
  artist: string;
  album: string | null;
  coverUrl: string | null;
  previewUrl: string | null;
  externalUrl: string | null;
  source: 'spotify';
}

export interface ExternalArtistDto {
  id: string;
  name: string;
  genres: string[];
  imageUrl: string | null;
  externalUrl: string | null;
  source: 'spotify';
}

export const toSpotifyTrackDto = (track: any): ExternalTrackDto => ({
  id: String(track.id),
  title: track.name ?? 'Unknown Title',
  artist: Array.isArray(track.artists)
    ? track.artists.map((a: any) => a.name).join(', ')
    : 'Unknown Artist',
  album: track.album?.name ?? null,
  coverUrl: track.album?.images?.[0]?.url ?? null,
  previewUrl: track.preview_url ?? null,
  externalUrl: track.external_urls?.spotify ?? null,
  source: 'spotify',
});

export const toSpotifyArtistDto = (artist: any): ExternalArtistDto => ({
  id: String(artist.id),
  name: artist.name ?? 'Unknown Artist',
  genres: Array.isArray(artist.genres) ? artist.genres : [],
  imageUrl: artist.images?.[0]?.url ?? null,
  externalUrl: artist.external_urls?.spotify ?? null,
  source: 'spotify',
});