
const calculateTotalInventoryValue = (inventory) => {
    try {
        if (!Array.isArray(inventory)) {
            throw new Error("Inventory must be an array");
        }
        
        const totalValue = inventory.reduce((sum, product) => {
            return sum + (product.quantity * product.price);
        }, 0);
        
        return parseFloat(totalValue.toFixed(2));
    } catch (error) {
        throw new Error(`Failed to calculate inventory value: ${error.message}`);
    }
};

const getInventorySummary = (inventory) => {
    try {
        const totalValue = calculateTotalInventoryValue(inventory);
        const totalProducts = inventory.length;
        const totalItems = inventory.reduce((sum, product) => sum + product.quantity, 0);
        
        const categorySummary = inventory.reduce((acc, product) => {
            // Simple categorization by first word (you can enhance this)
            const category = product.name.split(' ')[0] || 'Other';
            if (!acc[category]) {
                acc[category] = { count: 0, value: 0 };
            }
            acc[category].count += product.quantity;
            acc[category].value += product.quantity * product.price;
            return acc;
        }, {});
        
        // Find most and least valuable products
        const valuableProducts = [...inventory]
            .sort((a, b) => b.getTotalValue() - a.getTotalValue())
            .slice(0, 5)
            .map(p => ({ name: p.name, value: p.getTotalValue() }));
        
        const lowStockProducts = inventory
            .filter(p => p.quantity < 10)
            .map(p => ({ name: p.name, quantity: p.quantity }));
        
        return {
            summary: {
                totalProducts,
                totalItems,
                totalValue,
                averageValuePerProduct: totalProducts > 0 ? parseFloat((totalValue / totalProducts).toFixed(2)) : 0
            },
            categories: categorySummary,
            topValuableProducts: valuableProducts,
            lowStockAlerts: lowStockProducts
        };
    } catch (error) {
        throw new Error(`Failed to generate inventory summary: ${error.message}`);
    }
};

const getProductValueReport = (inventory) => {
    return inventory.map(product => ({
        name: product.name,
        quantity: product.quantity,
        price: product.price,
        totalValue: product.getTotalValue(),
        valuePercentage: 0 
    })).sort((a, b) => b.totalValue - a.totalValue);
};

module.exports = {
    calculateTotalInventoryValue,
    getInventorySummary,
    getProductValueReport
};