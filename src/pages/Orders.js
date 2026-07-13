import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getOrdersByBuyer, cancelOrder } from '../services/api';

const C = {
    orange: '#F97316', dark: '#1E293B', gray: '#64748B',
    light: '#F1F5F9', white: '#FFFFFF', border: '#E2E8F0',
    green: '#16A34A', red: '#DC2626'
};

const statusSteps = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];

const statusColors = {
    PENDING:   { bg: '#FEF9C3', color: '#854D0E', label: '⏳ Pending' },
    CONFIRMED: { bg: '#DBEAFE', color: '#1E40AF', label: '✅ Confirmed' },
    SHIPPED:   { bg: '#F3E8FF', color: '#6B21A8', label: '🚚 Shipped' },
    DELIVERED: { bg: '#DCFCE7', color: '#15803D', label: '📦 Delivered' },
    CANCELLED: { bg: '#FEE2E2', color: '#DC2626', label: '❌ Cancelled' },
};

const stepIcons  = { PENDING: '🕐', CONFIRMED: '✅', SHIPPED: '🚚', DELIVERED: '📦' };
const stepLabels = { PENDING: 'Placed', CONFIRMED: 'Confirmed', SHIPPED: 'Shipped', DELIVERED: 'Delivered' };

const Orders = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('success');
    const [expandedOrder, setExpandedOrder] = useState(null);

    useEffect(() => {
        if (!user) { navigate('/login'); return; }
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await getOrdersByBuyer(user.userId);
            setOrders(res.data);
        } catch { console.error('Error fetching orders'); }
        setLoading(false);
    };

    const showMsg = (msg, type = 'success') => {
        setMessage(msg); setMessageType(type);
        setTimeout(() => setMessage(''), 3000);
    };

    const handleCancel = async (orderId) => {
        if (!window.confirm('Cancel this order?')) return;
        try {
            const res = await cancelOrder(orderId);
            showMsg('✅ ' + res.data);
            fetchOrders();
        } catch { showMsg('❌ Failed to cancel.', 'error'); }
    };

    const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric'
    }) : '';

    const getStepIndex = (status) => statusSteps.indexOf(status);

    return (
        <div style={s.page}>
            {/* NAVBAR */}
            <nav style={s.navbar}>
                <h1 style={s.logo} onClick={() => navigate('/home')}>🛒 ShopHub</h1>
                <button style={s.backBtn} onClick={() => navigate('/home')}>
                    ← Shop More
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
                <h2 style={s.pageTitle}>📦 My Orders</h2>

                {loading ? (
                    <div style={s.center}>
                        <div style={s.spinner} />
                        <p style={s.loadingText}>Loading your orders...</p>
                    </div>
                ) : orders.length === 0 ? (
                    <div style={s.emptyBox}>
                        <p style={s.emptyIcon}>📦</p>
                        <h3 style={s.emptyTitle}>No orders yet!</h3>
                        <p style={s.emptyText}>You haven't placed any orders</p>
                        <button style={s.shopBtn} onClick={() => navigate('/home')}>
                            Start Shopping →
                        </button>
                    </div>
                ) : (
                    <div style={s.ordersList}>
                        {orders.map(order => {
                            const status = statusColors[order.status] || statusColors.PENDING;
                            const stepIdx = getStepIndex(order.status);
                            const isCancelled = order.status === 'CANCELLED';
                            const isExpanded = expandedOrder === order.orderId;

                            return (
                                <div key={order.orderId} style={s.orderCard}>

                                    {/* HEADER */}
                                    <div style={s.orderHeader}
                                        onClick={() => setExpandedOrder(isExpanded ? null : order.orderId)}>
                                        <div style={s.headerLeft}>
                                            <p style={s.orderId}>Order #{order.orderId}</p>
                                            <p style={s.orderDate}>📅 {formatDate(order.createdAt)}</p>
                                        </div>
                                        <div style={s.headerRight}>
                                            <span style={{
                                                ...s.statusBadge,
                                                backgroundColor: status.bg,
                                                color: status.color
                                            }}>
                                                {status.label}
                                            </span>
                                            <p style={s.orderTotal}>₹{order.totalAmount}</p>
                                            {order.paymentMethod === 'COD' && (
                                                <span style={s.codBadge}>💵 COD</span>
                                            )}
                                        </div>
                                        <span style={s.expandIcon}>{isExpanded ? '▲' : '▼'}</span>
                                    </div>

                                    {/* TRACKING TIMELINE */}
                                    {!isCancelled && (
                                        <div style={s.timeline}>
                                            {statusSteps.map((step, i) => {
                                                const done = i <= stepIdx;
                                                const active = i === stepIdx;
                                                return (
                                                    <React.Fragment key={step}>
                                                        <div style={s.timelineStep}>
                                                            <div style={{
                                                                ...s.stepCircle,
                                                                backgroundColor: done ? C.orange : C.border,
                                                                boxShadow: active ? `0 0 0 4px rgba(249,115,22,0.2)` : 'none'
                                                            }}>
                                                                <span style={{ fontSize: '13px' }}>
                                                                    {stepIcons[step]}
                                                                </span>
                                                            </div>
                                                            <p style={{
                                                                ...s.stepLabel,
                                                                color: done ? C.orange : C.gray,
                                                                fontWeight: done ? '700' : '400'
                                                            }}>
                                                                {stepLabels[step]}
                                                            </p>
                                                        </div>
                                                        {i < statusSteps.length - 1 && (
                                                            <div style={{
                                                                ...s.stepLine,
                                                                backgroundColor: i < stepIdx ? C.orange : C.border
                                                            }} />
                                                        )}
                                                    </React.Fragment>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {isCancelled && (
                                        <div style={s.cancelledBanner}>
                                            ❌ This order was cancelled
                                        </div>
                                    )}

                                    {/* ORDER ITEMS — always show first item, expand for rest */}
                                    <div style={s.itemsWrap}>
                                        {(isExpanded
                                            ? order.orderItems
                                            : order.orderItems?.slice(0, 1)
                                        )?.map(item => (
                                            <div key={item.orderItemId} style={s.orderItem}>
                                                <img
                                                    src={item.product?.imageUrl || 'https://via.placeholder.com/70'}
                                                    alt={item.product?.name}
                                                    style={s.itemImg}
                                                />
                                                <div style={s.itemInfo}>
                                                    <p style={s.itemName}>{item.product?.name}</p>
                                                    <p style={s.itemMeta}>
                                                        Qty: {item.quantity} × ₹{item.price}
                                                    </p>
                                                    <p style={s.itemSeller}>🏪 {item.seller?.name}</p>
                                                </div>
                                                <div style={s.itemRight}>
                                                    <p style={s.itemTotal}>
                                                        ₹{(item.price * item.quantity).toFixed(2)}
                                                    </p>
                                                    {(() => {
                                                        const st = statusColors[item.itemStatus] || statusColors.PENDING;
                                                        return (
                                                            <span style={{
                                                                ...s.itemStatusBadge,
                                                                backgroundColor: st.bg,
                                                                color: st.color
                                                            }}>
                                                                {st.label}
                                                            </span>
                                                        );
                                                    })()}
                                                </div>
                                            </div>
                                        ))}

                                        {!isExpanded && order.orderItems?.length > 1 && (
                                            <div style={s.moreItems}
                                                onClick={() => setExpandedOrder(order.orderId)}>
                                                +{order.orderItems.length - 1} more item(s) — tap to expand
                                            </div>
                                        )}
                                    </div>

                                    {/* FOOTER */}
                                    <div style={s.orderFooter}>
                                        <div style={s.addressBox}>
                                            <span style={s.addressLabel}>📍 </span>
                                            <span style={s.addressText}>{order.shippingAddress}</span>
                                        </div>
                                        {order.status === 'PENDING' && (
                                            <button style={s.cancelBtn}
                                                onClick={() => handleCancel(order.orderId)}>
                                                ❌ Cancel
                                            </button>
                                        )}
                                    </div>

                                    {/* PRICE BREAKDOWN (expanded) */}
                                    {isExpanded && (
                                        <div style={s.priceBreakdown}>
                                            <div style={s.breakdownRow}>
                                                <span>Subtotal</span>
                                                <span>₹{order.orderItems?.reduce((s, i) => s + i.price * i.quantity, 0).toFixed(2)}</span>
                                            </div>
                                            {order.gstAmount > 0 && (
                                                <div style={s.breakdownRow}>
                                                    <span>GST</span>
                                                    <span>₹{Number(order.gstAmount).toFixed(2)}</span>
                                                </div>
                                            )}
                                            {order.deliveryCharge >= 0 && (
                                                <div style={s.breakdownRow}>
                                                    <span>Delivery</span>
                                                    <span style={{ color: order.deliveryCharge === 0 ? C.green : C.dark }}>
                                                        {order.deliveryCharge === 0 ? 'FREE' : `₹${order.deliveryCharge}`}
                                                    </span>
                                                </div>
                                            )}
                                            {order.codFee > 0 && (
                                                <div style={s.breakdownRow}>
                                                    <span>COD Fee</span>
                                                    <span>₹{Number(order.codFee).toFixed(2)}</span>
                                                </div>
                                            )}
                                            <div style={{ ...s.breakdownRow, ...s.breakdownTotal }}>
                                                <span>Total Paid</span>
                                                <span style={{ color: C.orange }}>₹{order.totalAmount}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

const s = {
    page: { minHeight: '100vh', backgroundColor: C.light, fontFamily: 'Segoe UI, sans-serif' },
    navbar: {
        backgroundColor: C.dark, padding: '0 20px', height: '60px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: '0 2px 16px rgba(0,0,0,0.2)', position: 'sticky', top: 0, zIndex: 100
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
    content: { padding: '20px 16px', maxWidth: '900px', margin: '0 auto' },
    pageTitle: { fontSize: '22px', fontWeight: 'bold', color: C.dark, marginBottom: '20px' },
    center: { textAlign: 'center', padding: '60px 20px' },
    spinner: {
        width: '36px', height: '36px', border: `3px solid ${C.border}`,
        borderTop: `3px solid ${C.orange}`, borderRadius: '50%',
        margin: '0 auto 16px', animation: 'spin 0.8s linear infinite'
    },
    loadingText: { color: C.gray, fontSize: '14px' },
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
    ordersList: { display: 'flex', flexDirection: 'column', gap: '16px' },
    orderCard: {
        backgroundColor: C.white, borderRadius: '16px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        overflow: 'hidden', border: `1px solid ${C.border}`
    },
    orderHeader: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '14px 16px', backgroundColor: '#F8FAFC',
        borderBottom: `1px solid ${C.border}`, cursor: 'pointer',
        gap: '12px', flexWrap: 'wrap'
    },
    headerLeft: { flex: 1, minWidth: '120px' },
    orderId: { fontSize: '14px', fontWeight: 'bold', color: C.dark, margin: 0 },
    orderDate: { fontSize: '12px', color: C.gray, margin: '3px 0 0' },
    headerRight: { textAlign: 'right' },
    statusBadge: {
        display: 'inline-block', padding: '4px 10px',
        borderRadius: '20px', fontSize: '12px', fontWeight: '600'
    },
    orderTotal: { fontSize: '16px', fontWeight: 'bold', color: C.dark, margin: '5px 0 0' },
    codBadge: {
        display: 'inline-block', fontSize: '11px',
        backgroundColor: '#FEF9C3', color: '#854D0E',
        padding: '2px 8px', borderRadius: '20px',
        fontWeight: '600', marginTop: '4px'
    },
    expandIcon: { fontSize: '12px', color: C.gray, flexShrink: 0 },

    // Timeline
    timeline: {
        display: 'flex', alignItems: 'center',
        padding: '16px 20px', borderBottom: `1px solid ${C.border}`,
        overflowX: 'auto'
    },
    timelineStep: {
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: '6px', flexShrink: 0
    },
    stepCircle: {
        width: '36px', height: '36px', borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 0.3s', flexShrink: 0
    },
    stepLabel: { fontSize: '10px', textAlign: 'center', margin: 0, whiteSpace: 'nowrap' },
    stepLine: {
        flex: 1, height: '3px', minWidth: '20px',
        margin: '0 4px', marginBottom: '20px', transition: 'background 0.3s'
    },

    cancelledBanner: {
        backgroundColor: '#FEE2E2', color: C.red,
        padding: '10px 16px', fontSize: '13px', fontWeight: '600',
        borderBottom: `1px solid #FECACA`
    },

    // Items
    itemsWrap: { padding: '4px 0' },
    orderItem: {
        display: 'flex', gap: '12px', alignItems: 'center',
        padding: '12px 16px', borderBottom: `1px solid ${C.border}`,
        flexWrap: 'wrap'
    },
    itemImg: {
        width: '68px', height: '68px', objectFit: 'cover',
        borderRadius: '10px', border: `1px solid ${C.border}`, flexShrink: 0
    },
    itemInfo: { flex: 1, minWidth: '120px' },
    itemName: { fontSize: '14px', fontWeight: 'bold', color: C.dark, margin: '0 0 3px' },
    itemMeta: { fontSize: '12px', color: C.gray, margin: '0 0 3px' },
    itemSeller: { fontSize: '11px', color: C.orange, fontWeight: '600', margin: 0 },
    itemRight: { textAlign: 'right', flexShrink: 0 },
    itemTotal: { fontSize: '15px', fontWeight: 'bold', color: C.dark, margin: '0 0 5px' },
    itemStatusBadge: {
        display: 'inline-block', padding: '3px 9px',
        borderRadius: '20px', fontSize: '11px', fontWeight: '600'
    },
    moreItems: {
        padding: '10px 16px', fontSize: '13px', color: C.orange,
        fontWeight: '600', cursor: 'pointer', textAlign: 'center',
        backgroundColor: '#FFF7ED', borderBottom: `1px solid ${C.border}`
    },

    // Footer
    orderFooter: {
        padding: '12px 16px', backgroundColor: '#FAFAFA',
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', flexWrap: 'wrap', gap: '10px'
    },
    addressBox: { display: 'flex', gap: '4px', flex: 1, minWidth: '160px' },
    addressLabel: { fontSize: '12px', fontWeight: '600', color: C.gray, flexShrink: 0 },
    addressText: { fontSize: '12px', color: C.gray },
    cancelBtn: {
        padding: '7px 16px', backgroundColor: '#FEE2E2',
        color: C.red, border: `1px solid #FECACA`,
        borderRadius: '8px', cursor: 'pointer',
        fontSize: '13px', fontWeight: '600', whiteSpace: 'nowrap'
    },

    // Price breakdown
    priceBreakdown: {
        padding: '14px 16px', backgroundColor: '#F8FAFC',
        borderTop: `1px solid ${C.border}`
    },
    breakdownRow: {
        display: 'flex', justifyContent: 'space-between',
        fontSize: '13px', color: C.gray, marginBottom: '6px'
    },
    breakdownTotal: {
        fontSize: '14px', fontWeight: 'bold', color: C.dark,
        paddingTop: '10px', marginTop: '6px',
        borderTop: `1px solid ${C.border}`
    }
};

export default Orders;