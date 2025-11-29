
const http = require('http');
const {
    addProduct,
    updateProductQuantity,
    updateProductPrice,
    getAllProducts,
    getProductById,
    deleteProduct,
    inventory,
    saveInventoryToFile,
    loadInventoryFromFile,
    calculateTotalInventoryValue,
    getInventorySummary,
    getFileStats,
    setInventory
} = require('./modules');

const PORT = 4003;

// Parse request body
const parseRequestBody = (req) => {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                if (body) {
                    resolve(JSON.parse(body));
                } else {
                    resolve({});
                }
            } catch (error) {
                reject(new Error('Invalid JSON in request body'));
            }
        });
        req.on('error', reject);
    });
};


const initializeInventory = async () => {
    try {
        console.log(' Initializing Inventory Management System...\n');
        
        const savedInventory = await loadInventoryFromFile();
        
        if (savedInventory.length === 0) {
            console.log(' Adding sample products...');
            
           
            const sampleProducts = [
                { name: 'Laptop', quantity: 15, price: 999.99 },
                { name: 'Mouse', quantity: 50, price: 25.50 },
                { name: 'Keyboard', quantity: 30, price: 75.00 },
                { name: 'Monitor', quantity: 20, price: 299.99 },
                { name: 'USB Cable', quantity: 100, price: 12.99 }
            ];
            
            for (const product of sampleProducts) {
                addProduct(product.name, product.quantity, product.price);
            }
            
            
            await saveInventoryToFile(inventory);
        } else {
            
            setInventory(savedInventory.map(prodData => {
                const product = new (require('./modules/product').Product)(prodData.name, prodData.quantity, prodData.price);
                product.id = prodData.id;
                product.createdAt = prodData.createdAt;
                product.updatedAt = prodData.updatedAt;
                return product;
            }));
            console.log(` Loaded ${inventory.length} products from storage`);
        }
        
        console.log(' Inventory initialization completed!\n');
        
    } catch (error) {
        console.error(' Failed to initialize inventory:', error.message);
    }
};


const startAutoSave = () => {
    setInterval(async () => {
        try {
            await saveInventoryToFile(inventory);
        } catch (error) {
            console.error(' Auto-save failed:', error.message);
        }
    }, 30000);
    
    console.log(' Auto-save enabled (every 30 seconds)');
};


