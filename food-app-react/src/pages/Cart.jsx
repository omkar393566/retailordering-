import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Plus, Minus } from 'lucide-react';
import api from '../services/api';

function Cart() {
    const [cartItems, setCartItems] = useState([]);
    const [totalPrice, setTotalPrice] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    
    // Modal states
    const [showModal, setShowModal] = useState(false);
    const [orderSuccessDetails, setOrderSuccessDetails] = useState(null);

    const userId = localStorage.getItem('userId');
    const navigate = useNavigate();

    const fetchCart = async () => {
        try {
            const cartRes = await api.get(`/cart/${userId}`);
            const rawItems = cartRes.data;

            if (!rawItems || rawItems.length === 0) {
                setCartItems([]);
                setTotalPrice(0);
                setIsLoading(false);
                return;
            }

            const productsRes = await api.get('/products');
            const allProducts = productsRes.data;

            let total = 0;
            const enhancedCart = rawItems.map(item => {
                const product = allProducts.find(p => p.id === item.productId);
                const name = product ? product.name : `Product ID: ${item.productId}`;
                const price = product ? product.price : 0;
                const itemTotal = price * item.quantity;
                total += itemTotal;
                
                return {
                    ...item,
                    name,
                    price,
                    itemTotal
                };
            }).filter(item => item.quantity > 0); // Failsafe filter

            setCartItems(enhancedCart);
            setTotalPrice(total);
        } catch (err) {
            toast.error("Failed to load cart data");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    const handleUpdateQty = async (productId, currentQty, delta) => {
        const newQty = currentQty + delta;
        
        let newCart = [...cartItems];
        if (newQty <= 0) {
            newCart = newCart.filter(item => item.productId !== productId);
            toast.success("Item removed from cart ❌");
        } else {
            const idx = newCart.findIndex(c => c.productId === productId);
            newCart[idx].quantity = newQty;
            newCart[idx].itemTotal = newCart[idx].price * newQty;
            toast.success("Quantity updated ✅");
        }

        // Optimistically calculate totals
        let newTotal = 0;
        newCart.forEach(i => newTotal += i.itemTotal);
        
        setCartItems(newCart);
        setTotalPrice(newTotal);

        try {
            await api.post(`/cart/add`, {
                userId: parseInt(userId, 10),
                productId,
                quantity: delta
            });
        } catch (err) {
            toast.error("Network error, restoring cart state");
            fetchCart();
        }
    };

    const handlePlaceOrder = async () => {
        try {
            const res = await api.post(`/orders/place/${userId}`);
            const totalQuantity = cartItems.reduce((acc, item) => acc + item.quantity, 0);

            setOrderSuccessDetails({
                orderId: res.data.id,
                totalPrice: res.data.totalPrice,
                totalItems: totalQuantity,
                items: res.data.items || []
            });
            setShowModal(true);
            setCartItems([]);
            setTotalPrice(0);
        } catch (err) {
            toast.error(err.response?.data || "Failed to place order.");
        }
    };

    const closeModalAndNavigate = (path) => {
        setShowModal(false);
        navigate(path);
    };

    if (isLoading) {
        return <div className="page-container" style={{ textAlign: 'center', padding: '4rem 1rem' }}>Loading Cart...</div>;
    }

    return (
        <div className="page-container" style={{ paddingBottom: '100px' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.8rem' }}>Your Cart</h2>
            
            {cartItems.length === 0 && !showModal ? (
                <motion.div 
                    className="empty-state card" 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🛒</div>
                    <h3 style={{ marginBottom: '1rem' }}>Your cart is empty</h3>
                    <p style={{ marginBottom: '2rem' }}>You can go to home page to view more restaurants.</p>
                    <button className="btn btn-primary" onClick={() => navigate('/products')} style={{ fontSize: '1.1rem', padding: '0.8rem 2.5rem' }}>
                        BROWSE PRODUCTS
                    </button>
                </motion.div>
            ) : (
                <div className="list-group">
                    <AnimatePresence>
                        {cartItems.map(item => (
                            <motion.div 
                                key={item.productId} 
                                className="list-item"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, scale: 0.9, height: 0, margin: 0, padding: 0 }}
                                transition={{ duration: 0.3 }}
                                style={{ overflow: 'hidden' }}
                            >
                                <div className="list-item-details" style={{ flex: 1 }}>
                                    <h3 style={{ marginBottom: '0.2rem', fontSize: '1.1rem' }}>{item.name}</h3>
                                    <div style={{ color: 'var(--text-secondary)' }}>&#8377;{item.price.toFixed(2)}</div>
                                </div>
                                
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                    <motion.div 
                                        className="qty-controls" 
                                        style={{ height: '36px' }}
                                        whileTap={{ scale: 0.95 }}
                                    >
                                        <button 
                                            className="qty-btn" 
                                            onClick={() => handleUpdateQty(item.productId, item.quantity, -1)}
                                        >
                                            <Minus size={16}/>
                                        </button>
                                        <motion.span 
                                            key={item.quantity} 
                                            initial={{ scale: 1.5, color: 'var(--accent)' }}
                                            animate={{ scale: 1, color: 'var(--text-primary)' }}
                                            className="qty-display"
                                        >
                                            {item.quantity}
                                        </motion.span>
                                        <button 
                                            className="qty-btn" 
                                            onClick={() => handleUpdateQty(item.productId, item.quantity, 1)}
                                        >
                                            <Plus size={16}/>
                                        </button>
                                    </motion.div>
                                    
                                    <div className="product-price" style={{ minWidth: '80px', textAlign: 'right', fontSize: '1.2rem' }}>
                                        &#8377;{item.itemTotal.toFixed(2)}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {cartItems.length > 0 && (
                <motion.div 
                    className="summary-card sticky-summary"
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.2rem', textAlign: 'left' }}>TO PAY</div>
                            <h2 style={{ color: 'var(--accent)', fontSize: '2rem', margin: 0 }}>
                                &#8377;{totalPrice.toFixed(2)}
                            </h2>
                        </div>
                        <motion.button 
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handlePlaceOrder} 
                            className="btn btn-primary" 
                            style={{ minWidth: '220px', padding: '1.2rem', fontSize: '1.1rem', borderRadius: '12px' }}
                        >
                            Checkout ({cartItems.reduce((acc, item) => acc + item.quantity, 0)} Items)
                        </motion.button>
                    </div>
                </motion.div>
            )}

            {showModal && orderSuccessDetails && (
                <div className="modal-overlay fade-in">
                    <div className="modal-card scale-in">
                        <div style={{ fontSize: '4rem', textAlign: 'center', marginBottom: '0.5rem' }}>🎉</div>
                        <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', fontSize: '1.8rem', color: 'var(--success)' }}>Order Placed!</h2>
                        
                        <div className="modal-details">
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>ORDER ID: #{orderSuccessDetails.orderId}</p>
                            
                            <div style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '1rem 0', margin: '1rem 0', maxHeight: '180px', overflowY: 'auto' }}>
                                {orderSuccessDetails.items.map((it, idx) => (
                                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem', fontSize: '0.95rem' }}>
                                        <span><span style={{ color: 'var(--accent)', marginRight: '0.5rem' }}>{it.quantity}x</span> {it.productName}</span>
                                        <span>&#8377;{(it.price * it.quantity).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>

                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'right', marginBottom: '0.2rem' }}>GRAND TOTAL</p>
                            <p className="product-price" style={{ textAlign: 'right', fontSize: '2.5rem', margin: '0' }}>
                                &#8377;{orderSuccessDetails.totalPrice.toFixed(2)}
                            </p>
                        </div>
                        
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                            <button onClick={() => closeModalAndNavigate('/orders')} className="btn btn-primary full-width">
                                View Orders
                            </button>
                            <button onClick={() => closeModalAndNavigate('/products')} className="btn btn-outline full-width">
                                Continue Shopping
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Cart;
