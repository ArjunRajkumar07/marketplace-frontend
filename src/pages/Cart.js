import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCart, updateCartItem, removeFromCart } from '../services/api';

const C = {
    orange: '#F97316', dark: '#1E293B', gray: '#64748B',
    light: '#F8FAFC', white: '#FFFFFF', border: '#E2E8F0',
    green: '#16A34A', red: '#DC2626'
};

const Cart = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('success');

    useEffect(() => {
        if (!user) { navigate('/login'); return; }
        fetchCart();
    }, []);

    const fetchCart = async () => {
        try {
            const res = await getCart(user.userId);
            setCart(res.data);
        } catch { console.error('Error fetching cart'); }
        setLoading(false);
    };

    const handleUpdateQuantity = async (cartItemId, newQty) => {
        if (newQty < 1) return;
        try {
            await updateCartItem(cartItemId, { quantity: String(newQty) });
            fetchCart();
        } catch { showMsg('Failed to update quantity', 'error'); }
    };

    const handleRemove = async (cartItemId) => {
        try {
            await removeFromCart(cartItemId);
            showMsg('Item removed from cart');
            fetchCart();
        } catch { showMsg('Failed to remove item', 'error'); }
    };

    const showMsg = (msg, type = 'success') => {
        setMessage(msg); setMessageType(type);
        setTimeout(() => setMessage(''), 2500);
    };

    const subtotal = cart?.cartItems?.reduce(
        (sum, item) => sum + item.product.price * item.quantity, 0
    ) || 0;

    const deliveryCharge = subtotal >= 500 ? 0 : 40;
    const total = subtotal + deliveryCharge;

    if (loading) return (
        <div style={s.loadingPage}>
            <div style={s.spinner} />
            <p style={s.loadingText}>Loading your cart...</p>
        </div>
    );

    return (
        <div style={s.page}>
            {/* NAVBAR */}
            <nav style={s.navbar}>
                <h1 style={s.logo} onClick={() => navigate('/home')}>🛒 ShopHub</h1>
                <button style={s.backBtn} onClick={() => navigate('/home')}>
                    ← Continue Shopping
                </button>
            </nav>

            {/* TOAST */}
            {message && (
                <div style={{
                    ...s.toast,
                    backgroundColor: messageType === 'success' ? C.green : C.red
                }}>
                    {message}
                </div>
            )}

            <div style={s.content}>
                <h2 style={s.pageTitle}>🛒 Your Cart</h2>

                {!cart?.cartItems?.length ? (
                    <div style={s.emptyBox}>
                        <p style={s.emptyIcon}>🛒</p>
                        <h3 style={s.emptyTitle}>Your cart is empty!</h3>
                        <p style={s.emptyText}>Looks like you haven't added anything yet</p>
                        <button style={s.shopBtn} onClick={() => navigate('/home')}>
                            Start Shopping →
                        </button>
                    </div>
                ) : (
                    <div style={s.layout}>

                        {/* CART ITEMS */}
                        <div style={s.itemsSection}>
                            <div style={s.itemsHeader}>
                                <span style={s.itemsCount}>
                                    {cart.cartItems.length} item{cart.cartItems.length > 1 ? 's' : ''} in cart
                                </span>
                                {subtotal >= 500
                                    ? <span style={s.freeDeliveryBadge}>🎉 Free Delivery Applied!</span>
                                    : <span style={s.deliveryHint}>Add ₹{(500 - subtotal).toFixed(0)} more for free delivery</span>
                                }
                            </div>

                            {cart.cartItems.map(item => (
                                <div key={item.cartItemId} style={s.cartItem}>
                                    <img
                                        src={item.product.imageUrl || 'https://via.placeholder.com/100'}
                                        alt={item.product.name}
                                        style={s.itemImg}
                                    />
                                    <div style={s.itemInfo}>
                                        <p style={s.itemCategory}>{item.product.category?.name}</p>
                                        <h3 style={s.itemName}>{item.product.name}</h3>
                                        <p style={s.itemPrice}>₹{item.product.price} per unit</p>
                                        <div style={s.qtyRow}>
                                            <span style={s.qtyLabel}>Qty:</span>
                                            <div style={s.qtyControl}>
                                                <button style={s.qtyBtn}
                                                    onClick={() => handleUpdateQuantity(item.cartItemId, item.quantity - 1)}
                                                    disabled={item.quantity <= 1}>−</button>
                                                <span style={s.qtyValue}>{item.quantity}</span>
                                                <button style={s.qtyBtn}
                                                    onClick={() => handleUpdateQuantity(item.cartItemId, item.quantity + 1)}>+</button>
                                            </div>
                                            <button style={s.removeBtn}
                                                onClick={() => handleRemove(item.cartItemId)}>
                                                🗑️ Remove
                                            </button>
                                        </div>
                                    </div>
                                    <div style={s.itemRight}>
                                        <p style={s.itemTotal}>
                                            ₹{(item.product.price * item.quantity).toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* ORDER SUMMARY */}
                        <div style={s.summary}>
                            <h3 style={s.summaryTitle}>🧾 Order Summary</h3>
                            <div style={s.summaryRow}>
                                <span>Subtotal ({cart.cartItems.length} items)</span>
                                <span>₹{subtotal.toFixed(2)}</span>
                            </div>
                            <div style={s.summaryRow}>
                                <span>Delivery</span>
                                <span style={{ color: C.green, fontWeight: '600' }}>
                                    {deliveryCharge === 0 ? '🎉 FREE' : `₹${deliveryCharge}`}
                                </span>
                            </div>
                            <div style={s.totalRow}>
                                <span style={s.totalLabel}>Total</span>
                                <span style={s.totalValue}>₹{total.toFixed(2)}</span>
                            </div>
                            {subtotal < 500 && (
                                <p style={s.deliveryNote}>
                                    Add ₹{(500 - subtotal).toFixed(0)} more for FREE delivery
                                </p>
                            )}
                            <button style={s.checkoutBtn} onClick={() => navigate('/checkout')}>
                                Proceed to Checkout →
                            </button>
                            <div style={s.secureBox}>
                                🔒 100% Secure Payments via Cashfree
                            </div>
                            <div style={s.guarantees}>
                                <p style={s.guarantee}>✅ Easy 7-day Returns</p>
                                <p style={s.guarantee}>✅ Genuine Products</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const s = {
    page: { minHeight: '100vh', backgroundColor: C.light, fontFamily: 'Segoe UI, sans-serif' },
    loadingPage: {
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: '16px'
    },
    spinner: {
        width: '40px', height: '40px', border: `3px solid ${C.border}`,
        borderTop: `3px solid ${C.orange}`, borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
    },
    loadingText: { fontSize: '16px', color: C.gray },
    navbar: {
        backgroundColor: C.dark, padding: '0 20px', height: '60px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: '0 2px 12px rgba(0,0,0,0.15)', position: 'sticky', top: 0, zIndex: 100
    },
    logo: { fontSize: '20px', fontWeight: 'bold', color: C.orange, margin: 0, cursor: 'pointer' },
    backBtn: {
        padding: '7px 14px', backgroundColor: 'transparent',
        color: 'white', border: '1px solid rgba(255,255,255,0.3)',
        borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
    },
    toast: {
        position: 'fixed', top: '70px', right: '16px',
        color: 'white', padding: '12px 20px', borderRadius: '10px',
        zIndex: 1000, fontSize: '14px', fontWeight: '600',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)', maxWidth: 'calc(100vw - 32px)'
    },
    content: { padding: '20px 16px', maxWidth: '1200px', margin: '0 auto' },
    pageTitle: { fontSize: '22px', fontWeight: 'bold', color: C.dark, marginBottom: '20px' },
    emptyBox: {
        textAlign: 'center', padding: '60px 20px',
        backgroundColor: C.white, borderRadius: '16px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)'
    },
    emptyIcon: { fontSize: '56px', marginBottom: '12px' },
    emptyTitle: { fontSize: '20px', fontWeight: 'bold', color: C.dark, marginBottom: '8px' },
    emptyText: { fontSize: '14px', color: C.gray, marginBottom: '24px' },
    shopBtn: {
        padding: '12px 28px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '10px',
        cursor: 'pointer', fontSize: '15px', fontWeight: 'bold'
    },
    layout: { display: 'flex', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap' },
    itemsSection: {
        flex: '1 1 340px', backgroundColor: C.white,
        borderRadius: '16px', overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: `1px solid ${C.border}`
    },
    itemsHeader: {
        padding: '14px 18px', backgroundColor: '#F8FAFC',
        borderBottom: `1px solid ${C.border}`,
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', flexWrap: 'wrap', gap: '8px'
    },
    itemsCount: { fontSize: '14px', fontWeight: '600', color: C.gray },
    freeDeliveryBadge: {
        fontSize: '12px', color: C.green, fontWeight: '600',
        backgroundColor: '#DCFCE7', padding: '3px 10px', borderRadius: '20px'
    },
    deliveryHint: { fontSize: '12px', color: C.orange, fontWeight: '500' },
    cartItem: {
        padding: '16px 18px', borderBottom: `1px solid ${C.border}`,
        display: 'flex', gap: '14px', alignItems: 'flex-start'
    },
    itemImg: {
        width: '90px', height: '90px', objectFit: 'cover',
        borderRadius: '10px', border: `1px solid ${C.border}`, flexShrink: 0
    },
    itemInfo: { flex: 1, minWidth: 0 },
    itemCategory: {
        fontSize: '11px', color: C.orange, fontWeight: '700',
        textTransform: 'uppercase', letterSpacing: '0.5px', margin: '0 0 3px'
    },
    itemName: {
        fontSize: '14px', fontWeight: 'bold', color: C.dark,
        margin: '0 0 4px', whiteSpace: 'nowrap',
        overflow: 'hidden', textOverflow: 'ellipsis'
    },
    itemPrice: { fontSize: '12px', color: C.gray, margin: '0 0 10px' },
    qtyRow: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' },
    qtyLabel: { fontSize: '12px', color: C.gray },
    qtyControl: {
        display: 'flex', alignItems: 'center',
        border: `1px solid ${C.border}`, borderRadius: '8px', overflow: 'hidden'
    },
    qtyBtn: {
        width: '32px', height: '32px', border: 'none',
        backgroundColor: '#F1F5F9', cursor: 'pointer',
        fontSize: '16px', fontWeight: 'bold', color: C.dark
    },
    qtyValue: {
        width: '36px', textAlign: 'center',
        fontSize: '14px', fontWeight: 'bold', color: C.dark
    },
    removeBtn: {
        padding: '5px 10px', backgroundColor: '#FEF2F2',
        color: C.red, border: `1px solid #FECACA`,
        borderRadius: '8px', cursor: 'pointer', fontSize: '12px'
    },
    itemRight: { textAlign: 'right', flexShrink: 0 },
    itemTotal: { fontSize: '18px', fontWeight: 'bold', color: C.dark, margin: 0 },
    summary: {
        width: '300px', minWidth: '260px', backgroundColor: C.white,
        borderRadius: '16px', padding: '20px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        border: `1px solid ${C.border}`,
        position: 'sticky', top: '70px', flex: '0 0 300px'
    },
    summaryTitle: {
        fontSize: '16px', fontWeight: 'bold', color: C.dark,
        marginBottom: '16px', marginTop: 0,
        paddingBottom: '12px', borderBottom: `1px solid ${C.border}`
    },
    summaryRow: {
        display: 'flex', justifyContent: 'space-between',
        fontSize: '13px', color: C.gray, marginBottom: '10px'
    },
    totalRow: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '14px 0', borderTop: `2px solid ${C.border}`,
        borderBottom: `2px solid ${C.border}`, margin: '8px 0 12px'
    },
    totalLabel: { fontSize: '15px', fontWeight: 'bold', color: C.dark },
    totalValue: { fontSize: '22px', fontWeight: 'bold', color: C.orange },
    deliveryNote: {
        fontSize: '11px', color: C.orange, textAlign: 'center',
        margin: '0 0 12px', fontWeight: '500'
    },
    checkoutBtn: {
        width: '100%', padding: '13px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '10px',
        cursor: 'pointer', fontSize: '15px', fontWeight: 'bold', marginBottom: '10px'
    },
    secureBox: {
        textAlign: 'center', fontSize: '12px', color: C.gray,
        padding: '8px', backgroundColor: '#F8FAFC',
        borderRadius: '8px', marginBottom: '12px'
    },
    guarantees: { display: 'flex', flexDirection: 'column', gap: '4px' },
    guarantee: { fontSize: '12px', color: C.gray, margin: 0 }
};

export default Cart;