const server = http.createServer(async (req, res) => {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
  
    res.setHeader('Content-Type', 'application/json');
    
    try {
        const url = new URL(req.url, `http://${req.headers.host}`);
        const pathname = url.pathname;
        
        console.log(` ${req.method} ${pathname}`);
        
      
        if (pathname === '/addProduct' && req.method === 'POST') {
            const body = await parseRequestBody(req);
            
            const { name, quantity, price } = body;
            
            if (!name || quantity === undefined || price === undefined) {
                throw new Error('Missing required fields: name, quantity, price');
            }
            
            const product = addProduct(name, quantity, price);
            
           
            await saveInventoryToFile(inventory);
            
            res.writeHead(201);
            res.end(JSON.stringify({
                success: true,
                message: 'Product added successfully',
                data: product.toJSON()
            }, null, 2));
            
        } else if (pathname === '/inventory' && req.method === 'GET') {
            const products = getAllProducts().map(p => p.toJSON());
            
            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                data: {
                    products: products,
                    total: products.length
                }
            }, null, 2));
            
        } else if (pathname === '/inventoryValue' && req.method === 'GET') {
            const totalValue = calculateTotalInventoryValue(inventory);
            const summary = getInventorySummary(inventory);
            
            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                data: {
                    totalValue,
                    summary: summary.summary,
                    categories: summary.categories,
                    topValuableProducts: summary.topValuableProducts,
                    lowStockAlerts: summary.lowStockAlerts
                }
            }, null, 2));
            
        } else if (pathname === '/updateQuantity' && req.method === 'PUT') {
            const body = await parseRequestBody(req);
            
            const { productId, quantity } = body;
            
            if (!productId || quantity === undefined) {
                throw new Error('Missing required fields: productId, quantity');
            }
            
            const product = updateProductQuantity(productId, quantity);
            
            
            await saveInventoryToFile(inventory);
            
            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                message: 'Quantity updated successfully',
                data: product.toJSON()
            }, null, 2));
            
        } else if (pathname === '/updatePrice' && req.method === 'PUT') {
            const body = await parseRequestBody(req);
            
            const { productId, price } = body;
            
            if (!productId || price === undefined) {
                throw new Error('Missing required fields: productId, price');
            }
            
            const product = updateProductPrice(productId, price);
            
           
            await saveInventoryToFile(inventory);
            
            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                message: 'Price updated successfully',
                data: product.toJSON()
            }, null, 2));
            
        } else if (pathname === '/deleteProduct' && req.method === 'DELETE') {
            const body = await parseRequestBody(req);
            
            const { productId } = body;
            
            if (!productId) {
                throw new Error('Missing required field: productId');
            }
            
            const deletedProduct = deleteProduct(productId);
            
           
            await saveInventoryToFile(inventory);
            
            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                message: 'Product deleted successfully',
                data: deletedProduct.toJSON()
            }, null, 2));
            
        } else if (pathname === '/save' && req.method === 'POST') {
            await saveInventoryToFile(inventory);
            
            const fileStats = await getFileStats();
            
            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                message: 'Inventory saved to file successfully',
                fileStats: fileStats
            }, null, 2));
            
        } else {
            res.writeHead(200);
            res.end(JSON.stringify({
                message: 'Inventory Management System API',
                version: '1.0.0',
                endpoints: {
                    '/inventory': 'GET - Get all products',
                    '/inventoryValue': 'GET - Get total inventory value and summary',
                    '/addProduct': 'POST - Add a new product (requires: name, quantity, price)',
                    '/updateQuantity': 'PUT - Update product quantity (requires: productId, quantity)',
                    '/updatePrice': 'PUT - Update product price (requires: productId, price)',
                    '/deleteProduct': 'DELETE - Delete a product (requires: productId)',
                    '/save': 'POST - Manually save inventory to file'
                },
                stats: {
                    totalProducts: inventory.length,
                    totalValue: calculateTotalInventoryValue(inventory)
                }
            }, null, 2));
        }
        
    } catch (error) {
        console.error(' Server error:', error.message);
        
        res.writeHead(400);
        res.end(JSON.stringify({
            success: false,
            error: error.message
        }, null, 2));
    }
});

// Start the server
const startServer = async () => {
    try {
        await initializeInventory();
        startAutoSave();
        
        server.listen(PORT, () => {
            console.log(' Inventory Management System Started!');
            console.log(` Server running on: http://localhost:${PORT}`);
            console.log('\n Available Endpoints:');
            console.log(`   • http://localhost:${PORT}/ - API documentation`);
            console.log(`   • http://localhost:${PORT}/inventory - Get all products`);
            console.log(`   • http://localhost:${PORT}/inventoryValue - Get inventory value`);
            console.log(`   • http://localhost:${PORT}/addProduct - Add new product`);
            console.log(`   • http://localhost:${PORT}/updateQuantity - Update quantity`);
            console.log(`   • http://localhost:${PORT}/updatePrice - Update price`);
            console.log(`   • http://localhost:${PORT}/deleteProduct - Delete product`);
            
            console.log('\n Demonstrating Event Loop & Async Operations:');
            console.log('   • File operations are non-blocking');
            console.log('   • Auto-save runs in background');
            console.log('   • HTTP requests handled asynchronously');
            console.log('   • Concurrent inventory updates supported');
            
            console.log('\n Try these commands:');
            console.log('   curl -X GET "http://localhost:4003/inventory"');
            console.log('   curl -X GET "http://localhost:4003/inventoryValue"');
            console.log('   curl -X POST http://localhost:4003/addProduct -H "Content-Type: application/json" -d \'{"name":"Tablet","quantity":25,"price":399.99}\'');
        });
        
    } catch (error) {
        console.error(' Failed to start server:', error);
        process.exit(1);
    }
};


process.on('SIGINT', async () => {
    console.log('\n Shutting down inventory server...');
    
    
    try {
        await saveInventoryToFile(inventory);
        console.log(' Final inventory save completed');
    } catch (error) {
        console.error(' Final save failed:', error.message);
    }
    
    server.close(() => {
        console.log(' Server closed gracefully');
        process.exit(0);
    });
});

// Start the application
startServer();