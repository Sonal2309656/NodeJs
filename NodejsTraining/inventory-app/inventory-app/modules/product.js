
class Product {
    constructor(name, quantity, price) {
        if (!name || typeof name !== 'string' || name.trim().length === 0) {
            throw new Error("Product name is required and must be a non-empty string");
        }
        
        quantity = Number(quantity);
        if (isNaN(quantity) || quantity < 0) {
            throw new Error("Quantity must be a valid non-negative number");
        }
        
        price = Number(price);
        if (isNaN(price) || price < 0) {
            throw new Error("Price must be a valid non-negative number");
        }
        
        this.id = 'prod_' + Math.random().toString(36).substr(2, 9);
        this.name = name.trim();
        this.quantity = quantity;
        this.price = price;
        this.createdAt = new Date().toISOString();
        this.updatedAt = new Date().toISOString();
    }

    updateQuantity(newQuantity) {
        newQuantity = Number(newQuantity);
        if (isNaN(newQuantity) || newQuantity < 0) {
            throw new Error("Quantity must be a valid non-negative number");
        }
        
        this.quantity = newQuantity;
        this.updatedAt = new Date().toISOString();
        return this;
    }

    updatePrice(newPrice) {
        newPrice = Number(newPrice);
        if (isNaN(newPrice) || newPrice < 0) {
            throw new Error("Price must be a valid non-negative number");
        }
        
        this.price = newPrice;
        this.updatedAt = new Date().toISOString();
        return this;
    }

    getTotalValue() {
        return this.quantity * this.price;
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            quantity: this.quantity,
            price: this.price,
            totalValue: this.getTotalValue(),
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }
}

// Global inventory array
let inventory = [];

// Inventory management functions
const addProduct = (name, quantity, price) => {
    try {
        // Check if product already exists
        const existingProduct = inventory.find(product => 
            product.name.toLowerCase() === name.toLowerCase().trim()
        );
        
        if (existingProduct) {
            throw new Error(`Product "${name}" already exists in inventory`);
        }
        
        const newProduct = new Product(name, quantity, price);
        inventory.push(newProduct);
        
        console.log(`✅ Product added: ${name} (Qty: ${quantity}, Price: $${price})`);
        return newProduct;
    } catch (error) {
        throw new Error(`Failed to add product: ${error.message}`);
    }
};

const updateProductQuantity = (productId, newQuantity) => {
    try {
        const product = inventory.find(p => p.id === productId);
        if (!product) {
            throw new Error(`Product with ID ${productId} not found`);
        }
        
        product.updateQuantity(newQuantity);
        console.log(`📦 Updated quantity for ${product.name}: ${newQuantity}`);
        return product;
    } catch (error) {
        throw new Error(`Failed to update quantity: ${error.message}`);
    }
};

const updateProductPrice = (productId, newPrice) => {
    try {
        const product = inventory.find(p => p.id === productId);
        if (!product) {
            throw new Error(`Product with ID ${productId} not found`);
        }
        
        product.updatePrice(newPrice);
        console.log(`💰 Updated price for ${product.name}: $${newPrice}`);
        return product;
    } catch (error) {
        throw new Error(`Failed to update price: ${error.message}`);
    }
};

const getProductById = (productId) => {
    return inventory.find(p => p.id === productId);
};

const getProductByName = (productName) => {
    return inventory.find(p => p.name.toLowerCase() === productName.toLowerCase().trim());
};

const getAllProducts = () => {
    return [...inventory]; 
};

const deleteProduct = (productId) => {
    try {
        const index = inventory.findIndex(p => p.id === productId);
        if (index === -1) {
            throw new Error(`Product with ID ${productId} not found`);
        }
        
        const deletedProduct = inventory.splice(index, 1)[0];
        console.log(`🗑️  Product deleted: ${deletedProduct.name}`);
        return deletedProduct;
    } catch (error) {
        throw new Error(`Failed to delete product: ${error.message}`);
    }
};

const clearInventory = () => {
    inventory = [];
    console.log('🧹 Inventory cleared');
};


const setInventory = (newInventory) => {
    inventory = newInventory;
};

module.exports = {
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
};