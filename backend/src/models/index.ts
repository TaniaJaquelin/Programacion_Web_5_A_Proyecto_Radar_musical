import User from './User';
import Song from './Song';
import MusicGenre from './MusicGenre';

if (typeof User?.hasMany === 'function' && typeof Song?.belongsTo === 'function') {
  User.hasMany(Song, {
    foreignKey: 'artistId',
    as: 'songs',
  });

  Song.belongsTo(User, {
    foreignKey: 'artistId',
    as: 'artist',
  });
}

if (typeof MusicGenre?.hasMany === 'function' && typeof Song?.belongsTo === 'function') {
  MusicGenre.hasMany(Song, {
    foreignKey: 'genreId',
    as: 'songs',
  });

  Song.belongsTo(MusicGenre, {
    foreignKey: 'genreId',
    as: 'genre',
  });
}

export { User, Song, MusicGenre };