// modules/billing.js
const { PRICE_PER_KB } = require('./config');

// Calculate bill for a single user
const calculateBill = (user) => {
    try {
        const totalSizeBytes = user.getTotalStorage();
        const totalSizeKB = totalSizeBytes / 1024;
        const billAmount = totalSizeKB * PRICE_PER_KB;
        return parseFloat(billAmount.toFixed(2));
    } catch (error) {
        throw new Error(`Bill calculation failed: ${error.message}`);
    }
};

// Generate billing summary for all users
const billingSummary = (users) => {
    try {
        if (!Array.isArray(users)) {
            throw new Error("Users must be an array");
        }
        
        return users.map(user => {
            if (!user || typeof user.getTotalStorage !== 'function') {
                throw new Error("Invalid user object");
            }
            
            return {
                name: user.name,
                email: user.email,
                totalFiles: user.files ? user.files.length : 0,
                totalStorage: user.getTotalStorage(),
                bill: calculateBill(user)
            };
        });
    } catch (error) {
        throw new Error(`Billing summary failed: ${error.message}`);
    }
};

module.exports = {
    calculateBill,
    billingSummary
};