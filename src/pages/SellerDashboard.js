import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProductsBySeller, getOrdersBySeller, addProduct, deleteProduct, updateOrderStatus } from '../services/api';

const C = {
    orange: '#F97316', dark: '#1E293B',
    gray: '#64748B', light: '#F8FAFC',
    white: '#FFFFFF', border: '#E2E8F0',
    green: '#16A34A', red: '#DC2626'
};

const SellerDashboard = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));

    const [activeTab, setActiveTab] = useState('products');
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);

    const [newProduct, setNewProduct] = useState({
        name: '', description: '', price: '',
        stock: '', imageUrl: '', categoryId: '1'
    });

    useEffect(() => {
        if (!user) { navigate('/login'); return; }
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [prodRes, orderRes] = await Promise.all([
                getProductsBySeller(user.userId),
                getOrdersBySeller(user.userId)
            ]);
            setProducts(prodRes.data);
            setOrders(orderRes.data);
        } catch (err) {
            console.error('Error fetching data');
        }
        setLoading(false);
    };

    const showMsg = (msg) => {
        setMessage(msg);
        setTimeout(() => setMessage(''), 3000);
    };

    const handleAddProduct = async (e) => {
        e.preventDefault();
        try {
            await addProduct({
                sellerId: String(user.userId),
                categoryId: newProduct.categoryId,
                name: newProduct.name,
                description: newProduct.description,
                price: newProduct.price,
                stock: newProduct.stock,
                imageUrl: newProduct.imageUrl
            });
            showMsg('✅ Product submitted! Waiting for admin approval.');
            setShowAddForm(false);
            setNewProduct({ name: '', description: '', price: '', stock: '', imageUrl: '', categoryId: '1' });
            fetchData();
        } catch (err) {
            showMsg('❌ Failed to add product.');
        }
    };

    const handleDeleteProduct = async (productId) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;
        try {
            await deleteProduct(productId);
            showMsg('✅ Product deleted successfully!');
            fetchData();
        } catch (err) {
            showMsg('❌ Failed to delete product.');
        }
    };

    const handleUpdateStatus = async (orderItemId, status) => {
        try {
            await updateOrderStatus(orderItemId, { status });
            showMsg('✅ Order status updated!');
            fetchData();
        } catch (err) {
            showMsg('❌ Failed to update status.');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const getApprovalBadge = (status) => {
        if (status === 'APPROVED') return styles.approvedBadge;
        if (status === 'REJECTED') return styles.rejectedBadge;
        return styles.pendingBadge;
    };

    const getApprovalLabel = (status) => {
        if (status === 'APPROVED') return '✅ Approved';
        if (status === 'REJECTED') return '❌ Rejected';
        return '⏳ Pending Approval';
    };

    const tabs = [
        { id: 'products', label: '📦 My Products', count: products.length },
        { id: 'orders', label: '🛒 Orders', count: orders.length },
    ];

    return (
        <div style={styles.page}>

            {/* NAVBAR */}
            <nav style={styles.navbar}>
                <h1 style={styles.logo}>🛒 ShopHub — Seller</h1>
                <div style={styles.navRight}>
                    <div style={styles.userBadge}>
                        🏪 {user?.email?.split('@')[0]}
                    </div>
                    <button style={styles.logoutBtn} onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </nav>

            {/* TOAST */}
            {message && <div style={styles.toast}>{message}</div>}

            <div style={styles.content}>

                {/* STATS ROW */}
                <div style={styles.statsRow}>
                    {[
                        ['📦', 'Total Products', products.length],
                        ['✅', 'Approved', products.filter(p => p.approvalStatus === 'APPROVED').length],
                        ['⏳', 'Pending', products.filter(p => p.approvalStatus === 'PENDING').length],
                        ['❌', 'Rejected', products.filter(p => p.approvalStatus === 'REJECTED').length],
                        ['🛒', 'Total Orders', orders.length],
                        ['🚚', 'Pending Orders', orders.filter(o => o.itemStatus === 'PENDING').length],
                    ].map(([icon, label, value]) => (
                        <div key={label} style={styles.statCard}>
                            <span style={styles.statIcon}>{icon}</span>
                            <div>
                                <p style={styles.statValue}>{value}</p>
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
                            <span style={activeTab === tab.id ? styles.countBadgeActive : styles.countBadge}>
                                {tab.count}
                            </span>
                        </button>
                    ))}
                </div>

                {/* PRODUCTS TAB */}
                {activeTab === 'products' && (
                    <div>
                        <div style={styles.tabHeader}>
                            <h2 style={styles.tabTitle}>My Products</h2>
                            <button style={styles.addBtn}
                                onClick={() => setShowAddForm(!showAddForm)}>
                                {showAddForm ? '✕ Cancel' : '+ Add Product'}
                            </button>
                        </div>

                        {/* INFO BOX */}
                        <div style={styles.infoBox}>
                            ℹ️ New products require admin approval before they appear to buyers.
                        </div>

                        {/* ADD PRODUCT FORM */}
                        {showAddForm && (
                            <div style={styles.formCard}>
                                <h3 style={styles.formTitle}>Add New Product</h3>
                                <form onSubmit={handleAddProduct}>
                                    <div style={styles.formRow}>
                                        <div style={styles.inputGroup}>
                                            <label style={styles.label}>Product Name</label>
                                            <input style={styles.input} type="text"
                                                placeholder="Product name"
                                                value={newProduct.name}
                                                onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                                                required />
                                        </div>
                                        <div style={styles.inputGroup}>
                                            <label style={styles.label}>Category</label>
                                            <select style={styles.input}
                                                value={newProduct.categoryId}
                                                onChange={e => setNewProduct({...newProduct, categoryId: e.target.value})}>
                                                <option value="1">Electronics</option>
                                                <option value="2">Clothing</option>
                                                <option value="3">Books</option>
                                                <option value="4">Home & Kitchen</option>
                                                <option value="5">Sports</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>Description</label>
                                        <textarea style={styles.textarea}
                                            placeholder="Product description"
                                            value={newProduct.description}
                                            onChange={e => setNewProduct({...newProduct, description: e.target.value})}
                                            rows={3} required />
                                    </div>
                                    <div style={styles.formRow}>
                                        <div style={styles.inputGroup}>
                                            <label style={styles.label}>Price (₹)</label>
                                            <input style={styles.input} type="number"
                                                placeholder="0.00"
                                                value={newProduct.price}
                                                onChange={e => setNewProduct({...newProduct, price: e.target.value})}
                                                required />
                                        </div>
                                        <div style={styles.inputGroup}>
                                            <label style={styles.label}>Stock Quantity</label>
                                            <input style={styles.input} type="number"
                                                placeholder="0"
                                                value={newProduct.stock}
                                                onChange={e => setNewProduct({...newProduct, stock: e.target.value})}
                                                required />
                                        </div>
                                    </div>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>Image URL</label>
                                        <input style={styles.input} type="text"
                                            placeholder="https://example.com/image.jpg"
                                            value={newProduct.imageUrl}
                                            onChange={e => setNewProduct({...newProduct, imageUrl: e.target.value})} />
                                    </div>
                                    <button style={styles.submitBtn} type="submit">
                                        Submit for Approval →
                                    </button>
                                </form>
                            </div>
                        )}

                        {/* PRODUCTS LIST */}
                        {loading ? (
                            <p style={styles.loadingText}>⏳ Loading...</p>
                        ) : products.length === 0 ? (
                            <div style={styles.emptyBox}>
                                <p style={styles.emptyIcon}>📦</p>
                                <p style={styles.emptyText}>No products yet. Add your first product!</p>
                            </div>
                        ) : (
                            <div style={styles.productGrid}>
                                {products.map(product => (
                                    <div key={product.productId} style={{
                                        ...styles.productCard,
                                        border: product.approvalStatus === 'REJECTED'
                                            ? `2px solid ${C.red}`
                                            : product.approvalStatus === 'APPROVED'
                                            ? `2px solid ${C.green}`
                                            : `2px solid #F59E0B`
                                    }}>
                                        <img
                                            src={product.imageUrl || 'https://via.placeholder.com/200'}
                                            alt={product.name}
                                            style={styles.productImg}
                                        />
                                        <div style={styles.productInfo}>
                                            <h3 style={styles.productName}>{product.name}</h3>
                                            <p style={styles.productPrice}>₹{product.price}</p>
                                            <p style={styles.productStock}>
                                                Stock: {product.stockQuantity}
                                            </p>
                                            {/* APPROVAL STATUS BADGE */}
                                            <div style={styles.badgeRow}>
                                                <span style={getApprovalBadge(product.approvalStatus)}>
                                                    {getApprovalLabel(product.approvalStatus)}
                                                </span>
                                            </div>
                                            {product.approvalStatus === 'REJECTED' && (
                                                <p style={styles.rejectedNote}>
                                                    ⚠️ Contact admin for details
                                                </p>
                                            )}
                                            <div style={styles.productActions}>
                                                <button style={styles.deleteBtn}
                                                    onClick={() => handleDeleteProduct(product.productId)}>
                                                    🗑️ Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* ORDERS TAB */}
                {activeTab === 'orders' && (
                    <div>
                        <h2 style={styles.tabTitle}>Customer Orders</h2>
                        {loading ? (
                            <p style={styles.loadingText}>⏳ Loading...</p>
                        ) : orders.length === 0 ? (
                            <div style={styles.emptyBox}>
                                <p style={styles.emptyIcon}>🛒</p>
                                <p style={styles.emptyText}>No orders received yet.</p>
                            </div>
                        ) : (
                            <div style={styles.ordersList}>
                                {orders.map(item => (
                                    <div key={item.orderItemId} style={styles.orderCard}>
                                        <img
                                            src={item.product?.imageUrl || 'https://via.placeholder.com/80'}
                                            alt={item.product?.name}
                                            style={styles.orderImg}
                                        />
                                        <div style={styles.orderInfo}>
                                            <h3 style={styles.orderProductName}>
                                                {item.product?.name}
                                            </h3>
                                            <p style={styles.orderMeta}>
                                                Qty: {item.quantity} × ₹{item.price}
                                            </p>
                                            <p style={styles.orderMeta}>
                                                Order #{item.order?.orderId}
                                            </p>
                                        </div>
                                        <div style={styles.orderRight}>
                                            <p style={styles.orderTotal}>
                                                ₹{(item.price * item.quantity).toFixed(2)}
                                            </p>
                                            <select
                                                style={styles.statusSelect}
                                                value={item.itemStatus}
                                                onChange={e => handleUpdateStatus(
                                                    item.orderItemId, e.target.value
                                                )}>
                                                <option value="PENDING">⏳ Pending</option>
                                                <option value="SHIPPED">🚚 Shipped</option>
                                                <option value="DELIVERED">📦 Delivered</option>
                                            </select>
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
    userBadge: {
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
        backgroundColor: C.dark, color: 'white',
        padding: '14px 24px', borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
        zIndex: 1000, fontSize: '14px', fontWeight: '600'
    },
    content: { padding: '32px', maxWidth: '1200px', margin: '0 auto' },
    statsRow: { display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' },
    statCard: {
        flex: 1, minWidth: '140px', backgroundColor: C.white,
        borderRadius: '14px', padding: '20px',
        display: 'flex', alignItems: 'center', gap: '16px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        border: `1px solid ${C.border}`
    },
    statIcon: { fontSize: '32px' },
    statValue: { fontSize: '28px', fontWeight: 'bold', color: C.dark, margin: 0 },
    statLabel: { fontSize: '13px', color: C.gray, margin: '4px 0 0' },
    tabRow: { display: 'flex', gap: '8px', marginBottom: '24px' },
    tab: {
        padding: '10px 20px', backgroundColor: C.white,
        border: `1px solid ${C.border}`, borderRadius: '10px',
        cursor: 'pointer', fontSize: '14px', fontWeight: '600',
        color: C.gray, display: 'flex', alignItems: 'center', gap: '8px'
    },
    tabActive: {
        padding: '10px 20px', backgroundColor: C.orange,
        border: `1px solid ${C.orange}`, borderRadius: '10px',
        cursor: 'pointer', fontSize: '14px', fontWeight: '600',
        color: 'white', display: 'flex', alignItems: 'center', gap: '8px'
    },
    countBadge: {
        backgroundColor: C.border, color: C.gray,
        padding: '2px 8px', borderRadius: '20px', fontSize: '12px'
    },
    countBadgeActive: {
        backgroundColor: 'rgba(255,255,255,0.3)', color: 'white',
        padding: '2px 8px', borderRadius: '20px', fontSize: '12px'
    },
    tabHeader: {
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: '12px'
    },
    tabTitle: { fontSize: '20px', fontWeight: 'bold', color: C.dark, marginBottom: '20px' },
    addBtn: {
        padding: '10px 20px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '10px',
        cursor: 'pointer', fontSize: '14px', fontWeight: 'bold'
    },
    infoBox: {
        backgroundColor: '#EFF6FF', color: '#1D4ED8',
        padding: '12px 16px', borderRadius: '10px',
        marginBottom: '20px', fontSize: '13px',
        border: '1px solid #BFDBFE'
    },
    formCard: {
        backgroundColor: C.white, borderRadius: '16px',
        padding: '28px', marginBottom: '24px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        border: `2px solid ${C.orange}`
    },
    formTitle: { fontSize: '18px', fontWeight: 'bold', color: C.dark, marginBottom: '20px' },
    formRow: { display: 'flex', gap: '16px' },
    inputGroup: { flex: 1, marginBottom: '16px' },
    label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' },
    input: {
        width: '100%', padding: '11px 14px', borderRadius: '10px',
        border: `1.5px solid ${C.border}`, fontSize: '14px',
        boxSizing: 'border-box', outline: 'none', fontFamily: 'Segoe UI, sans-serif'
    },
    textarea: {
        width: '100%', padding: '11px 14px', borderRadius: '10px',
        border: `1.5px solid ${C.border}`, fontSize: '14px',
        boxSizing: 'border-box', outline: 'none',
        fontFamily: 'Segoe UI, sans-serif', resize: 'vertical'
    },
    submitBtn: {
        padding: '12px 28px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '10px',
        cursor: 'pointer', fontSize: '15px', fontWeight: 'bold'
    },
    loadingText: { textAlign: 'center', padding: '40px', color: C.gray },
    emptyBox: { textAlign: 'center', padding: '60px', backgroundColor: C.white, borderRadius: '16px' },
    emptyIcon: { fontSize: '48px', marginBottom: '12px' },
    emptyText: { fontSize: '16px', color: C.gray },
    productGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: '20px'
    },
    productCard: {
        backgroundColor: C.white, borderRadius: '14px',
        overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    },
    productImg: { width: '100%', height: '160px', objectFit: 'cover' },
    productInfo: { padding: '14px' },
    productName: { fontSize: '14px', fontWeight: 'bold', color: C.dark, marginBottom: '6px' },
    productPrice: { fontSize: '18px', fontWeight: 'bold', color: C.orange, marginBottom: '4px' },
    productStock: { fontSize: '12px', color: C.gray, marginBottom: '8px' },
    badgeRow: { marginBottom: '8px' },
    approvedBadge: {
        fontSize: '12px', fontWeight: '600', color: C.green,
        backgroundColor: '#DCFCE7', padding: '3px 10px', borderRadius: '20px'
    },
    pendingBadge: {
        fontSize: '12px', fontWeight: '600', color: '#92400E',
        backgroundColor: '#FEF3C7', padding: '3px 10px', borderRadius: '20px'
    },
    rejectedBadge: {
        fontSize: '12px', fontWeight: '600', color: C.red,
        backgroundColor: '#FEE2E2', padding: '3px 10px', borderRadius: '20px'
    },
    rejectedNote: {
        fontSize: '11px', color: C.red, margin: '4px 0 8px'
    },
    productActions: { display: 'flex', justifyContent: 'flex-end', alignItems: 'center' },
    activeBadge: {
        fontSize: '12px', fontWeight: '600', color: C.green,
        backgroundColor: '#DCFCE7', padding: '3px 10px', borderRadius: '20px'
    },
    inactiveBadge: {
        fontSize: '12px', fontWeight: '600', color: C.red,
        backgroundColor: '#FEE2E2', padding: '3px 10px', borderRadius: '20px'
    },
    deleteBtn: {
        padding: '5px 12px', backgroundColor: '#FEF2F2',
        color: C.red, border: `1px solid #FECACA`,
        borderRadius: '8px', cursor: 'pointer', fontSize: '12px'
    },
    ordersList: { display: 'flex', flexDirection: 'column', gap: '12px' },
    orderCard: {
        backgroundColor: C.white, borderRadius: '14px', padding: '16px',
        display: 'flex', gap: '16px', alignItems: 'center',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: `1px solid ${C.border}`
    },
    orderImg: { width: '80px', height: '80px', objectFit: 'cover', borderRadius: '10px' },
    orderInfo: { flex: 1 },
    orderProductName: { fontSize: '15px', fontWeight: 'bold', color: C.dark, marginBottom: '4px' },
    orderMeta: { fontSize: '13px', color: C.gray, margin: '2px 0' },
    orderRight: { textAlign: 'right' },
    orderTotal: { fontSize: '18px', fontWeight: 'bold', color: C.dark, marginBottom: '8px' },
    statusSelect: {
        padding: '8px 12px', borderRadius: '8px',
        border: `1.5px solid ${C.orange}`, fontSize: '13px',
        fontWeight: '600', color: C.dark, cursor: 'pointer',
        backgroundColor: C.white, outline: 'none'
    }
};

export default SellerDashboard;