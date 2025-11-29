
import Logger from '../utils/logger.js';

class User {
    constructor(id, name, email) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.isPremium = false;
    }

    upgradeToPremium() {
        this.isPremium = true;
        Logger.info(`User ${this.name} upgraded to premium`);
    }
}

class AuthService {
    constructor() {
        this.currentUser = null;
        this.users = new Map();
    }

    login(email, password) {
        // Simulate authentication
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (email && password) {
                    const userId = 'user_' + Date.now();
                    const user = new User(userId, email.split('@')[0], email);
                    this.users.set(userId, user);
                    this.currentUser = user;
                    
                    Logger.info(`User logged in: ID ${userId}`);
                    resolve(user);
                } else {
                    reject(new Error('Invalid credentials'));
                }
            }, 100);
        });
    }

    logout() {
        if (this.currentUser) {
            Logger.info(`User logged out: ${this.currentUser.name}`);
            this.currentUser = null;
        }
    }

    getCurrentUser() {
        return this.currentUser;
    }

    isAuthenticated() {
        return this.currentUser !== null;
    }
}

const authService = new AuthService();

export { User, AuthService, authService };