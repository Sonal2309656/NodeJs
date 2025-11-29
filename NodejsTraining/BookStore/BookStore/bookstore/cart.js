// bookstore/cart.js
const Logger = require('../utils/logger');

class CartService {
    constructor() {
        this.userCarts = new Map();
    }

    // Get user's cart
    getUserCart(userId) {
        return new Promise((resolve) => {
            setTimeout(() => {
                const cart = this.userCarts.get(userId) || [];
                Logger.debug(`Retrieved cart for user ${userId}: ${cart.length} items`);
                resolve(cart);
            }, 200);
        });
    }

    // Add items to user's cart (for demo purposes)
    initializeUserCart(userId, bookIds) {
        this.userCarts.set(userId, bookIds);
        Logger.debug(`Initialized cart for user ${userId}: ${bookIds.join(', ')}`);
    }

    // Calculate total price
    calculateTotal(books) {
        return books.reduce((total, book) => total + book.price, 0);
    }

    // Clear user's cart after successful purchase
    clearUserCart(userId) {
        return new Promise((resolve) => {
            setTimeout(() => {
                this.userCarts.delete(userId);
                Logger.debug(`Cart cleared for user ${userId}`);
                resolve(true);
            }, 100);
        });
    }
}

module.exports = CartService;