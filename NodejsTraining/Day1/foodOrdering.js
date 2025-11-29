// ---------------------
// CUSTOM ERRORS
// ---------------------
class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = "ValidationError";
    }
}

// ---------------------
// FOOD ITEM CLASS
// ---------------------
class FoodItem {
    static restaurant = "FoodGo";
    
    constructor(name, price, category = "Regular") {
        if (!name || !price) {
            throw new ValidationError("Name and Price are required");
        }
        
        price = Number(price);
        if (isNaN(price) || price <= 0) {
            throw new ValidationError("Price must be a valid positive number");
        }
        
        this.name = name;
        this.price = price;
        this.category = category;
    }
    
    getTotalPrice = () => this.price;
}

// ---------------------
// PREMIUM FOOD ITEM CLASS (INHERITANCE)
// ---------------------
class PremiumFoodItem extends FoodItem {
    constructor(name, price, category = "Premium", extraFee = 0) {
        super(name, price, category);
        this.extraFee = Number(extraFee) || 0;
    }
    
    getTotalPrice = () => this.price + this.extraFee;
}

// ---------------------
// CART CLASS
// ---------------------
class Cart {
    constructor() {
        this.items = [];
    }
    
    addItems = (...newItems) => {
        newItems.forEach(item => {
            if (!(item instanceof FoodItem)) {
                throw new ValidationError("Invalid food item");
            }
            this.items = [...this.items, item];
        });
    }
    
    calculateTotal = () => {
        return this.items.reduce((total, item) => total + item.getTotalPrice(), 0);
    }
    
    getItemNames = () => {
        return this.items.map(item => item.name);
    }
}

// -----------------------------
// CLOSURE: DISCOUNT CALCULATOR
// -----------------------------
function createDiscountCalculator(discountPercent) {
    return (price) => {
        return price - (price * discountPercent) / 100;
    };
}

// -----------------------------
// ORDER PROCESSING WITH TIMER
// -----------------------------
function processOrder(cart, discountPercent = 0) {
    const applyDiscount = createDiscountCalculator(discountPercent);
    
    const totalPrice = cart.calculateTotal();
    const discountedPrice = applyDiscount(totalPrice);
    const itemNames = cart.getItemNames();
    
    console.log("Order Received! Preparing your food...");
    
    setTimeout(() => {
        console.log("\n" + "=".repeat(40));
        console.log("FOODGO - ORDER BILL");
        console.log("=".repeat(40));
        console.log("Restaurant: " + FoodItem.restaurant);
        console.log("\nItems Ordered:");
        itemNames.forEach((item, index) => {
            console.log("  " + (index + 1) + ". " + item);
        });
        console.log("\nPricing Summary:");
        console.log("   Total Price: Rs." + totalPrice.toFixed(2));
        console.log("   Discount: " + discountPercent + "%");
        console.log("   Final Price: Rs." + discountedPrice.toFixed(2));
        console.log("=".repeat(40));
        console.log("Order Ready! Enjoy your meal!");
        console.log("=".repeat(40));
    }, 3000);
}

// -----------------------------
// EXECUTION (TEST SCENARIO)
// -----------------------------
try {
    const pizza = new FoodItem("Margherita Pizza", "450", "Fast Food");
    const burger = new FoodItem("Cheese Burger", "180", "Fast Food");
    const premiumPasta = new PremiumFoodItem("Truffle Pasta", "600", "Premium", 150);
    const dessert = new PremiumFoodItem("Chocolate Lava Cake", "300", "Dessert", 50);
    
    const cart = new Cart();
    cart.addItems(pizza, burger, premiumPasta, dessert);
    
    processOrder(cart, 15);
    
} catch (error) {
    if (error instanceof ValidationError) {
        console.error("Validation failed: " + error.message);
    } else {
        console.error("Unexpected error: " + error);
    }
}