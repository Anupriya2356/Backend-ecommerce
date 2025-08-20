import BuyProductService from '../services/BuyProductService.js';

// Buy single product
export const buyProduct = async (req, res) => {
    try {
        const { productId, quantity, shippingAddress, paymentMethod } = req.body;
        const userId = req.user ? req.user.userId : 'guest'; // Handle guest users

        const result = await BuyProductService.processPurchase({
            userId,
            productId,
            quantity,
            shippingAddress,
            paymentMethod
        });

        res.status(200).json({
            message: "Product purchased successfully",
            order: result.order,
            paymentStatus: result.paymentStatus
        });

    } catch (error) {
        console.error("Error in buyProduct:", error);
        
        if (error.message.includes('Insufficient stock')) {
            return res.status(400).json({ message: error.message });
        }
        
        if (error.message.includes('Product not found')) {
            return res.status(404).json({ message: error.message });
        }
        
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// Get purchase history
export const getPurchaseHistory = async (req, res) => {
    try {
        const userId = req.user ? req.user.userId : 'guest';
        const purchases = await BuyProductService.getPurchaseHistory(userId);
        
        res.status(200).json(purchases);
    } catch (error) {
        console.error("Error in getPurchaseHistory:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// Cancel purchase
export const cancelPurchase = async (req, res) => {
    try {
        const { orderId } = req.params;
        const userId = req.user ? req.user.userId : 'guest';
        const { reason } = req.body;

        const result = await BuyProductService.cancelPurchase(userId, orderId, reason);

        res.status(200).json({
            message: "Purchase cancelled successfully",
            refund: result.refund
        });

    } catch (error) {
        console.error("Error in cancelPurchase:", error);
        
        if (error.message.includes('Cannot cancel')) {
            return res.status(400).json({ message: error.message });
        }
        
        res.status(500).json({ message: "Internal Server Error" });
    }
};
