import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, Trash2 } from 'lucide-react';

function ProductCard({ product, cartQty, onAddToCart, onUpdateQty, onDelete, isAdmin }) {
    const isOutOfStock = product.stock <= 0;

    return (
        <motion.div 
            className="product-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.03 }}
            transition={{ duration: 0.2 }}
        >
            <div className="product-image-container">
                <img 
                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=1a1a1a&color=ff7a00&size=250&font-size=0.33`} 
                    alt={product.name} 
                    className="product-image"
                />
                <span className={`stock-badge ${!isOutOfStock ? 'in-stock' : 'out-of-stock'}`}>
                    {!isOutOfStock ? `${product.stock} Left` : 'Sold Out'}
                </span>
            </div>
            
            <div className="product-info">
                <h3 className="product-name">{product.name}</h3>
                <p className="product-desc">{product.description}</p>
                
                <div className="product-footer">
                    <span className="product-price">&#8377;{product.price.toFixed(2)}</span>
                    <div className="action-buttons">
                        {isAdmin && (
                            <button className="icon-btn delete-btn" onClick={() => onDelete(product.id)} title="Delete Product">
                                <Trash2 size={18} />
                            </button>
                        )}
                        
                        {cartQty > 0 ? (
                            <div className="qty-controls">
                                <button className="qty-btn" onClick={() => onUpdateQty(product.id, -1)}><Minus size={16}/></button>
                                <span className="qty-display">{cartQty}</span>
                                <button 
                                    className="qty-btn" 
                                    onClick={() => onUpdateQty(product.id, 1)} 
                                    disabled={cartQty >= product.stock}
                                >
                                    <Plus size={16}/>
                                </button>
                            </div>
                        ) : (
                            <button 
                                className="add-btn"
                                onClick={() => onAddToCart(product.id)}
                                disabled={isOutOfStock}
                            >
                                ADD
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
export default ProductCard;
