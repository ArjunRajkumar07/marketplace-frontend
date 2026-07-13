import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    getPendingSellers, approveSeller,
    rejectSeller, getAllOrders,
    getAllUsers, getPlatformStats,
    getPendingProducts, approveProduct, rejectProduct_product,
    getAllReports, removeSeller
} from '../services/api';

const C = {
    orange: '#F97316', dark: '#1E293B',
    gray: '#64748B', light: '#F8FAFC',
    white: '#FFFFFF', border: '#E2E8F0',
    green: '#16A34A', red: '#DC2626'
};

const AdminPanel = () => {
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('overview');
    const [pendingSellers, setPendingSellers] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [allOrders, setAllOrders] = useState([]);
    const [stats, setStats] = useState('');
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('success');
    const [viewingProof, setViewingProof] = useState(null);
    const [pendingProducts, setPendingProducts] = useState([]);
    const [reports, setReports] = useState([]);

    // Block back button
    useEffect(() => {
        window.history.pushState(null, '', window.location.href);
        window.onpopstate = () => {
            window.history.pushState(null, '', window.location.href);
        };
        return () => {
            window.onpopstate = null;
        };
    }, []);

    // Auth check
    useEffect(() => {
        const storedUser = JSON.parse(localStorage.getItem('user'));
        if (!storedUser || storedUser.role !== 'ADMIN') {
            navigate('/login');
            return;
        }
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [sellersRes, usersRes, ordersRes, statsRes, productsRes, reportsRes] = await Promise.all([
                getPendingSellers(),
                getAllUsers(),
                getAllOrders(),
                getPlatformStats(),
                getPendingProducts(),
                getAllReports()
            ]);
            setPendingSellers(sellersRes.data);
            setAllUsers(usersRes.data);
            setAllOrders(ordersRes.data);
            setStats(statsRes.data);
            setPendingProducts(productsRes.data);
            setReports(reportsRes.data);
        } catch (err) {
            console.error('Error fetching admin data');
        }
        setLoading(false);
    };

    const showMsg = (msg, type = 'success') => {
        setMessage(msg);
        setMessageType(type);
        setTimeout(() => setMessage(''), 3000);
    };

    const handleApprove = async (sellerId) => {
        try {
            await approveSeller(sellerId);
            showMsg('✅ Seller approved successfully!');
            fetchData();
        } catch (err) {
            showMsg('❌ Failed to approve seller.', 'error');
        }
    };

    const handleReject = async (sellerId) => {
        try {
            await rejectSeller(sellerId);
            showMsg('✅ Seller rejected.');
            fetchData();
        } catch (err) {
            showMsg('❌ Failed to reject seller.', 'error');
        }
    };

    const handleApproveProduct = async (productId) => {
        try {
            await approveProduct(productId);
            showMsg('✅ Product approved successfully!');
            fetchData();
        } catch (err) {
            showMsg('❌ Failed to approve product.', 'error');
        }
    };

    const handleRejectProduct = async (productId) => {
        try {
            await rejectProduct_product(productId);
            showMsg('✅ Product rejected.');
            fetchData();
        } catch (err) {
            showMsg('❌ Failed to reject product.', 'error');
        }
    };

    const handleRemoveSeller = async (sellerId) => {
        if (!window.confirm('Are you sure you want to remove this seller?')) return;
        try {
            await removeSeller(sellerId);
            showMsg('✅ Seller removed successfully!');
            fetchData();
        } catch (err) {
            showMsg('❌ Failed to remove seller.', 'error');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const parseStats = (statsStr) => {
        if (!statsStr) return {};
        const parts = statsStr.split('|');
        const result = {};
        parts.forEach(part => {
            const [key, value] = part.split(':');
            if (key && value) result[key.trim()] = value.trim();
        });
        return result;
    };

    const statsObj = parseStats(stats);

    const tabs = [
        { id: 'overview', label: '📊 Overview' },
        { id: 'sellers', label: `🏪 Pending Sellers (${pendingSellers.length})` },
        { id: 'products', label: `📦 Pending Products (${pendingProducts.length})` },
        { id: 'users', label: `👥 All Users (${allUsers.length})` },
        { id: 'orders', label: `🛒 All Orders (${allOrders.length})` },
        { id: 'reports', label: `🚨 Reports (${reports.length})` },
    ];

    const statusColors = {
        PENDING:   { bg: '#FEF9C3', color: '#854D0E' },
        CONFIRMED: { bg: '#DBEAFE', color: '#1E40AF' },
        SHIPPED:   { bg: '#F3E8FF', color: '#6B21A8' },
        DELIVERED: { bg: '#DCFCE7', color: '#15803D' },
        CANCELLED: { bg: '#FEE2E2', color: '#DC2626' },
    };

    return (
        <div style={styles.page}>

            {/* NAVBAR */}
            <nav style={styles.navbar}>
                <h1 style={styles.logo}>🛒 ShopHub — Admin</h1>
                <div style={styles.navRight}>
                    <div style={styles.adminBadge}>👑 Admin Panel</div>
                    <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
                </div>
            </nav>

            {/* TOAST */}
            {message && (
                <div style={messageType === 'success' ? styles.toast : styles.toastError}>
                    {message}
                </div>
            )}

            {/* ID PROOF LIGHTBOX */}
            {viewingProof && (
                <div style={styles.lightboxOverlay} onClick={() => setViewingProof(null)}>
                    <div style={styles.lightboxBox} onClick={e => e.stopPropagation()}>
                        <div style={styles.lightboxHeader}>
                            <h3 style={styles.lightboxTitle}>🪪 ID Proof — {viewingProof.name}</h3>
                            <button style={styles.lightboxClose}
                                onClick={() => setViewingProof(null)}>✕</button>
                        </div>
                        <div style={styles.lightboxBadgeRow}>
                            <span style={styles.idTypeBadge}>
                                {viewingProof.idProofType || 'ID Proof'}
                            </span>
                        </div>
                        <img src={viewingProof.idProofUrl} alt="ID Proof"
                            style={styles.lightboxImg} />
                        <div style={styles.lightboxActions}>
                            <button style={styles.approveBtn}
                                onClick={() => { handleApprove(viewingProof.userId); setViewingProof(null); }}>
                                ✅ Approve Seller
                            </button>
                            <button style={styles.rejectBtn}
                                onClick={() => { handleReject(viewingProof.userId); setViewingProof(null); }}>
                                ❌ Reject Seller
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div style={styles.content}>

                {/* STATS CARDS */}
                <div style={styles.statsRow}>
                    {[
                        ['👥', 'Total Users', statsObj['Total Users'] || '0', '#EFF6FF', '#1D4ED8'],
                        ['🏪', 'Sellers', statsObj['Sellers'] || '0', '#FFF7ED', C.orange],
                        ['🛒', 'Buyers', statsObj['Buyers'] || '0', '#F0FDF4', C.green],
                        ['📦', 'Orders', statsObj['Orders'] || '0', '#F5F3FF', '#7C3AED'],
                        ['🔲', 'Products', statsObj['Products'] || '0', '#FEF9C3', '#854D0E'],
                    ].map(([icon, label, value, bg, color]) => (
                        <div key={label} style={{ ...styles.statCard, backgroundColor: bg }}>
                            <span style={styles.statIcon}>{icon}</span>
                            <div>
                                <p style={{ ...styles.statValue, color }}>{value}</p>
                                <p style={styles.statLabel}>{label}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* TABS */}
                <div style={styles.tabRow}>
                    {tabs.map(tab => (
                        <button key={tab.id}
                            style={activeTab === tab.id ? styles.tabActive : styles.tab}
                            onClick={() => setActiveTab(tab.id)}>
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* OVERVIEW TAB */}
                {activeTab === 'overview' && (
                    <div style={styles.overviewGrid}>
                        <div style={styles.overviewCard}>
                            <h3 style={styles.overviewTitle}>🏪 Pending Seller Approvals</h3>
                            {pendingSellers.length === 0 ? (
                                <p style={styles.overviewEmpty}>✅ No pending approvals</p>
                            ) : (
                                <p style={styles.overviewAlert}>
                                    ⚠️ {pendingSellers.length} seller(s) waiting for approval
                                </p>
                            )}
                            <button style={styles.viewBtn} onClick={() => setActiveTab('sellers')}>
                                View All →
                            </button>
                        </div>
                        <div style={styles.overviewCard}>
                            <h3 style={styles.overviewTitle}>📦 Pending Product Approvals</h3>
                            {pendingProducts.length === 0 ? (
                                <p style={styles.overviewEmpty}>✅ No pending products</p>
                            ) : (
                                <p style={styles.overviewAlert}>
                                    ⚠️ {pendingProducts.length} product(s) waiting for approval
                                </p>
                            )}
                            <button style={styles.viewBtn} onClick={() => setActiveTab('products')}>
                                View All →
                            </button>
                        </div>
                        <div style={styles.overviewCard}>
                            <h3 style={styles.overviewTitle}>👥 Platform Users</h3>
                            <p style={styles.overviewStat}>{allUsers.length} registered users</p>
                            <button style={styles.viewBtn} onClick={() => setActiveTab('users')}>
                                View All →
                            </button>
                        </div>
                    </div>
                )}

                {/* PENDING SELLERS TAB */}
                {activeTab === 'sellers' && (
                    <div>
                        <h2 style={styles.tabTitle}>Pending Seller Approvals</h2>
                        {loading ? (
                            <p style={styles.loadingText}>⏳ Loading...</p>
                        ) : pendingSellers.length === 0 ? (
                            <div style={styles.emptyBox}>
                                <p style={styles.emptyIcon}>✅</p>
                                <p style={styles.emptyText}>No pending seller approvals!</p>
                            </div>
                        ) : (
                            <div style={styles.sellersList}>
                                {pendingSellers.map(seller => (
                                    <div key={seller.userId} style={styles.sellerCard}>
                                        <div style={styles.sellerAvatar}>🏪</div>
                                        <div style={styles.sellerInfo}>
                                            <h3 style={styles.sellerName}>{seller.name}</h3>
                                            <p style={styles.sellerEmail}>{seller.email}</p>
                                            <p style={styles.sellerPhone}>📞 {seller.phone}</p>
                                            {seller.idProofType && (
                                                <span style={styles.idTypeBadge}>
                                                    🪪 {seller.idProofType}
                                                </span>
                                            )}
                                        </div>
                                        <div style={styles.idProofSection}>
                                            {seller.idProofUrl ? (
                                                <div style={styles.idProofThumbBox}>
                                                    <img src={seller.idProofUrl} alt="ID Proof"
                                                        style={styles.idProofThumb} />
                                                    <button style={styles.viewProofBtn}
                                                        onClick={() => setViewingProof(seller)}>
                                                        🔍 View ID Proof
                                                    </button>
                                                </div>
                                            ) : (
                                                <div style={styles.noProofBox}>
                                                    <p style={styles.noProofText}>⚠️ No ID proof uploaded</p>
                                                </div>
                                            )}
                                        </div>
                                        <div style={styles.sellerBadge}>
                                            <span style={styles.pendingBadge}>⏳ Pending</span>
                                        </div>
                                        <div style={styles.sellerActions}>
                                            <button style={styles.approveBtn}
                                                onClick={() => handleApprove(seller.userId)}>
                                                ✅ Approve
                                            </button>
                                            <button style={styles.rejectBtn}
                                                onClick={() => handleReject(seller.userId)}>
                                                ❌ Reject
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* PENDING PRODUCTS TAB */}
                {activeTab === 'products' && (
                    <div>
                        <h2 style={styles.tabTitle}>Pending Product Approvals</h2>
                        {loading ? (
                            <p style={styles.loadingText}>⏳ Loading...</p>
                        ) : pendingProducts.length === 0 ? (
                            <div style={styles.emptyBox}>
                                <p style={styles.emptyIcon}>✅</p>
                                <p style={styles.emptyText}>No pending product approvals!</p>
                            </div>
                        ) : (
                            <div style={styles.sellersList}>
                                {pendingProducts.map(product => (
                                    <div key={product.productId} style={styles.sellerCard}>
                                        {product.imageUrl ? (
                                            <img src={product.imageUrl} alt={product.name}
                                                style={styles.productThumb} />
                                        ) : (
                                            <div style={styles.productThumbEmpty}>📦</div>
                                        )}
                                        <div style={styles.sellerInfo}>
                                            <h3 style={styles.sellerName}>{product.name}</h3>
                                            <p style={styles.sellerEmail}>
                                                💰 ₹{product.price} &nbsp;|&nbsp;
                                                📦 Stock: {product.stock}
                                            </p>
                                            <p style={styles.sellerPhone}>
                                                🏪 Seller: {product.seller?.name}
                                            </p>
                                            {product.description && (
                                                <p style={styles.productDesc}>
                                                    {product.description.substring(0, 80)}...
                                                </p>
                                            )}
                                        </div>
                                        <div style={styles.sellerBadge}>
                                            <span style={styles.pendingBadge}>⏳ Pending</span>
                                        </div>
                                        <div style={styles.sellerActions}>
                                            <button style={styles.approveBtn}
                                                onClick={() => handleApproveProduct(product.productId)}>
                                                ✅ Approve
                                            </button>
                                            <button style={styles.rejectBtn}
                                                onClick={() => handleRejectProduct(product.productId)}>
                                                ❌ Reject
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* ALL USERS TAB */}
                {activeTab === 'users' && (
                    <div>
                        <h2 style={styles.tabTitle}>All Users</h2>
                        {loading ? (
                            <p style={styles.loadingText}>⏳ Loading...</p>
                        ) : (
                            <div style={styles.tableWrapper}>
                                <table style={styles.table}>
                                    <thead>
                                        <tr style={styles.tableHeader}>
                                            <th style={styles.th}>ID</th>
                                            <th style={styles.th}>Name</th>
                                            <th style={styles.th}>Email</th>
                                            <th style={styles.th}>Phone</th>
                                            <th style={styles.th}>Role</th>
                                            <th style={styles.th}>Verified</th>
                                            <th style={styles.th}>Approved</th>
                                            <th style={styles.th}>ID Proof</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allUsers.map((u, i) => (
                                            <tr key={u.userId}
                                                style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                                                <td style={styles.td}>{u.userId}</td>
                                                <td style={styles.td}>{u.name}</td>
                                                <td style={styles.td}>{u.email}</td>
                                                <td style={styles.td}>{u.phone || '—'}</td>
                                                <td style={styles.td}>
                                                    <span style={
                                                        u.role === 'ADMIN' ? styles.roleAdmin :
                                                        u.role === 'SELLER' ? styles.roleSeller :
                                                        styles.roleBuyer
                                                    }>
                                                        {u.role}
                                                    </span>
                                                </td>
                                                <td style={styles.td}>{u.isVerified ? '✅' : '❌'}</td>
                                                <td style={styles.td}>{u.isApproved ? '✅' : '❌'}</td>
                                                <td style={styles.td}>
                                                    {u.idProofUrl ? (
                                                        <button style={styles.viewProofBtn}
                                                            onClick={() => setViewingProof(u)}>
                                                            🔍 View
                                                        </button>
                                                    ) : '—'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* ALL ORDERS TAB */}
                {activeTab === 'orders' && (
                    <div>
                        <h2 style={styles.tabTitle}>All Orders</h2>
                        {loading ? (
                            <p style={styles.loadingText}>⏳ Loading...</p>
                        ) : allOrders.length === 0 ? (
                            <div style={styles.emptyBox}>
                                <p style={styles.emptyIcon}>🛒</p>
                                <p style={styles.emptyText}>No orders yet.</p>
                            </div>
                        ) : (
                            <div style={styles.tableWrapper}>
                                <table style={styles.table}>
                                    <thead>
                                        <tr style={styles.tableHeader}>
                                            <th style={styles.th}>Order ID</th>
                                            <th style={styles.th}>Buyer</th>
                                            <th style={styles.th}>Amount</th>
                                            <th style={styles.th}>Status</th>
                                            <th style={styles.th}>Date</th>
                                            <th style={styles.th}>Address</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allOrders.map((order, i) => {
                                            const s = statusColors[order.status] || statusColors.PENDING;
                                            return (
                                                <tr key={order.orderId}
                                                    style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                                                    <td style={styles.td}>#{order.orderId}</td>
                                                    <td style={styles.td}>{order.buyer?.name}</td>
                                                    <td style={styles.td}>₹{order.totalAmount}</td>
                                                    <td style={styles.td}>
                                                        <span style={{
                                                            ...styles.statusBadge,
                                                            backgroundColor: s.bg,
                                                            color: s.color
                                                        }}>
                                                            {order.status}
                                                        </span>
                                                    </td>
                                                    <td style={styles.td}>
                                                        {new Date(order.createdAt).toLocaleDateString('en-IN')}
                                                    </td>
                                                    <td style={{
                                                        ...styles.td, maxWidth: '200px',
                                                        overflow: 'hidden', textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap'
                                                    }}>
                                                        {order.shippingAddress}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* REPORTS TAB */}
                {activeTab === 'reports' && (
                    <div>
                        <h2 style={styles.tabTitle}>Scam Reports from Buyers</h2>
                        {loading ? (
                            <p style={styles.loadingText}>⏳ Loading...</p>
                        ) : reports.length === 0 ? (
                            <div style={styles.emptyBox}>
                                <p style={styles.emptyIcon}>✅</p>
                                <p style={styles.emptyText}>No reports submitted yet!</p>
                            </div>
                        ) : (
                            <div style={styles.sellersList}>
                                {reports.map(report => (
                                    <div key={report.reportId} style={styles.reportCard}>
                                        <div style={styles.reportLeft}>
                                            <div style={styles.reportIcon}>🚨</div>
                                        </div>
                                        <div style={styles.reportInfo}>
                                            <h3 style={styles.reportSubject}>{report.subject}</h3>
                                            <p style={styles.reportDesc}>{report.description}</p>
                                            <div style={styles.reportMeta}>
                                                <span style={styles.reportMetaItem}>
                                                    👤 Buyer: <b>{report.buyer?.name}</b>
                                                </span>
                                                <span style={styles.reportMetaItem}>
                                                    🏪 Seller: <b>{report.seller?.name}</b>
                                                </span>
                                                <span style={styles.reportMetaItem}>
                                                    📧 {report.seller?.email}
                                                </span>
                                                <span style={styles.reportMetaItem}>
                                                    🕐 {new Date(report.createdAt).toLocaleDateString('en-IN')}
                                                </span>
                                            </div>
                                        </div>
                                        <div style={styles.reportActions}>
                                            <span style={styles.pendingBadge}>⏳ {report.status}</span>
                                            <button style={styles.removeSellerBtn}
                                                onClick={() => handleRemoveSeller(report.seller?.userId)}>
                                                🚫 Remove Seller
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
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
    logo: { fontSize: '20px', fontWeight: 'bold', color: C.orange, margin: 0 },
    navRight: { display: 'flex', alignItems: 'center', gap: '8px' },
    adminBadge: {
        padding: '8px 14px', backgroundColor: 'rgba(249,115,22,0.2)',
        borderRadius: '8px', fontSize: '13px', fontWeight: '600', color: C.orange,
        border: '1px solid rgba(249,115,22,0.3)'
    },
    logoutBtn: {
        padding: '8px 14px', backgroundColor: 'rgba(220,38,38,0.15)',
        color: '#FCA5A5', border: '1px solid rgba(220,38,38,0.3)',
        borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
    },
    toast: {
        position: 'fixed', top: '80px', right: '24px',
        backgroundColor: C.green, color: 'white',
        padding: '14px 24px', borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
        zIndex: 1000, fontSize: '14px', fontWeight: '600'
    },
    toastError: {
        position: 'fixed', top: '80px', right: '24px',
        backgroundColor: C.red, color: 'white',
        padding: '14px 24px', borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
        zIndex: 1000, fontSize: '14px', fontWeight: '600'
    },
    lightboxOverlay: {
        position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 2000
    },
    lightboxBox: {
        backgroundColor: C.white, borderRadius: '20px',
        padding: '28px', width: '520px', maxWidth: '95vw',
        boxShadow: '0 20px 60px rgba(0,0,0,0.4)'
    },
    lightboxHeader: {
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: '12px'
    },
    lightboxTitle: { fontSize: '16px', fontWeight: 'bold', color: C.dark, margin: 0 },
    lightboxClose: {
        background: 'none', border: 'none', fontSize: '20px',
        cursor: 'pointer', color: C.gray, padding: '4px 8px'
    },
    lightboxBadgeRow: { marginBottom: '14px' },
    lightboxImg: {
        width: '100%', borderRadius: '12px',
        border: `1px solid ${C.border}`, marginBottom: '20px',
        maxHeight: '360px', objectFit: 'contain'
    },
    lightboxActions: { display: 'flex', gap: '12px' },
    idProofSection: { marginRight: '16px' },
    idProofThumbBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' },
    idProofThumb: {
        width: '80px', height: '60px', objectFit: 'cover',
        borderRadius: '8px', border: `1px solid ${C.border}`
    },
    viewProofBtn: {
        padding: '5px 12px', backgroundColor: '#EFF6FF',
        color: '#1D4ED8', border: '1px solid #BFDBFE',
        borderRadius: '6px', cursor: 'pointer',
        fontSize: '12px', fontWeight: '600'
    },
    noProofBox: {
        backgroundColor: '#FEF9C3', borderRadius: '8px',
        padding: '8px 12px'
    },
    noProofText: { fontSize: '12px', color: '#854D0E', margin: 0 },
    idTypeBadge: {
        backgroundColor: '#F3E8FF', color: '#7C3AED',
        padding: '3px 10px', borderRadius: '20px',
        fontSize: '12px', fontWeight: '600', display: 'inline-block', marginTop: '4px'
    },
    productThumb: {
        width: '70px', height: '70px', objectFit: 'cover',
        borderRadius: '10px', border: `1px solid ${C.border}`
    },
    productThumbEmpty: {
        width: '70px', height: '70px', borderRadius: '10px',
        backgroundColor: '#F1F5F9', display: 'flex',
        alignItems: 'center', justifyContent: 'center', fontSize: '28px'
    },
    productDesc: { fontSize: '12px', color: C.gray, margin: '4px 0 0' },
    content: { padding: '32px', maxWidth: '1300px', margin: '0 auto' },
    statsRow: { display: 'flex', gap: '14px', marginBottom: '24px', flexWrap: 'wrap' },
    statCard: {
        flex: 1, minWidth: '160px', borderRadius: '14px', padding: '18px',
        display: 'flex', alignItems: 'center', gap: '14px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: `1px solid ${C.border}`
    },
    statIcon: { fontSize: '28px' },
    statValue: { fontSize: '26px', fontWeight: 'bold', margin: 0 },
    statLabel: { fontSize: '12px', color: C.gray, margin: '2px 0 0' },
    tabRow: { display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' },
    tab: {
        padding: '10px 18px', backgroundColor: C.white,
        border: `1px solid ${C.border}`, borderRadius: '10px',
        cursor: 'pointer', fontSize: '14px', fontWeight: '600', color: C.gray
    },
    tabActive: {
        padding: '10px 18px', backgroundColor: C.orange,
        border: `1px solid ${C.orange}`, borderRadius: '10px',
        cursor: 'pointer', fontSize: '14px', fontWeight: '600', color: 'white'
    },
    tabTitle: { fontSize: '20px', fontWeight: 'bold', color: C.dark, marginBottom: '20px' },
    overviewGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' },
    overviewCard: {
        backgroundColor: C.white, borderRadius: '16px', padding: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: `1px solid ${C.border}`
    },
    overviewTitle: { fontSize: '16px', fontWeight: 'bold', color: C.dark, marginBottom: '12px' },
    overviewEmpty: { fontSize: '14px', color: C.green, marginBottom: '16px' },
    overviewAlert: { fontSize: '14px', color: C.orange, marginBottom: '16px', fontWeight: '600' },
    overviewStat: { fontSize: '14px', color: C.gray, marginBottom: '16px' },
    viewBtn: {
        padding: '8px 18px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '8px',
        cursor: 'pointer', fontSize: '13px', fontWeight: '600'
    },
    loadingText: { textAlign: 'center', padding: '40px', color: C.gray },
    emptyBox: {
        textAlign: 'center', padding: '60px', backgroundColor: C.white,
        borderRadius: '16px', border: `1px solid ${C.border}`
    },
    emptyIcon: { fontSize: '48px', marginBottom: '12px' },
    emptyText: { fontSize: '16px', color: C.gray },
    sellersList: { display: 'flex', flexDirection: 'column', gap: '12px' },
    sellerCard: {
        backgroundColor: C.white, borderRadius: '14px', padding: '20px',
        display: 'flex', alignItems: 'center', gap: '16px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: `1px solid ${C.border}`,
        flexWrap: 'wrap'
    },
    sellerAvatar: {
        width: '52px', height: '52px', borderRadius: '50%',
        backgroundColor: 'rgba(249,115,22,0.1)', display: 'flex',
        alignItems: 'center', justifyContent: 'center', fontSize: '24px'
    },
    sellerInfo: { flex: 1, minWidth: '160px' },
    sellerName: { fontSize: '16px', fontWeight: 'bold', color: C.dark, margin: '0 0 4px' },
    sellerEmail: { fontSize: '13px', color: C.gray, margin: '0 0 4px' },
    sellerPhone: { fontSize: '13px', color: C.gray, margin: 0 },
    sellerBadge: { marginRight: '8px' },
    pendingBadge: {
        backgroundColor: '#FEF9C3', color: '#854D0E',
        padding: '4px 12px', borderRadius: '20px',
        fontSize: '13px', fontWeight: '600'
    },
    sellerActions: { display: 'flex', gap: '8px' },
    approveBtn: {
        padding: '8px 18px', backgroundColor: '#DCFCE7',
        color: C.green, border: `1px solid #BBF7D0`,
        borderRadius: '8px', cursor: 'pointer',
        fontSize: '14px', fontWeight: '600'
    },
    rejectBtn: {
        padding: '8px 18px', backgroundColor: '#FEE2E2',
        color: C.red, border: `1px solid #FECACA`,
        borderRadius: '8px', cursor: 'pointer',
        fontSize: '14px', fontWeight: '600'
    },
    tableWrapper: {
        backgroundColor: C.white, borderRadius: '16px',
        overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        border: `1px solid ${C.border}`
    },
    table: { width: '100%', borderCollapse: 'collapse' },
    tableHeader: { backgroundColor: C.dark },
    th: {
        padding: '14px 16px', textAlign: 'left',
        fontSize: '13px', fontWeight: '600', color: 'white'
    },
    trEven: { backgroundColor: C.white },
    trOdd: { backgroundColor: '#F8FAFC' },
    td: { padding: '12px 16px', fontSize: '14px', color: C.dark, borderBottom: `1px solid ${C.border}` },
    roleAdmin: {
        backgroundColor: '#F3E8FF', color: '#7C3AED',
        padding: '3px 10px', borderRadius: '20px',
        fontSize: '12px', fontWeight: '600'
    },
    roleSeller: {
        backgroundColor: '#FFF7ED', color: C.orange,
        padding: '3px 10px', borderRadius: '20px',
        fontSize: '12px', fontWeight: '600'
    },
    roleBuyer: {
        backgroundColor: '#DCFCE7', color: C.green,
        padding: '3px 10px', borderRadius: '20px',
        fontSize: '12px', fontWeight: '600'
    },
    statusBadge: {
        padding: '3px 10px', borderRadius: '20px',
        fontSize: '12px', fontWeight: '600'
    },
    reportCard: {
        backgroundColor: C.white, borderRadius: '14px', padding: '20px',
        display: 'flex', alignItems: 'flex-start', gap: '16px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        border: `1px solid #FECACA`, marginBottom: '12px'
    },
    reportLeft: { flexShrink: 0 },
    reportIcon: {
        width: '48px', height: '48px', borderRadius: '50%',
        backgroundColor: '#FEF2F2', display: 'flex',
        alignItems: 'center', justifyContent: 'center', fontSize: '22px'
    },
    reportInfo: { flex: 1 },
    reportSubject: {
        fontSize: '16px', fontWeight: 'bold',
        color: C.dark, margin: '0 0 6px'
    },
    reportDesc: { fontSize: '13px', color: C.gray, margin: '0 0 10px' },
    reportMeta: { display: 'flex', flexWrap: 'wrap', gap: '12px' },
    reportMetaItem: { fontSize: '12px', color: C.gray },
    reportActions: {
        display: 'flex', flexDirection: 'column',
        gap: '8px', alignItems: 'flex-end'
    },
    removeSellerBtn: {
        padding: '8px 16px', backgroundColor: '#FEE2E2',
        color: C.red, border: `1px solid #FECACA`,
        borderRadius: '8px', cursor: 'pointer',
        fontSize: '13px', fontWeight: '600'
    },
};

export default AdminPanel;