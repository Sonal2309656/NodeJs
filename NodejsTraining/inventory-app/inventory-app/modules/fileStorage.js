
const fs = require('fs').promises;
const path = require('path');

const INVENTORY_FILE = path.join(__dirname, '..', 'data', 'inventory.json');

// Ensure data directory exists
const ensureDataDirectory = async () => {
    try {
        await fs.access(path.dirname(INVENTORY_FILE));
    } catch (error) {
        await fs.mkdir(path.dirname(INVENTORY_FILE), { recursive: true });
        console.log('📁 Created data directory');
    }
};

// Save inventory to file asynchronously
const saveInventoryToFile = async (inventory) => {
    try {
        await ensureDataDirectory();
        
        const inventoryData = inventory.map(product => ({
            id: product.id,
            name: product.name,
            quantity: product.quantity,
            price: product.price,
            createdAt: product.createdAt,
            updatedAt: product.updatedAt
        }));
        
        await fs.writeFile(INVENTORY_FILE, JSON.stringify(inventoryData, null, 2));
        console.log(`💾 Inventory saved to file: ${inventory.length} products`);
        return true;
    } catch (error) {
        throw new Error(`Failed to save inventory to file: ${error.message}`);
    }
};

// Load inventory from file asynchronously
const loadInventoryFromFile = async () => {
    try {
        await ensureDataDirectory();
        
        try {
            const data = await fs.readFile(INVENTORY_FILE, 'utf8');
            const inventoryData = JSON.parse(data);
            
            console.log(`📂 Inventory loaded from file: ${inventoryData.length} products`);
            return inventoryData;
        } catch (error) {
            if (error.code === 'ENOENT') {
                // File doesn't exist, return empty array
                console.log('📂 No existing inventory file found, starting with empty inventory');
                return [];
            }
            throw error;
        }
    } catch (error) {
        throw new Error(`Failed to load inventory from file: ${error.message}`);
    }
};

// Get file statistics
const getFileStats = async () => {
    try {
        const stats = await fs.stat(INVENTORY_FILE);
        return {
            size: stats.size,
            modified: stats.mtime,
            created: stats.birthtime
        };
    } catch (error) {
        return { error: 'File not available' };
    }
};

module.exports = {
    INVENTORY_FILE,
    saveInventoryToFile,
    loadInventoryFromFile,
    getFileStats,
    ensureDataDirectory
};