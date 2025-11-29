// bookstore/payment.js
const Logger = require('../utils/logger');

class PaymentService {
    constructor() {
        this.transactionCounter = 1000;
    }

    // Process payment asynchronously
    processPayment(userId, amount, paymentMethod = 'credit_card') {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                Logger.debug(`Processing payment for user ${userId}, amount: $${amount}`);
                
                // Simulate random payment failures (10% failure rate)
                if (Math.random() < 0.1) {
                    Logger.error(`Payment failed: Transaction declined for user ${userId}`);
                    reject(new Error('Payment declined by bank'));
                    return;
                }
                
                this.transactionCounter++;
                const transactionId = `TX${this.transactionCounter}`;
                
                Logger.success(`Payment successful: Transaction ID ${transactionId}`);
                resolve({
                    transactionId: transactionId,
                    amount: amount,
                    timestamp: new Date().toISOString(),
                    paymentMethod: paymentMethod
                });
            }, 1000);
        });
    }

    // Refund payment in case of order failure
    refundPayment(transactionId) {
        return new Promise((resolve) => {
            setTimeout(() => {
                Logger.info(`Payment refund processed for transaction: ${transactionId}`);
                resolve(true);
            }, 500);
        });
    }
}

module.exports = PaymentService;