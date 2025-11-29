
import Logger from '../utils/logger.js';

class Movie {
    constructor(id, title, genre, year, rating) {
        this.id = id;
        this.title = title;
        this.genre = genre;
        this.year = year;
        this.rating = rating;
    }

    getDetails() {
        return `${this.title} (${this.year}) - ${this.genre} - Rating: ${this.rating}/10`;
    }
}

class MovieCatalog {
    constructor() {
        this.movies = new Map();
        this.initializeCatalog();
    }

    initializeCatalog() {
        const movieData = [
            { id: 'm1', title: 'Inception', genre: 'Sci-Fi', year: 2010, rating: 8.8 },
            { id: 'm2', title: 'The Matrix', genre: 'Sci-Fi', year: 1999, rating: 8.7 },
            { id: 'm3', title: 'Interstellar', genre: 'Sci-Fi', year: 2014, rating: 8.6 },
            { id: 'm4', title: 'The Dark Knight', genre: 'Action', year: 2008, rating: 9.0 },
            { id: 'm5', title: 'Pulp Fiction', genre: 'Crime', year: 1994, rating: 8.9 },
            { id: 'm6', title: 'Forrest Gump', genre: 'Drama', year: 1994, rating: 8.8 }
        ];

        movieData.forEach(movie => {
            this.movies.set(movie.id, new Movie(
                movie.id,
                movie.title,
                movie.genre,
                movie.year,
                movie.rating
            ));
        });
    }

    getAllMovies() {
        return Array.from(this.movies.values());
    }

    getMovieById(id) {
        return this.movies.get(id);
    }

    searchMovies(query) {
        const results = [];
        for (const movie of this.movies.values()) {
            if (movie.title.toLowerCase().includes(query.toLowerCase()) ||
                movie.genre.toLowerCase().includes(query.toLowerCase())) {
                results.push(movie);
            }
        }
        return results;
    }

    getMoviesByGenre(genre) {
        const results = [];
        for (const movie of this.movies.values()) {
            if (movie.genre.toLowerCase() === genre.toLowerCase()) {
                results.push(movie);
            }
        }
        return results;
    }
}

// Create singleton instance
const movieCatalog = new MovieCatalog();

export { Movie, MovieCatalog, movieCatalog };