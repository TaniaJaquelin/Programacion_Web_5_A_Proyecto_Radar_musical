export interface CatalogTrack {
  id: number;
  artistId: number;
  title: string;
  artistName: string;
  genre: string;
  audioUrl?: string;
  coverUrl?: string;
}

export interface Song {
  id: number;
  user_id: number;
  title: string;
  music_genre: number;
  audio_Url: string;
  cover_Url?: string;
  date: string;
  active: boolean;
  artistName?: string;
  genreName?: string;
}