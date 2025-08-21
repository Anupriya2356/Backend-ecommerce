// controllers/BuyProduct.js
import buyProductService from '../services/BuyProductService.js';

// Buy single product
export const buyProduct = async (req, res) => {
    try {
        const productid = req.params.productId;
        const userid = req.user?._id || "guest"; // fallback in case req.user is undefined

        if (!productid || !userid) {
            return res.status(400).json({ message: 'Product ID and User ID are required' });
        }

        await buyProductService(productid, userid);

        res.status(200).json({
            success: true,
            message: `Product ${productid} purchased successfully by user ${userid}`,
        });

    } catch (error) {
        console.error('Error in buyProduct controller:', error);
        res.status(500).json({
            success: false,
            message: 'Internal Server Error',
            error: error.message
        });
    }
};
