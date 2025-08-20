import express from 'express';
import { getproduct } from '../controllers/GetProduct.js';
import { buyProduct, getPurchaseHistory, cancelPurchase } from '../controllers/BuyProduct.js';
import { validatePurchase } from '../middleware/purchaseValidation.js';
import ProductModel from '../models/ProctModel.js';

const router = express.Router();

// Get all products
router.get('/products', async (req, res) => {
    try {
        const products = await ProductModel.find({ isActive: true });
        res.status(200).json(products);
    } catch (error) {
        console.error("Error getting products:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// Get single product by ID
router.get('/products/:id', (req, res) => {
    getproduct(req, res);
});

// Buy Product routes
router.post('/buy', validatePurchase, buyProduct);
router.get('/purchases', getPurchaseHistory);
router.put('/purchases/:orderId/cancel', cancelPurchase);

export default router;
