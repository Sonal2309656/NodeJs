// auth/auth.js
const Logger = require('../utils/logger');

class AuthService {
    constructor() {
        this.users = new Map([
            ['user1@example.com', { id: 101, name: 'John Doe', password: 'password123' }],
            ['user2@example.com', { id: 102, name: 'Jane Smith', password: 'password456' }],
            ['alice@example.com', { id: 103, name: 'Alice Johnson', password: 'password789' }]
        ]);
    }

    // Simulate async login validation
    validateLogin(email, password) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                Logger.debug(`Validating login for: ${email}`);
                
                const user = this.users.get(email);
                if (user && user.password === password) {
                    Logger.success(`User login successful: User ID ${user.id}`);
                    resolve({
                        id: user.id,
                        name: user.name,
                        email: email
                    });
                } else {
                    Logger.error('Login failed: Invalid credentials');
                    reject(new Error('Invalid email or password'));
                }
            }, 500);
        });
    }

    // Check if user exists
    userExists(userId) {
        return new Promise((resolve) => {
            setTimeout(() => {
                const user = Array.from(this.users.values()).find(u => u.id === userId);
                resolve(!!user);
            }, 100);
        });
    }
}

module.exports = AuthService;