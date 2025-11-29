// bookstore/inventory.js
const Logger = require('../utils/logger');

class InventoryService {
    constructor() {
        this.books = new Map([
            ['JS101', { id: 'JS101', title: 'JavaScript Basics', author: 'John Smith', price: 29.99, stock: 15 }],
            ['ND102', { id: 'ND102', title: 'Node.js Guide', author: 'Sarah Johnson', price: 34.99, stock: 8 }],
            ['PY103', { id: 'PY103', title: 'Python Fundamentals', author: 'Mike Chen', price: 27.99, stock: 0 }],
            ['RE104', { id: 'RE104', title: 'React Masterclass', author: 'Emily Davis', price: 39.99, stock: 12 }],
            ['DB105', { id: 'DB105', title: 'Database Design', author: 'Robert Brown', price: 31.99, stock: 5 }],
            ['TS106', { id: 'TS106', title: 'TypeScript Essentials', author: 'Lisa Wang', price: 32.99, stock: 10 }]
        ]);
    }

    // Fetch book details asynchronously
    getBookDetails(bookIds) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                Logger.debug(`Fetching details for books: ${bookIds.join(', ')}`);
                
                const books = [];
                const missingBooks = [];
                
                bookIds.forEach(bookId => {
                    const book = this.books.get(bookId);
                    if (book) {
                        books.push(book);
                    } else {
                        missingBooks.push(bookId);
                    }
                });
                
                if (missingBooks.length > 0) {
                    Logger.error(`Books not found: ${missingBooks.join(', ')}`);
                    reject(new Error(`Books not found: ${missingBooks.join(', ')}`));
                } else {
                    const bookTitles = books.map(book => book.title);
                    Logger.success(`Book details fetched: [${bookTitles.join(', ')}]`);
                    resolve(books);
                }
            }, 800);
        });
    }

    // Check stock availability asynchronously
    checkStockAvailability(bookIds) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                Logger.debug(`Checking stock for books: ${bookIds.join(', ')}`);
                
                const outOfStock = [];
                
                bookIds.forEach(bookId => {
                    const book = this.books.get(bookId);
                    if (book && book.stock <= 0) {
                        outOfStock.push(book.title);
                    }
                });
                
                if (outOfStock.length > 0) {
                    Logger.error(`Stock check failed: "${outOfStock.join('", "')}" is out of stock`);
                    reject(new Error(`Out of stock: ${outOfStock.join(', ')}`));
                } else {
                    Logger.success('Stock checked: All items available');
                    resolve(true);
                }
            }, 600);
        });
    }

    // Update stock after successful purchase
    updateStock(bookIds) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                Logger.debug(`Updating stock for books: ${bookIds.join(', ')}`);
                
                try {
                    bookIds.forEach(bookId => {
                        const book = this.books.get(bookId);
                        if (book) {
                            book.stock -= 1;
                            Logger.debug(`Stock updated for ${book.title}: ${book.stock + 1} -> ${book.stock}`);
                        }
                    });
                    
                    Logger.success('Stock updated successfully');
                    resolve(true);
                } catch (error) {
                    Logger.error('Failed to update stock');
                    reject(new Error('Stock update failed'));
                }
            }, 400);
        });
    }

    // Get book by ID
    getBook(bookId) {
        return this.books.get(bookId);
    }
}

module.exports = InventoryService;