import express from "express";
import { buyProduct } from "../controllers/BuyProduct.js";

const router = express.Router();

// Buy single product route
router.post("/buy/:productId", buyProduct);

export default router;
