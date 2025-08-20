import ProductModel from '../models/ProctModel.js';
import OrderModel from '../models/OrderModel.js';

class BuyProductService {
    // Process purchase
    static async processPurchase(purchaseData) {
        const { userId, productId, quantity, shippingAddress, paymentMethod } = purchaseData;

        // Get product details
        const product = await ProductModel.findById(productId);
        if (!product) {
            throw new Error('Product not found');
        }

        if (!product.isActive) {
            throw new Error('Product is not available for purchase');
        }

        // Check stock availability
        if (product.stock < quantity) {
            throw new Error(`Insufficient stock. Available: ${product.stock}, Requested: ${quantity}`);
        }

        // Calculate totals
        const subtotal = product.price * quantity;
        const tax = this.calculateTax(subtotal);
        const shipping = this.calculateShipping(subtotal);
        const total = subtotal + tax + shipping;

        // Create order items
        const orderItems = [{
            product: productId,
            quantity,
            price: product.price,
            total: subtotal
        }];

        // Create order
        const order = new OrderModel({
            user: userId,
            items: orderItems,
            subtotal,
            tax,
            shipping,
            total,
            shippingAddress,
            paymentMethod,
            status: 'pending',
            paymentStatus: 'pending'
        });

        // Process payment (simulate payment processing)
        const paymentResult = await this.processPayment(total, paymentMethod);
        
        if (paymentResult.success) {
            order.paymentStatus = 'paid';
            order.status = 'confirmed';
            
            // Update product stock
            await ProductModel.findByIdAndUpdate(productId, {
                $inc: { stock: -quantity }
            });
        } else {
            order.paymentStatus = 'failed';
            throw new Error('Payment failed: ' + paymentResult.message);
        }

        const savedOrder = await order.save();
        
        // Populate order details
        await savedOrder.populate('items.product', 'productName price images');

        return {
            order: savedOrder,
            paymentStatus: paymentResult.success ? 'paid' : 'failed'
        };
    }

    // Get purchase history
    static async getPurchaseHistory(userId) {
        const orders = await OrderModel.find({ user: userId })
            .populate('items.product', 'productName price images')
            .sort({ createdAt: -1 })
            .exec();

        return orders;
    }

    // Cancel purchase
    static async cancelPurchase(userId, orderId, reason) {
        const order = await OrderModel.findOne({ _id: orderId, user: userId });

        if (!order) {
            throw new Error('Purchase not found');
        }

        // Check if order can be cancelled (within 24 hours and not shipped)
        const orderAge = Date.now() - order.createdAt.getTime();
        const hoursSinceOrder = orderAge / (1000 * 60 * 60);

        if (hoursSinceOrder > 24) {
            throw new Error('Cannot cancel order after 24 hours');
        }

        if (order.status === 'shipped' || order.status === 'delivered') {
            throw new Error('Cannot cancel order that has been shipped');
        }

        // Update order status
        order.status = 'cancelled';
        order.notes = order.notes ? `${order.notes}\nCancellation reason: ${reason}` : `Cancellation reason: ${reason}`;
        await order.save();

        // Restore product stock if payment was successful
        if (order.paymentStatus === 'paid') {
            for (const item of order.items) {
                await ProductModel.findByIdAndUpdate(item.product, {
                    $inc: { stock: item.quantity }
                });
            }
        }

        // Process refund if payment was made
        let refund = null;
        if (order.paymentStatus === 'paid') {
            refund = await this.processRefund(order.total, order.paymentMethod);
        }

        return { refund };
    }

    // Helper methods
    static calculateTax(subtotal) {
        // 10% tax rate
        return subtotal * 0.1;
    }

    static calculateShipping(subtotal) {
        // Free shipping for orders over $100
        if (subtotal >= 100) {
            return 0;
        }
        
        // $10 flat rate shipping
        return 10;
    }

    static async processPayment(amount, paymentMethod) {
        // Simulate payment processing
        return new Promise((resolve) => {
            setTimeout(() => {
                // Simulate 95% success rate
                const success = Math.random() > 0.05;
                
                resolve({
                    success,
                    message: success ? 'Payment processed successfully' : 'Payment failed - insufficient funds',
                    transactionId: success ? 'TXN_' + Date.now() : null
                });
            }, 1000);
        });
    }

    static async processRefund(amount, paymentMethod) {
        // Simulate refund processing
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    message: 'Refund processed successfully',
                    refundId: 'REF_' + Date.now(),
                    amount
                });
            }, 500);
        });
    }
}

export default BuyProductService;
