import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCart, updateCartItem, removeFromCart } from '../services/api';

const Cart = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!user) { navigate('/login'); return; }
        fetchCart();
    }, []);

    const fetchCart = async () => {
        try {
            const response = await getCart(user.userId);
            setCart(response.data);
        } catch (err) {
            console.error('Error fetching cart');
        }
        setLoading(false);
    };

    const handleUpdateQuantity = async (cartItemId, newQuantity) => {
        try {
            await updateCartItem(cartItemId, { quantity: String(newQuantity) });
            fetchCart();
        } catch (err) {
            setMessage('Failed to update quantity');
        }
    };

    const handleRemove = async (cartItemId) => {
        try {
            await removeFromCart(cartItemId);
            setMessage('Item removed from cart');
            fetchCart();
            setTimeout(() => setMessage(''), 2000);
        } catch (err) {
            setMessage('Failed to remove item');
        }
    };

    const calculateTotal = () => {
        if (!cart || !cart.cartItems) return 0;
        return cart.cartItems.reduce((total, item) => {
            return total + (item.product.price * item.quantity);
        }, 0);
    };

    if (loading) return (
        <div style={styles.loadingPage}>
            <p style={styles.loadingText}>⏳ Loading your cart...</p>
        </div>
    );

    return (
        <div style={styles.page}>

            {/* NAVBAR */}
            <nav style={styles.navbar}>
                <h1 style={styles.logo} onClick={() => navigate('/home')}>
                    🛒 ShopHub
                </h1>
                <button style={styles.backBtn} onClick={() => navigate('/home')}>
                    ← Continue Shopping
                </button>
            </nav>

            <div style={styles.content}>
                <h2 style={styles.pageTitle}>🛒 Your Cart</h2>

                {message && <div style={styles.toast}>{message}</div>}

                {!cart || !cart.cartItems || cart.cartItems.length === 0 ? (
                    <div style={styles.emptyBox}>
                        <p style={styles.emptyIcon}>🛒</p>
                        <h3 style={styles.emptyTitle}>Your cart is empty!</h3>
                        <p style={styles.emptyText}>
                            Looks like you haven't added anything yet
                        </p>
                        <button style={styles.shopBtn} onClick={() => navigate('/home')}>
                            Start Shopping →
                        </button>
                    </div>
                ) : (
                    <div style={styles.layout}>

                        {/* CART ITEMS */}
                        <div style={styles.itemsSection}>
                            <div style={styles.itemsHeader}>
                                <span style={styles.itemsCount}>
                                    {cart.cartItems.length} item(s) in cart
                                </span>
                            </div>
                            {cart.cartItems.map(item => (
                                <div key={item.cartItemId} style={styles.cartItem}>
                                    <img
                                        src={item.product.imageUrl ||
                                            'https://via.placeholder.com/120'}
                                        alt={item.product.name}
                                        style={styles.itemImg}
                                    />
                                    <div style={styles.itemInfo}>
                                        <h3 style={styles.itemName}>
                                            {item.product.name}
                                        </h3>
                                        <p style={styles.itemCategory}>
                                            {item.product.category?.name}
                                        </p>
                                        <p style={styles.itemPrice}>
                                            ₹{item.product.price} per unit
                                        </p>
                                        <div style={styles.qtyRow}>
                                            <span style={styles.qtyLabel}>Quantity:</span>
                                            <div style={styles.qtyControl}>
                                                <button style={styles.qtyBtn}
                                                    onClick={() => handleUpdateQuantity(
                                                        item.cartItemId, item.quantity - 1
                                                    )}
                                                    disabled={item.quantity <= 1}>
                                                    −
                                                </button>
                                                <span style={styles.qtyValue}>
                                                    {item.quantity}
                                                </span>
                                                <button style={styles.qtyBtn}
                                                    onClick={() => handleUpdateQuantity(
                                                        item.cartItemId, item.quantity + 1
                                                    )}>
                                                    +
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    <div style={styles.itemRight}>
                                        <p style={styles.itemTotal}>
                                            ₹{(item.product.price * item.quantity).toFixed(2)}
                                        </p>
                                        <button style={styles.removeBtn}
                                            onClick={() => handleRemove(item.cartItemId)}>
                                            🗑️ Remove
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* ORDER SUMMARY */}
                        <div style={styles.summary}>
                            <h3 style={styles.summaryTitle}>Order Summary</h3>
                            <div style={styles.summaryRows}>
                                <div style={styles.summaryRow}>
                                    <span>Subtotal</span>
                                    <span>₹{calculateTotal().toFixed(2)}</span>
                                </div>
                                <div style={styles.summaryRow}>
                                    <span>Delivery Charges</span>
                                    <span style={{ color: '#16A34A', fontWeight: '600' }}>
                                        FREE
                                    </span>
                                </div>
                                <div style={styles.summaryRow}>
                                    <span>Discount</span>
                                    <span style={{ color: '#16A34A' }}>—</span>
                                </div>
                            </div>
                            <div style={styles.totalRow}>
                                <span style={styles.totalLabel}>Total Amount</span>
                                <span style={styles.totalValue}>
                                    ₹{calculateTotal().toFixed(2)}
                                </span>
                            </div>
                            <p style={styles.savingText}>
                                🎉 You save ₹0 on this order
                            </p>
                            <button style={styles.checkoutBtn}
                                onClick={() => navigate('/checkout')}>
                                Proceed to Checkout →
                            </button>
                            <div style={styles.secureBox}>
                                <span>🔒 100% Secure Payments via Cashfree</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const C = {
    orange: '#F97316',
    orangeDark: '#EA580C',
    dark: '#1E293B',
    gray: '#64748B',
    light: '#F8FAFC',
    white: '#FFFFFF',
    border: '#E2E8F0',
    green: '#16A34A',
    red: '#DC2626',
};

const styles = {
    page: { minHeight: '100vh', backgroundColor: C.light, fontFamily: 'Segoe UI, sans-serif' },
    loadingPage: {
        minHeight: '100vh', display: 'flex',
        alignItems: 'center', justifyContent: 'center'
    },
    loadingText: { fontSize: '18px', color: C.gray },
    navbar: {
        backgroundColor: C.dark, padding: '0 32px', height: '64px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: '0 2px 12px rgba(0,0,0,0.15)'
    },
    logo: {
        fontSize: '22px', fontWeight: 'bold', color: C.orange,
        margin: 0, cursor: 'pointer'
    },
    backBtn: {
        padding: '8px 18px', backgroundColor: 'transparent',
        color: 'white', border: '1px solid rgba(255,255,255,0.3)',
        borderRadius: '8px', cursor: 'pointer', fontSize: '14px'
    },
    content: { padding: '32px', maxWidth: '1200px', margin: '0 auto' },
    pageTitle: { fontSize: '26px', fontWeight: 'bold', color: C.dark, marginBottom: '24px' },
    toast: {
        backgroundColor: C.green, color: 'white',
        padding: '12px 20px', borderRadius: '10px',
        marginBottom: '20px', fontSize: '14px', fontWeight: '600'
    },
    emptyBox: {
        textAlign: 'center', padding: '80px 40px',
        backgroundColor: C.white, borderRadius: '20px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)'
    },
    emptyIcon: { fontSize: '64px', marginBottom: '16px' },
    emptyTitle: { fontSize: '22px', fontWeight: 'bold', color: C.dark, marginBottom: '8px' },
    emptyText: { fontSize: '15px', color: C.gray, marginBottom: '24px' },
    shopBtn: {
        padding: '14px 32px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '10px',
        cursor: 'pointer', fontSize: '16px', fontWeight: 'bold'
    },
    layout: { display: 'flex', gap: '24px', alignItems: 'flex-start' },
    itemsSection: { flex: 1 },
    itemsHeader: {
        backgroundColor: C.white, padding: '16px 20px',
        borderRadius: '12px 12px 0 0', borderBottom: `1px solid ${C.border}`
    },
    itemsCount: { fontSize: '14px', fontWeight: '600', color: C.gray },
    cartItem: {
        backgroundColor: C.white, padding: '20px',
        borderBottom: `1px solid ${C.border}`,
        display: 'flex', gap: '16px', alignItems: 'flex-start'
    },
    itemImg: {
        width: '110px', height: '110px',
        objectFit: 'cover', borderRadius: '10px',
        border: `1px solid ${C.border}`
    },
    itemInfo: { flex: 1 },
    itemName: { fontSize: '16px', fontWeight: 'bold', color: C.dark, marginBottom: '4px' },
    itemCategory: {
        fontSize: '12px', color: C.orange, fontWeight: '600',
        marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px'
    },
    itemPrice: { fontSize: '13px', color: C.gray, marginBottom: '12px' },
    qtyRow: { display: 'flex', alignItems: 'center', gap: '12px' },
    qtyLabel: { fontSize: '13px', color: C.gray },
    qtyControl: {
        display: 'flex', alignItems: 'center', gap: '0',
        border: `1px solid ${C.border}`, borderRadius: '8px', overflow: 'hidden'
    },
    qtyBtn: {
        width: '36px', height: '36px', border: 'none',
        backgroundColor: '#F1F5F9', cursor: 'pointer',
        fontSize: '18px', fontWeight: 'bold', color: C.dark
    },
    qtyValue: {
        width: '40px', textAlign: 'center',
        fontSize: '15px', fontWeight: 'bold', color: C.dark
    },
    itemRight: { textAlign: 'right', minWidth: '120px' },
    itemTotal: {
        fontSize: '20px', fontWeight: 'bold',
        color: C.dark, marginBottom: '12px'
    },
    removeBtn: {
        padding: '6px 14px', backgroundColor: '#FEF2F2',
        color: C.red, border: `1px solid #FECACA`,
        borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
    },
    summary: {
        width: '340px', backgroundColor: C.white,
        borderRadius: '16px', padding: '24px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        position: 'sticky', top: '80px'
    },
    summaryTitle: {
        fontSize: '18px', fontWeight: 'bold',
        color: C.dark, marginBottom: '20px',
        paddingBottom: '16px', borderBottom: `1px solid ${C.border}`
    },
    summaryRows: { marginBottom: '16px' },
    summaryRow: {
        display: 'flex', justifyContent: 'space-between',
        fontSize: '14px', color: C.gray, marginBottom: '12px'
    },
    totalRow: {
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', padding: '16px 0',
        borderTop: `2px solid ${C.border}`,
        borderBottom: `2px solid ${C.border}`,
        marginBottom: '12px'
    },
    totalLabel: { fontSize: '16px', fontWeight: 'bold', color: C.dark },
    totalValue: { fontSize: '22px', fontWeight: 'bold', color: C.dark },
    savingText: {
        fontSize: '13px', color: C.green,
        fontWeight: '600', marginBottom: '20px', textAlign: 'center'
    },
    checkoutBtn: {
        width: '100%', padding: '16px',
        backgroundColor: C.orange, color: 'white',
        border: 'none', borderRadius: '12px',
        cursor: 'pointer', fontSize: '16px',
        fontWeight: 'bold', marginBottom: '12px'
    },
    secureBox: {
        textAlign: 'center', fontSize: '12px',
        color: C.gray, padding: '8px'
    }
};

export default Cart;