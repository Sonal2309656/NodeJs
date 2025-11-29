
import Logger from '../utils/logger.js';

class RecommendationEngine {
    constructor() {
        this.name = 'Advanced Recommendation Engine';
        this.version = '2.1.0';
        this.initialized = false;
    }

    async initialize() {
        Logger.debug('Initializing recommendation engine...');
        
        return new Promise((resolve) => {
            setTimeout(() => {
                this.initialized = true;
                Logger.debug('Recommendation engine initialized successfully');
                resolve(true);
            }, 2000);
        });
    }

    getRecommendations(userId, watchlist, movieCatalog, limit = 5) {
        if (!this.initialized) {
            throw new Error('Recommendation engine not initialized');
        }

        Logger.debug(`Generating recommendations for user ${userId}`);
 
        const userWatchlist = watchlist.getWatchlistMovies(userId, movieCatalog);
        const allMovies = movieCatalog.getAllMovies();
        
        if (userWatchlist.length === 0) {
            return allMovies
                .sort((a, b) => b.rating - a.rating)
                .slice(0, limit);
        }

        const genreCount = {};
        userWatchlist.forEach(movie => {
            genreCount[movie.genre] = (genreCount[movie.genre] || 0) + 1;
        });

        const preferredGenre = Object.keys(genreCount).reduce((a, b) => 
            genreCount[a] > genreCount[b] ? a : b
        );

        const recommendations = allMovies
            .filter(movie => 
                movie.genre === preferredGenre && 
                !userWatchlist.some(wm => wm.id === movie.id)
            )
            .sort((a, b) => b.rating - a.rating)
            .slice(0, limit);

        return recommendations.length > 0 ? recommendations : 
            allMovies
                .filter(movie => !userWatchlist.some(wm => wm.id === movie.id))
                .sort((a, b) => b.rating - a.rating)
                .slice(0, limit);
    }

    getEngineInfo() {
        return {
            name: this.name,
            version: this.version,
            initialized: this.initialized
        };
    }
}

export { RecommendationEngine };