// modules/index.js
// Re-export all modules
const { 
    Product,
    inventory,
    addProduct,
    updateProductQuantity,
    updateProductPrice,
    getProductById,
    getProductByName,
    getAllProducts,
    deleteProduct,
    clearInventory,
    setInventory
} = require('./product');

const {
    INVENTORY_FILE,
    saveInventoryToFile,
    loadInventoryFromFile,
    getFileStats,
    ensureDataDirectory
} = require('./fileStorage');

const {
    calculateTotalInventoryValue,
    getInventorySummary,
    getProductValueReport
} = require('./billing');

module.exports = {
    // Product exports
    Product,
    inventory,
    addProduct,
    updateProductQuantity,
    updateProductPrice,
    getProductById,
    getProductByName,
    getAllProducts,
    deleteProduct,
    clearInventory,
    setInventory,
    
    // File storage exports
    INVENTORY_FILE,
    saveInventoryToFile,
    loadInventoryFromFile,
    getFileStats,
    ensureDataDirectory,
    
    // Billing exports
    calculateTotalInventoryValue,
    getInventorySummary,
    getProductValueReport
};