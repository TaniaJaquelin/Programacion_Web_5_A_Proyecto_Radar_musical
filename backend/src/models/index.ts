import User from './User';
import Song from './Song';
import MusicGenre from './MusicGenre';

if (typeof User?.hasMany === 'function' && typeof Song?.belongsTo === 'function') {
  User.hasMany(Song, {
    foreignKey: 'user_id',
    as: 'songs',
  });

  Song.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'artist',
  });
}

if (typeof MusicGenre?.hasMany === 'function' && typeof Song?.belongsTo === 'function') {
  MusicGenre.hasMany(Song, {
    foreignKey: 'music_genre',
    as: 'songs',
  });

  Song.belongsTo(MusicGenre, {
    foreignKey: 'music_genre',
    as: 'genre',
  });
}

export { User, Song, MusicGenre };