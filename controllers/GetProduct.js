import express from 'express';
import ProductModel from '../models/ProctModel.js';

const getproduct = async (req, res) => {
    try {
        const productId = req.params.id;
        
        // Get product from database
        const product = await ProductModel.findById(productId);
        
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        
        res.status(200).json(product);
    } catch (error) {
        console.error("Error in GetProduct controller:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
}

export { getproduct };
