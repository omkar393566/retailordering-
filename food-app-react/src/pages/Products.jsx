import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';

function SkeletonLoader() {
    return (
        <div className="grid">
            {[1, 2, 3, 4, 5, 6].map(n => (
                <div key={n} className="skeleton-card">
                    <div className="skeleton-img"></div>
                    <div className="skeleton-text title"></div>
                    <div className="skeleton-text desc"></div>
                    <div className="skeleton-footer"></div>
                </div>
            ))}
        </div>
    );
}

function Products() {
    const [products, setProducts] = useState([]);
    const [cartItems, setCartItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [activeTab, setActiveTab] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    const role = localStorage.getItem('role');
    const userId = localStorage.getItem('userId');

    const fetchProducts = async () => {
        try {
            const res = await api.get('/products');
            setProducts(res.data);
            const cats = ['All', ...new Set(res.data.map(p => p.category))];
            setCategories(cats);
        } catch (err) {
            toast.error("Failed to load products ❌");
        }
    };

    const fetchCart = async () => {
        if (!userId) return;
        try {
            const res = await api.get(`/cart/${userId}`);
            setCartItems(res.data);
        } catch (err) {
            console.error("Cart fetch error", err);
        }
    };

    const loadData = async () => {
        setLoading(true);
        await Promise.all([fetchProducts(), fetchCart()]);
        setLoading(false);
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleAddToCart = async (productId) => {
        try {
            await api.post('/cart/add', {
                userId: parseInt(userId, 10),
                productId,
                quantity: 1
            });
            toast.success("Added to cart ✅");
            fetchCart();
        } catch (err) {
            toast.error("Failed to add to cart ❌");
        }
    };

    const handleUpdateQty = async (productId, delta) => {
        const item = cartItems.find(c => c.productId === productId);
        if (!item && delta > 0) {
           return handleAddToCart(productId);
        }
        if (!item) return;

        const newQty = item.quantity + delta;
        
        // Optimistic UI Update
        const newCart = [...cartItems];
        const idx = newCart.findIndex(c => c.productId === productId);
        
        if (newQty <= 0) {
            newCart.splice(idx, 1);
            toast.success("Removed from cart ❌");
        } else {
            newCart[idx].quantity = newQty;
        }
        setCartItems(newCart);

        try {
            await api.post(`/cart/add`, {
                userId: parseInt(userId, 10),
                productId,
                quantity: delta
            });
        } catch (err) {
            fetchCart(); // Revert on failure
            toast.error("Failed to update cart ❌");
        }
    };

    const handleDeleteProduct = async (productId) => {
        if (!window.confirm("Are you sure you want to delete this product?")) return;
        try {
            await api.delete(`/products/${productId}`);
            toast.success("Product deleted successfully");
            fetchProducts();
        } catch (err) {
            toast.error("Failed to delete product ❌");
        }
    };

    const filteredProducts = products.filter(p => {
        const matchesTab = activeTab === 'All' || p.category === activeTab;
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              p.description.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesTab && matchesSearch;
    });

    return (
        <div className="page-container">
            <SearchBar onSearch={setSearchTerm} />

            <div className="tabs-container">
                <div className="tabs">
                    {categories.map(cat => (
                        <div 
                            key={cat} 
                            className={`tab ${activeTab === cat ? 'active' : ''}`}
                            onClick={() => setActiveTab(cat)}
                        >
                            {cat}
                            {activeTab === cat && (
                                <motion.div layoutId="underline" className="tab-underline" />
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {loading ? (
                <SkeletonLoader />
            ) : filteredProducts.length === 0 ? (
                <motion.div 
                    className="empty-state"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    <h3>No items found 🔍</h3>
                    <p>Try searching for something else or switch categories.</p>
                </motion.div>
            ) : (
                <motion.div layout className="grid">
                    <AnimatePresence>
                        {filteredProducts.map(product => {
                            const cartItem = cartItems.find(c => c.productId === product.id);
                            return (
                                <ProductCard 
                                    key={product.id} 
                                    product={product} 
                                    cartQty={cartItem ? cartItem.quantity : 0}
                                    onAddToCart={handleAddToCart}
                                    onUpdateQty={handleUpdateQty}
                                    onDelete={handleDeleteProduct}
                                    isAdmin={role === 'ADMIN'}
                                />
                            );
                        })}
                    </AnimatePresence>
                </motion.div>
            )}
        </div>
    );
}

export default Products;
