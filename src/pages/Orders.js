import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getOrdersByBuyer, cancelOrder } from '../services/api';

const C = {
    orange: '#F97316', dark: '#1E293B',
    gray: '#64748B', light: '#F8FAFC',
    white: '#FFFFFF', border: '#E2E8F0',
    green: '#16A34A', red: '#DC2626'
};

const statusColors = {
    PENDING:   { bg: '#FEF9C3', color: '#854D0E', label: '⏳ Pending' },
    CONFIRMED: { bg: '#DBEAFE', color: '#1E40AF', label: '✅ Confirmed' },
    SHIPPED:   { bg: '#F3E8FF', color: '#6B21A8', label: '🚚 Shipped' },
    DELIVERED: { bg: '#DCFCE7', color: '#15803D', label: '📦 Delivered' },
    CANCELLED: { bg: '#FEE2E2', color: '#DC2626', label: '❌ Cancelled' },
};

const Orders = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('success');

    useEffect(() => {
        if (!user) { navigate('/login'); return; }
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await getOrdersByBuyer(user.userId);
            setOrders(response.data);
        } catch (err) {
            console.error('Error fetching orders');
        }
        setLoading(false);
    };

    const showMsg = (msg, type = 'success') => {
        setMessage(msg);
        setMessageType(type);
        setTimeout(() => setMessage(''), 3000);
    };

    const handleCancelOrder = async (orderId) => {
        if (!window.confirm('Are you sure you want to cancel this order?')) return;
        try {
            const response = await cancelOrder(orderId);
            showMsg('✅ ' + response.data);
            fetchOrders();
        } catch (err) {
            showMsg('❌ Failed to cancel order.', 'error');
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric'
        });
    };

    return (
        <div style={styles.page}>
            <nav style={styles.navbar}>
                <h1 style={styles.logo} onClick={() => navigate('/home')}>
                    🛒 ShopHub
                </h1>
                <button style={styles.backBtn} onClick={() => navigate('/home')}>
                    ← Continue Shopping
                </button>
            </nav>

            <div style={styles.content}>
                <h2 style={styles.pageTitle}>📦 My Orders</h2>

                {message && (
                    <div style={messageType === 'success' ? styles.toast : styles.toastError}>
                        {message}
                    </div>
                )}

                {loading ? (
                    <div style={styles.centerBox}>
                        <p>⏳ Loading your orders...</p>
                    </div>
                ) : orders.length === 0 ? (
                    <div style={styles.emptyBox}>
                        <p style={styles.emptyIcon}>📦</p>
                        <h3 style={styles.emptyTitle}>No orders yet!</h3>
                        <p style={styles.emptyText}>You haven't placed any orders yet</p>
                        <button style={styles.shopBtn} onClick={() => navigate('/home')}>
                            Start Shopping →
                        </button>
                    </div>
                ) : (
                    <div style={styles.ordersList}>
                        {orders.map(order => {
                            const status = statusColors[order.status] || statusColors.PENDING;
                            return (
                                <div key={order.orderId} style={styles.orderCard}>

                                    {/* ORDER HEADER */}
                                    <div style={styles.orderHeader}>
                                        <div>
                                            <p style={styles.orderId}>Order #{order.orderId}</p>
                                            <p style={styles.orderDate}>
                                                Placed on {formatDate(order.createdAt)}
                                            </p>
                                        </div>
                                        <div style={styles.headerRight}>
                                            <span style={{
                                                ...styles.statusBadge,
                                                backgroundColor: status.bg,
                                                color: status.color
                                            }}>
                                                {status.label}
                                            </span>
                                            <p style={styles.orderTotal}>
                                                ₹{order.totalAmount}
                                            </p>
                                        </div>
                                    </div>

                                    {/* ORDER ITEMS */}
                                    <div style={styles.orderItems}>
                                        {order.orderItems?.map(item => (
                                            <div key={item.orderItemId} style={styles.orderItem}>
                                                <img
                                                    src={item.product?.imageUrl ||
                                                        'https://via.placeholder.com/80'}
                                                    alt={item.product?.name}
                                                    style={styles.itemImg}
                                                />
                                                <div style={styles.itemInfo}>
                                                    <p style={styles.itemName}>
                                                        {item.product?.name}
                                                    </p>
                                                    <p style={styles.itemMeta}>
                                                        Qty: {item.quantity} × ₹{item.price}
                                                    </p>
                                                    <p style={styles.sellerName}>
                                                        Sold by: {item.seller?.name}
                                                    </p>
                                                </div>
                                                <div style={styles.itemRight}>
                                                    <p style={styles.itemTotal}>
                                                        ₹{(item.price * item.quantity).toFixed(2)}
                                                    </p>
                                                    {(() => {
                                                        const s = statusColors[item.itemStatus]
                                                            || statusColors.PENDING;
                                                        return (
                                                            <span style={{
                                                                ...styles.itemStatus,
                                                                backgroundColor: s.bg,
                                                                color: s.color
                                                            }}>
                                                                {s.label}
                                                            </span>
                                                        );
                                                    })()}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* ORDER FOOTER */}
                                    <div style={styles.orderFooter}>
                                        <div style={styles.addressBox}>
                                            <span style={styles.addressLabel}>
                                                📍 Delivery Address:
                                            </span>
                                            <span style={styles.addressText}>
                                                {order.shippingAddress}
                                            </span>
                                        </div>
                                        {order.status === 'PENDING' && (
                                            <button
                                                style={styles.cancelBtn}
                                                onClick={() => handleCancelOrder(order.orderId)}>
                                                ❌ Cancel Order
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

const styles = {
    page: { minHeight: '100vh', backgroundColor: C.light, fontFamily: 'Segoe UI, sans-serif' },
    navbar: {
        backgroundColor: C.dark, padding: '0 32px', height: '64px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: '0 2px 16px rgba(0,0,0,0.2)', position: 'sticky', top: 0, zIndex: 100
    },
    logo: { fontSize: '22px', fontWeight: 'bold', color: C.orange, margin: 0, cursor: 'pointer' },
    backBtn: {
        padding: '8px 18px', backgroundColor: 'transparent',
        color: 'white', border: '1px solid rgba(255,255,255,0.3)',
        borderRadius: '8px', cursor: 'pointer', fontSize: '14px'
    },
    content: { padding: '32px', maxWidth: '900px', margin: '0 auto' },
    pageTitle: { fontSize: '26px', fontWeight: 'bold', color: C.dark, marginBottom: '24px' },
    centerBox: { textAlign: 'center', padding: '80px', color: C.gray, fontSize: '18px' },
    toast: {
        backgroundColor: C.green, color: 'white',
        padding: '14px 24px', borderRadius: '12px',
        marginBottom: '20px', fontSize: '14px', fontWeight: '600'
    },
    toastError: {
        backgroundColor: C.red, color: 'white',
        padding: '14px 24px', borderRadius: '12px',
        marginBottom: '20px', fontSize: '14px', fontWeight: '600'
    },
    emptyBox: {
        textAlign: 'center', padding: '80px',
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
    ordersList: { display: 'flex', flexDirection: 'column', gap: '20px' },
    orderCard: {
        backgroundColor: C.white, borderRadius: '16px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'hidden'
    },
    orderHeader: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '16px 20px', backgroundColor: '#F8FAFC',
        borderBottom: `1px solid ${C.border}`
    },
    orderId: { fontSize: '15px', fontWeight: 'bold', color: C.dark, margin: 0 },
    orderDate: { fontSize: '13px', color: C.gray, margin: '4px 0 0' },
    headerRight: { textAlign: 'right' },
    statusBadge: {
        display: 'inline-block', padding: '4px 12px',
        borderRadius: '20px', fontSize: '13px', fontWeight: '600'
    },
    orderTotal: { fontSize: '18px', fontWeight: 'bold', color: C.dark, margin: '6px 0 0' },
    orderItems: { padding: '8px 0' },
    orderItem: {
        display: 'flex', gap: '16px', alignItems: 'center',
        padding: '16px 20px', borderBottom: `1px solid ${C.border}`
    },
    itemImg: {
        width: '80px', height: '80px', objectFit: 'cover',
        borderRadius: '10px', border: `1px solid ${C.border}`
    },
    itemInfo: { flex: 1 },
    itemName: { fontSize: '15px', fontWeight: 'bold', color: C.dark, margin: '0 0 4px' },
    itemMeta: { fontSize: '13px', color: C.gray, margin: '0 0 4px' },
    sellerName: { fontSize: '12px', color: C.orange, fontWeight: '600', margin: 0 },
    itemRight: { textAlign: 'right' },
    itemTotal: { fontSize: '16px', fontWeight: 'bold', color: C.dark, margin: '0 0 6px' },
    itemStatus: {
        display: 'inline-block', padding: '3px 10px',
        borderRadius: '20px', fontSize: '12px', fontWeight: '600'
    },
    orderFooter: {
        padding: '14px 20px', backgroundColor: '#FAFAFA',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
    },
    addressBox: { display: 'flex', gap: '8px', alignItems: 'flex-start', flex: 1 },
    addressLabel: { fontSize: '13px', fontWeight: '600', color: C.gray, whiteSpace: 'nowrap' },
    addressText: { fontSize: '13px', color: C.gray },
    cancelBtn: {
        padding: '8px 20px', backgroundColor: '#FEE2E2',
        color: C.red, border: `1px solid #FECACA`,
        borderRadius: '8px', cursor: 'pointer',
        fontSize: '14px', fontWeight: '600', whiteSpace: 'nowrap', marginLeft: '16px'
    }
};

export default Orders;