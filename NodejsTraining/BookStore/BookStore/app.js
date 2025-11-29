// app.js
const AuthService = require('./auth/auth');
const InventoryService = require('./bookstore/inventory');
const PaymentService = require('./bookstore/payment');
const CartService = require('./bookstore/cart');
const RecommendationService = require('./recommendations/recommend');
const Logger = require('./utils/logger');

class BookstoreOrderProcessor {
    constructor() {
        this.authService = new AuthService();
        this.inventoryService = new InventoryService();
        this.paymentService = new PaymentService();
        this.cartService = new CartService();
        this.recommendationService = new RecommendationService();
    }

    // Main order processing function using async/await
    async processOrder(userEmail, password, bookIds) {
        try {
            Logger.info('Starting order processing...');
            Logger.info(`Order details - User: ${userEmail}, Books: ${bookIds.join(', ')}`);
            
            // Step 1: Validate user login
            const user = await this.authService.validateLogin(userEmail, password);
            
            // Initialize user cart for demo
            this.cartService.initializeUserCart(user.id, bookIds);
            
            // Step 2: Fetch book details
            const books = await this.inventoryService.getBookDetails(bookIds);
            
            // Step 3: Check stock availability
            await this.inventoryService.checkStockAvailability(bookIds);
            
            // Step 4: Process payment
            const totalAmount = this.cartService.calculateTotal(books);
            const paymentResult = await this.paymentService.processPayment(user.id, totalAmount);
            
            // Step 5: Update inventory
            await this.inventoryService.updateStock(bookIds);
            
            // Step 6: Generate invoice
            const invoice = await this.generateInvoice(user, books, paymentResult);
            
            // Step 7: Send confirmation email
            await this.sendConfirmationEmail(user, invoice);
            
            // Step 8: Clear cart
            await this.cartService.clearUserCart(user.id);
            
            // Step 9: Get recommendations
            await this.recommendationService.getRecommendations(bookIds);
            
            Logger.success('Order processing completed successfully!');
            return {
                success: true,
                orderId: invoice.invoiceNumber,
                transactionId: paymentResult.transactionId,
                total: totalAmount,
                books: books.map(book => book.title)
            };
            
        } catch (error) {
            Logger.error(`Order processing failed: ${error.message}`);
            
            // Handle specific error scenarios
            if (error.message.includes('Out of stock') || error.message.includes('Books not found')) {
                Logger.warning('Order stopped due to inventory issues');
            } else if (error.message.includes('Payment declined')) {
                Logger.warning('Order stopped due to payment failure');
            } else if (error.message.includes('Invalid email or password')) {
                Logger.warning('Order stopped due to authentication failure');
            }
            
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Generate invoice asynchronously
    async generateInvoice(user, books, paymentResult) {
        return new Promise((resolve) => {
            setTimeout(() => {
                const invoiceNumber = `INV${Date.now()}`;
                const invoice = {
                    invoiceNumber: invoiceNumber,
                    user: user,
                    books: books,
                    total: this.cartService.calculateTotal(books),
                    transactionId: paymentResult.transactionId,
                    issueDate: new Date().toISOString()
                };
                
                Logger.success(`Invoice generated: Invoice #${invoiceNumber}`);
                resolve(invoice);
            }, 300);
        });
    }

    // Send confirmation email asynchronously
    async sendConfirmationEmail(user, invoice) {
        return new Promise((resolve) => {
            setTimeout(() => {
                Logger.success(`Confirmation email sent to: ${user.email}`);
                Logger.debug(`Email content: Order #${invoice.invoiceNumber} with ${invoice.books.length} books, Total: $${invoice.total}`);
                resolve(true);
            }, 400);
        });
    }

    // Process multiple orders sequentially
    async processMultipleOrders(orders) {
        const results = [];
        
        for (const order of orders) {
            Logger.info(`\n--- Processing order for ${order.userEmail} ---`);
            const result = await this.processOrder(
                order.userEmail,
                order.password,
                order.bookIds
            );
            results.push(result);
            
            // Add delay between orders
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        return results;
    }
}

// Demo function to test the order processing
async function demonstrateOrderProcessing() {
    const processor = new BookstoreOrderProcessor();
    
    console.log('=== ONLINE BOOKSTORE ORDER PROCESSING DEMO ===\n');
    
    // Test case 1: Successful order
    console.log('TEST CASE 1: Successful Order Processing');
    console.log('==========================================');
    const result1 = await processor.processOrder(
        'user1@example.com',
        'password123',
        ['JS101', 'ND102']
    );
    console.log('Result:', JSON.stringify(result1, null, 2));
    
    // Wait a bit before next test
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test case 2: Out of stock scenario
    console.log('\nTEST CASE 2: Out of Stock Scenario');
    console.log('==================================');
    const result2 = await processor.processOrder(
        'user2@example.com',
        'password456',
        ['JS101', 'PY103'] // PY103 is out of stock
    );
    console.log('Result:', JSON.stringify(result2, null, 2));
    
    // Wait a bit before next test
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test case 3: Payment failure scenario
    console.log('\nTEST CASE 3: Payment Failure Scenario');
    console.log('=====================================');
    
    // We'll run this multiple times to eventually hit the 10% failure rate
    let paymentFailed = false;
    let attempts = 0;
    
    while (!paymentFailed && attempts < 10) {
        attempts++;
        const result3 = await processor.processOrder(
            'alice@example.com',
            'password789',
            ['RE104', 'TS106']
        );
        
        if (!result3.success && result3.error.includes('Payment declined')) {
            paymentFailed = true;
            console.log('Result:', JSON.stringify(result3, null, 2));
            console.log(`(Took ${attempts} attempts to simulate payment failure)`);
        }
    }
    
    // Test case 4: Multiple orders sequentially
    console.log('\nTEST CASE 4: Processing Multiple Orders');
    console.log('======================================');
    
    const orders = [
        {
            userEmail: 'user1@example.com',
            password: 'password123',
            bookIds: ['DB105']
        },
        {
            userEmail: 'alice@example.com',
            password: 'password789',
            bookIds: ['TS106']
        }
    ];
    
    const batchResults = await processor.processMultipleOrders(orders);
    console.log('\nBatch Processing Results:');
    batchResults.forEach((result, index) => {
        console.log(`Order ${index + 1}: ${result.success ? 'SUCCESS' : 'FAILED'} - ${result.success ? result.orderId : result.error}`);
    });
    
    console.log('\n=== DEMO COMPLETED ===');
}

// Run the demonstration
demonstrateOrderProcessing().catch(error => {
    Logger.error(`Demo failed: ${error.message}`);
    process.exit(1);
});