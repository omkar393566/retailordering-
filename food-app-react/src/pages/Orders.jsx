import React, { useState, useEffect } from 'react';
import api from '../services/api';

function Orders() {
    const [orders, setOrders] = useState([]);
    const userId = localStorage.getItem('userId');

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await api.get(`/orders/${userId}`);
                setOrders(res.data);
            } catch (err) {
                console.error("Error fetching orders", err);
            }
        };
        fetchOrders();
    }, []);

    if (orders.length === 0) {
        return (
            <div className="card">
                <h2>Order History</h2>
                <p className="subtitle">You haven't placed any orders yet.</p>
            </div>
        );
    }

    return (
        <div>
            <h2>Order History</h2>
            <div className="list-group" style={{ marginTop: '2rem' }}>
                {orders.map(order => (
                    <div key={order.id} className="list-item fade-in">
                        <div className="list-item-details">
                            <h3>Order #{order.id}</h3>
                            <p>Date: {new Date(order.createdAt).toLocaleString()}</p>
                            <span className="badge" style={{ marginTop: '0.5rem', display: 'inline-block' }}>{order.status}</span>
                        </div>
                        <div className="product-price">
                            &#8377;{order.totalPrice.toFixed(2)}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Orders;
