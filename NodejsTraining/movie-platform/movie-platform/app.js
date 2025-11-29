
import Logger from './utils/logger.js';
import { authService } from './auth/auth.js';
import { movieCatalog } from './catalog/movies.js';
import { watchlist } from './watchlist/watchlist.js';

class MoviePlatform {
    constructor() {
        this.currentUser = null;
        this.recommendationEngine = null;
        this.paymentService = null;
        this.initialized = false;
    }

    async initialize() {
        try {
            Logger.info('Initializing Movie Streaming Platform');
            
            await this.loadEssentialModules();

            await this.simulateUserLogin();

            await this.loadUserWatchlist();
            
            this.initialized = true;
            Logger.info('App initialized successfully');
            
        } catch (error) {
            Logger.error(`Initialization failed: ${error.message}`);
        }
    }

    async loadEssentialModules() {
        Logger.debug('Loading essential modules: Auth, Catalog, Watchlist');

        await new Promise(resolve => setTimeout(resolve, 500));
        
        Logger.debug('Essential modules loaded successfully');
    }

    async simulateUserLogin() {
        Logger.debug('Simulating user login...');
        
        this.currentUser = await authService.login('john@example.com', 'password123');
        
        const catalog = movieCatalog.getAllMovies();
        const movieTitles = catalog.map(movie => movie.title);
        Logger.info(`Movie catalog loaded: [${movieTitles.slice(0, 3).join(', ')}...]`);
    }

    async loadUserWatchlist() {
        if (!this.currentUser) return;

        watchlist.addToWatchlist(this.currentUser.id, 'm1'); 
        watchlist.addToWatchlist(this.currentUser.id, 'm3'); 
        
        const watchlistMovies = watchlist.getWatchlistMovies(this.currentUser.id, movieCatalog);
        const watchlistTitles = watchlistMovies.map(movie => movie.title);
        Logger.info(`Watchlist loaded: [${watchlistTitles.join(', ')}]`);
    }


    async loadRecommendationEngine() {
        if (this.recommendationEngine) {
            return this.recommendationEngine;
        }

        try {
            Logger.info('User clicked Recommended - loading recommendation engine dynamically');
            
            const { RecommendationEngine } = await import('./recommendations/recommend.js');
            
            this.recommendationEngine = new RecommendationEngine();
            await this.recommendationEngine.initialize();
            
            Logger.debug('Recommendation engine loaded dynamically');
            return this.recommendationEngine;
            
        } catch (error) {
            Logger.error(`Failed to load recommendation engine: ${error.message}`);
            throw error;
        }
    }

    async loadPaymentService() {
        if (this.paymentService) {
            return this.paymentService;
        }

        try {
            Logger.info('Loading payment module for subscription checkout');

            const { PaymentService } = await import('./payment/payment.js');
            
            this.paymentService = new PaymentService();
            await this.paymentService.initialize();
            
            Logger.debug('Payment service loaded dynamically');
            return this.paymentService;
            
        } catch (error) {
            Logger.error(`Failed to load payment service: ${error.message}`);
            throw error;
        }
    }

    async getRecommendedMovies() {
        try {
            const engine = await this.loadRecommendationEngine();
            const recommendations = engine.getRecommendations(
                this.currentUser.id,
                watchlist,
                movieCatalog,
                3
            );
            
            const recommendedTitles = recommendations.map(movie => movie.title);
            Logger.info(`Recommended movies: [${recommendedTitles.join(', ')}]`);
            
            return recommendations;
        } catch (error) {
            Logger.error(`Failed to get recommendations: ${error.message}`);
            return [];
        }
    }

    async addToWatchlist(movieId) {
        if (!this.currentUser) {
            throw new Error('User not authenticated');
        }
        
        const movie = movieCatalog.getMovieById(movieId);
        if (!movie) {
            throw new Error('Movie not found');
        }
        
        watchlist.addToWatchlist(this.currentUser.id, movieId);
        Logger.info(`User added "${movie.title}" to watchlist`);
        
        return movie;
    }

    async upgradeToPremium() {
        try {
            const payment = await this.loadPaymentService();
            const result = await payment.upgradeToPremium(this.currentUser.id);
            
            if (result.success) {
                this.currentUser.upgradeToPremium();
                return result;
            }
            
            throw new Error('Upgrade failed');
        } catch (error) {
            Logger.error(`Premium upgrade failed: ${error.message}`);
            throw error;
        }
    }

    searchMovies(query) {
        const results = movieCatalog.searchMovies(query);
        Logger.info(`Search for "${query}" returned ${results.length} results`);
        return results;
    }

    getPlatformStatus() {
        return {
            initialized: this.initialized,
            user: this.currentUser ? {
                id: this.currentUser.id,
                name: this.currentUser.name,
                isPremium: this.currentUser.isPremium
            } : null,
            recommendationEngine: this.recommendationEngine ? 
                this.recommendationEngine.getEngineInfo() : 'Not loaded',
            paymentService: this.paymentService ? 
                this.paymentService.getServiceInfo() : 'Not loaded',
            totalMovies: movieCatalog.getAllMovies().length
        };
    }
}

// Demo function to simulate user interactions
async function demonstratePlatform() {
    const platform = new MoviePlatform();
    
    try {
        await platform.initialize();
        
        console.log('\n--- Platform Status After Initialization ---');
        console.log(platform.getPlatformStatus());

        console.log('\n--- User searches for movies ---');
        const searchResults = platform.searchMovies('matrix');
        console.log('Search results:', searchResults.map(m => m.title));

        console.log('\n--- User adds movie to watchlist ---');
        await platform.addToWatchlist('m2'); 

        console.log('\n--- User requests recommendations ---');
        const recommendations = await platform.getRecommendedMovies();
        console.log('Recommendations:', recommendations.map(m => m.title));

        console.log('\n--- User adds recommended movie to watchlist ---');
        if (recommendations.length > 0) {
            await platform.addToWatchlist(recommendations[0].id);
        }
        
        console.log('\n--- User upgrades to premium ---');
        try {
            const upgradeResult = await platform.upgradeToPremium();
            console.log('Upgrade result:', upgradeResult);
        } catch (error) {
            console.log('Upgrade failed (simulated):', error.message);
        }

        console.log('\n--- Final Platform Status ---');
        console.log(platform.getPlatformStatus());
        
    } catch (error) {
        Logger.error(`Demo failed: ${error.message}`);
    }
}

demonstratePlatform().catch(console.error);