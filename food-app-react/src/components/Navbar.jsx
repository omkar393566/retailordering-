import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Navbar() {
    const navigate = useNavigate();
    const userId = localStorage.getItem('userId');
    const role = localStorage.getItem('role');

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    if (!userId) {
        return (
            <nav className="navbar">
                <Link to="/login" className="nav-brand">Retail Ordering Website</Link>
                <div className="nav-links">
                    <Link to="/login" className="nav-link">Login</Link>
                    <Link to="/register" className="nav-link">Register</Link>
                </div>
            </nav>
        );
    }

    return (
        <nav className="navbar">
            <Link to="/products" className="nav-brand">Retail Ordering Website</Link>
            <div className="nav-links">
                {role === 'ADMIN' && <span className="badge">ADMIN</span>}
                <Link to="/products" className="nav-link">Products</Link>
                <Link to="/cart" className="nav-link">Cart</Link>
                <Link to="/orders" className="nav-link">Orders</Link>
                <button onClick={handleLogout} className="btn btn-outline">Logout</button>
            </div>
        </nav>
    );
}

export default Navbar;
