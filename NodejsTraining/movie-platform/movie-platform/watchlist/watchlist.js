
import Logger from '../utils/logger.js';

class Watchlist {
    constructor() {
        this.watchlists = new Map();
    }

    addToWatchlist(userId, movieId) {
        if (!this.watchlists.has(userId)) {
            this.watchlists.set(userId, new Set());
        }
        
        const userWatchlist = this.watchlists.get(userId);
        userWatchlist.add(movieId);
        
        Logger.info(`User ${userId} added movie ${movieId} to watchlist`);
        return true;
    }

    removeFromWatchlist(userId, movieId) {
        if (this.watchlists.has(userId)) {
            const userWatchlist = this.watchlists.get(userId);
            userWatchlist.delete(movieId);
            
            Logger.info(`User ${userId} removed movie ${movieId} from watchlist`);
            return true;
        }
        return false;
    }

    getWatchlist(userId) {
        return this.watchlists.get(userId) || new Set();
    }

    getWatchlistMovies(userId, movieCatalog) {
        const watchlistIds = this.getWatchlist(userId);
        const movies = [];
        
        for (const movieId of watchlistIds) {
            const movie = movieCatalog.getMovieById(movieId);
            if (movie) {
                movies.push(movie);
            }
        }
        
        return movies;
    }

    isInWatchlist(userId, movieId) {
        const userWatchlist = this.watchlists.get(userId);
        return userWatchlist ? userWatchlist.has(movieId) : false;
    }

    clearWatchlist(userId) {
        if (this.watchlists.has(userId)) {
            this.watchlists.get(userId).clear();
            Logger.info(`User ${userId} cleared their watchlist`);
            return true;
        }
        return false;
    }
}

const watchlist = new Watchlist();

export { Watchlist, watchlist };