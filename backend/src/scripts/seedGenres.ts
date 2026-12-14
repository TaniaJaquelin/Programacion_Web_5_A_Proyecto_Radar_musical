
import sequelizeConnection from "../conf/sequelize.connection";
import { MusicGenre } from "../models/MusicGenre";

//music genres
const genres = [
    "Rock",
    "Pop",
    "Indie",
    "Hip-Hop",
    "Electronic",
    "Regional",
    "Jazz"
];

//save music genres
const saveGenres = async () => {
    const sequelize = sequelizeConnection.getSequelize();

    try {
        await sequelize.authenticate();

        for (const name of genres) {
            const [genre, created] = await MusicGenre.findOrCreate({
                where: { name },
                defaults: {
                    name,
                    description: "",
                    active: true
                }
            });

            console.log(
                `${genre.name}: ${created ? "Created" : "Already exists"}`
            );
        }
    } finally {
        await sequelize.close();
    }
};

saveGenres().catch((error) => {
    console.log(error);
    process.exitCode = 1;
});
