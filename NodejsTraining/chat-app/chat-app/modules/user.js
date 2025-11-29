// modules/user.js
class User {
    constructor(name, email) {
        if (!name || !email) {
            throw new Error("Name and email are required");
        }
        
        this.name = name;
        this.email = email;
        this.id = 'user_' + Math.random().toString(36).substr(2, 9);
        this.joinedAt = new Date().toISOString();
    }

    // Validate user data
    static validateUser(name, email) {
        if (typeof name !== 'string' || name.trim().length === 0) {
            throw new Error("Invalid user name");
        }
        if (typeof email !== 'string' || !email.includes('@')) {
            throw new Error("Invalid email address");
        }
        return true;
    }
}

// Global array to store all users
const users = [];

// User management functions
const registerUser = (name, email) => {
    try {
        User.validateUser(name, email);
        
        // Check if user already exists
        const existingUser = users.find(user => user.email === email);
        if (existingUser) {
            throw new Error("User with this email already exists");
        }
        
        const newUser = new User(name, email);
        users.push(newUser);
        
        console.log(`User registered: ${name} (${email})`);
        return newUser;
    } catch (error) {
        throw new Error(`User registration failed: ${error.message}`);
    }
};

const getUserById = (userId) => {
    return users.find(user => user.id === userId);
};

const getUserByEmail = (email) => {
    return users.find(user => user.email === email);
};

const getAllUsers = () => {
    return [...users]; // Return copy to prevent direct manipulation
};

module.exports = {
    User,
    users,
    registerUser,
    getUserById,
    getUserByEmail,
    getAllUsers
};