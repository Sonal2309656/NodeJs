// recommendations/recommend.js
const Logger = require('../utils/logger');

class RecommendationService {
    constructor() {
        this.recommendations = new Map([
            ['JS101', ['TS106', 'ND102']], // JavaScript Basics -> TypeScript, Node.js
            ['ND102', ['JS101', 'DB105']], // Node.js -> JavaScript, Database
            ['PY103', ['DB105', 'JS101']], // Python -> Database, JavaScript
            ['RE104', ['JS101', 'TS106']], // React -> JavaScript, TypeScript
            ['DB105', ['ND102', 'PY103']], // Database -> Node.js, Python
            ['TS106', ['JS101', 'RE104']]  // TypeScript -> JavaScript, React
        ]);
    }

    // Get recommendations based on purchased books
    getRecommendations(bookIds) {
        return new Promise((resolve) => {
            setTimeout(() => {
                Logger.debug(`Generating recommendations for: ${bookIds.join(', ')}`);
                
                const allRecommendations = new Set();
                
                bookIds.forEach(bookId => {
                    const recs = this.recommendations.get(bookId) || [];
                    recs.forEach(rec => allRecommendations.add(rec));
                });
                
                const recommendations = Array.from(allRecommendations).slice(0, 3);
                Logger.info(`Recommended books: ${recommendations.join(', ')}`);
                
                resolve(recommendations);
            }, 700);
        });
    }
}

module.exports = RecommendationService;