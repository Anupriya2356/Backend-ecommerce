// Purchase validation middleware
export const validatePurchase = (req, res, next) => {
    const { productId, quantity, shippingAddress, paymentMethod } = req.body;
    const errors = [];
    
    // Validate product ID
    if (!productId) {
        errors.push("Product ID is required");
    }
    
    // Validate quantity
    if (!quantity || isNaN(quantity) || quantity <= 0) {
        errors.push("Quantity must be a positive number");
    }
    
    // Validate shipping address
    if (!shippingAddress) {
        errors.push("Shipping address is required");
    } else {
        const { street, city, state, zipCode, country } = shippingAddress;
        
        if (!street || street.trim().length < 5) {
            errors.push("Street address must be at least 5 characters long");
        }
        
        if (!city || city.trim().length < 2) {
            errors.push("City must be at least 2 characters long");
        }
        
        if (!state || state.trim().length < 2) {
            errors.push("State must be at least 2 characters long");
        }
        
        if (!zipCode || zipCode.trim().length < 3) {
            errors.push("Zip code must be at least 3 characters long");
        }
        
        if (!country || country.trim().length < 2) {
            errors.push("Country must be at least 2 characters long");
        }
    }
    
    // Validate payment method
    if (!paymentMethod || paymentMethod.trim().length < 3) {
        errors.push("Payment method is required");
    }
    
    if (errors.length > 0) {
        return res.status(400).json({ 
            message: "Purchase validation failed", 
            errors 
        });
    }
    
    next();
};
