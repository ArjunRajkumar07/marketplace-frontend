import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProductsBySeller, getOrdersBySeller, addProduct, deleteProduct, updateOrderStatus } from '../services/api';

const C = {
    orange: '#F97316', dark: '#1E293B',
    gray: '#64748B', light: '#F8FAFC',
    white: '#FFFFFF', border: '#E2E8F0',
    green: '#16A34A', red: '#DC2626',
    orangeLight: '#FFF7ED'
};

const SellerDashboard = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));

    const [activeTab, setActiveTab] = useState('products');
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('success');
    const [showAddForm, setShowAddForm] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    const [newProduct, setNewProduct] = useState({
        name: '', description: '', price: '',
        stock: '', imageUrl: '', categoryId: '1'
    });

    const [bankDetails, setBankDetails] = useState({
        accountHolderName: '', accountNumber: '', confirmAccountNumber: '',
        ifscCode: '', bankName: '', upiId: ''
    });
    const [bankSaved, setBankSaved] = useState(false);
    const [bankLoading, setBankLoading] = useState(false);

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
            const sellerProducts = prodRes.data.filter(
                p => p.seller?.userId === user.userId
            );
            setProducts(sellerProducts);
            setOrders(orderRes.data);
        } catch (err) {
            console.error('Error fetching data');
        }
        setLoading(false);
    };

    const showMsg = (msg, type = 'success') => {
        setMessage(msg);
        setMessageType(type);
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
            setTimeout(() => window.location.reload(), 1000);
        } catch (err) {
            showMsg('❌ Failed to add product.', 'error');
        }
    };

    const handleDeleteProduct = async (productId) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;
        try {
            await deleteProduct(productId);
            showMsg('✅ Product deleted successfully!');
            setTimeout(() => window.location.reload(), 1000);
        } catch (err) {
            showMsg('❌ Failed to delete product.', 'error');
        }
    };

    const handleUpdateStatus = async (orderItemId, status) => {
        try {
            await updateOrderStatus(orderItemId, { status });
            showMsg('✅ Order status updated!');
            setTimeout(() => window.location.reload(), 1000);
        } catch (err) {
            showMsg('❌ Failed to update status.', 'error');
        }
    };

    const handleSaveBankDetails = async (e) => {
        e.preventDefault();
        if (bankDetails.accountNumber !== bankDetails.confirmAccountNumber) {
            showMsg('❌ Account numbers do not match.', 'error');
            return;
        }
        if (bankDetails.ifscCode.length !== 11) {
            showMsg('❌ IFSC code must be 11 characters.', 'error');
            return;
        }
        setBankLoading(true);
        try {
            const payload = {
                email: user.email,
                accountHolderName: bankDetails.accountHolderName,
                accountNumber: bankDetails.accountNumber,
                ifscCode: bankDetails.ifscCode.toUpperCase(),
                bankName: bankDetails.bankName,
                upiId: bankDetails.upiId
            };
            await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8080/api'}/auth/save-bank-details`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(payload)
            });
            setBankSaved(true);
            showMsg('✅ Bank details saved successfully!');
        } catch (err) {
            showMsg('❌ Failed to save bank details.', 'error');
        }
        setBankLoading(false);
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
        return '⏳ Pending';
    };

    const tabs = [
        { id: 'products', label: '📦 Products', count: products.length },
        { id: 'orders', label: '🛒 Orders', count: orders.length },
        { id: 'bank', label: '🏦 Bank', count: null },
    ];

    const stats = [
        ['📦', 'Total Products', products.length, C.orange],
        ['✅', 'Approved', products.filter(p => p.approvalStatus === 'APPROVED').length, C.green],
        ['⏳', 'Pending', products.filter(p => p.approvalStatus === 'PENDING').length, '#F59E0B'],
        ['🛒', 'Total Orders', orders.length, '#8B5CF6'],
        ['🚚', 'Pending Orders', orders.filter(o => o.itemStatus === 'PENDING').length, '#3B82F6'],
        ['💰', 'Revenue', `₹${orders.filter(o => o.itemStatus === 'DELIVERED').reduce((acc, o) => acc + (o.price * o.quantity), 0).toFixed(0)}`, C.green],
    ];

    return (
        <div style={styles.page}>
            {/* NAVBAR */}
            <nav style={styles.navbar}>
                <h1 style={styles.logo}>🛒 ShopHub</h1>
                <div style={styles.navRight}>
                    {/* ── Browse Products button ── */}
                    <button style={styles.browseBtn} onClick={() => navigate('/home')}>
                        🛍️ Browse Products
                    </button>
                    <div style={styles.userBadge}>
                        🏪 {user?.email?.split('@')[0]}
                    </div>
                    <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
                </div>
                <button style={styles.hamburger} onClick={() => setMenuOpen(!menuOpen)}>
                    {menuOpen ? '✕' : '☰'}
                </button>
            </nav>

            {/* Mobile menu */}
            {menuOpen && (
                <div style={styles.mobileMenu}>
                    <p style={styles.mobileEmail}>🏪 {user?.email}</p>
                    <div style={styles.mobileMenuBtns}>
                        <button style={styles.mobileBrowseBtn} onClick={() => navigate('/home')}>
                            🛍️ Browse
                        </button>
                        <button style={styles.mobileLogout} onClick={handleLogout}>Logout</button>
                    </div>
                </div>
            )}

            {/* TOAST */}
            {message && (
                <div style={{
                    ...styles.toast,
                    backgroundColor: messageType === 'error' ? '#DC2626' : C.dark
                }}>
                    {message}
                </div>
            )}

            <div style={styles.content}>
                {/* STATS GRID */}
                <div style={styles.statsGrid}>
                    {stats.map(([icon, label, value, color]) => (
                        <div key={label} style={styles.statCard}>
                            <div style={{ ...styles.statIconBox, backgroundColor: `${color}18` }}>
                                <span style={styles.statIcon}>{icon}</span>
                            </div>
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
                            {tab.count !== null && (
                                <span style={activeTab === tab.id ? styles.countBadgeActive : styles.countBadge}>
                                    {tab.count}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* PRODUCTS TAB */}
                {activeTab === 'products' && (
                    <div>
                        <div style={styles.tabHeader}>
                            <h2 style={styles.tabTitle}>My Products</h2>
                            <button style={styles.addBtn} onClick={() => setShowAddForm(!showAddForm)}>
                                {showAddForm ? '✕ Cancel' : '+ Add Product'}
                            </button>
                        </div>
                        <div style={styles.infoBox}>
                            ℹ️ New products require admin approval before they appear to buyers.
                        </div>
                        {showAddForm && (
                            <div style={styles.formCard}>
                                <h3 style={styles.formTitle}>➕ Add New Product</h3>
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
                        {loading ? (
                            <div style={styles.loadingBox}>
                                <div style={styles.spinner} />
                                <p style={styles.loadingText}>Loading products...</p>
                            </div>
                        ) : products.length === 0 ? (
                            <div style={styles.emptyBox}>
                                <p style={styles.emptyIcon}>📦</p>
                                <p style={styles.emptyTitle}>No products yet</p>
                                <p style={styles.emptyText}>Add your first product to get started!</p>
                            </div>
                        ) : (
                            <div style={styles.productGrid}>
                                {products.map(product => (
                                    <div key={product.productId} style={{
                                        ...styles.productCard,
                                        borderTop: `4px solid ${
                                            product.approvalStatus === 'REJECTED' ? C.red
                                            : product.approvalStatus === 'APPROVED' ? C.green
                                            : '#F59E0B'
                                        }`
                                    }}>
                                        <img src={product.imageUrl || 'https://via.placeholder.com/200'}
                                            alt={product.name} style={styles.productImg} />
                                        <div style={styles.productInfo}>
                                            <h3 style={styles.productName}>{product.name}</h3>
                                            <p style={styles.productPrice}>₹{product.price}</p>
                                            <p style={styles.productStock}>Stock: {product.stockQuantity}</p>
                                            <div style={styles.badgeRow}>
                                                <span style={getApprovalBadge(product.approvalStatus)}>
                                                    {getApprovalLabel(product.approvalStatus)}
                                                </span>
                                            </div>
                                            {product.approvalStatus === 'REJECTED' && (
                                                <p style={styles.rejectedNote}>⚠️ Contact admin for details</p>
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
                            <div style={styles.loadingBox}>
                                <div style={styles.spinner} />
                                <p style={styles.loadingText}>Loading orders...</p>
                            </div>
                        ) : orders.length === 0 ? (
                            <div style={styles.emptyBox}>
                                <p style={styles.emptyIcon}>🛒</p>
                                <p style={styles.emptyTitle}>No orders yet</p>
                                <p style={styles.emptyText}>Orders will appear here when buyers purchase your products.</p>
                            </div>
                        ) : (
                            <div style={styles.ordersList}>
                                {orders.map(item => (
                                    <div key={item.orderItemId} style={styles.orderCard}>
                                        <img src={item.product?.imageUrl || 'https://via.placeholder.com/80'}
                                            alt={item.product?.name} style={styles.orderImg} />
                                        <div style={styles.orderInfo}>
                                            <h3 style={styles.orderProductName}>{item.product?.name}</h3>
                                            <p style={styles.orderMeta}>📦 Qty: {item.quantity} × ₹{item.price}</p>
                                            <p style={styles.orderMeta}>🔢 Order #{item.order?.orderId}</p>
                                            <p style={styles.orderMeta}>👤 {item.order?.buyer?.name}</p>
                                            <p style={styles.orderMeta}>📍 {item.order?.shippingAddress}</p>
                                        </div>
                                        <div style={styles.orderRight}>
                                            <p style={styles.orderTotal}>
                                                ₹{(item.price * item.quantity).toFixed(2)}
                                            </p>
                                            <select
                                                style={{
                                                    ...styles.statusSelect,
                                                    borderColor: item.itemStatus === 'DELIVERED' ? C.green
                                                        : item.itemStatus === 'SHIPPED' ? '#3B82F6'
                                                        : C.orange
                                                }}
                                                value={item.itemStatus}
                                                onChange={e => handleUpdateStatus(item.orderItemId, e.target.value)}>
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

                {/* BANK TAB */}
                {activeTab === 'bank' && (
                    <div>
                        <h2 style={styles.tabTitle}>Bank Details 🏦</h2>
                        <p style={styles.bankSubtitle}>
                            Your bank details are used to receive payouts when admin processes your earnings.
                        </p>
                        {bankSaved ? (
                            <div style={styles.bankSavedBox}>
                                <p style={styles.bankSavedIcon}>✅</p>
                                <p style={styles.bankSavedTitle}>Bank Details Saved!</p>
                                <p style={styles.bankSavedText}>Your payout details have been saved. Admin will process payouts after order delivery.</p>
                            </div>
                        ) : (
                            <div style={styles.bankFormCard}>
                                <div style={styles.secureNote}>
                                    🔒 Your bank details are encrypted and only used for processing payouts
                                </div>
                                <form onSubmit={handleSaveBankDetails}>
                                    <div style={styles.formRow}>
                                        <div style={styles.inputGroup}>
                                            <label style={styles.label}>Account Holder Name</label>
                                            <input style={styles.input} type="text"
                                                placeholder="As per bank records"
                                                value={bankDetails.accountHolderName}
                                                onChange={e => setBankDetails({...bankDetails, accountHolderName: e.target.value})}
                                                required />
                                        </div>
                                        <div style={styles.inputGroup}>
                                            <label style={styles.label}>Bank Name</label>
                                            <input style={styles.input} type="text"
                                                placeholder="e.g. SBI, HDFC, ICICI"
                                                value={bankDetails.bankName}
                                                onChange={e => setBankDetails({...bankDetails, bankName: e.target.value})}
                                                required />
                                        </div>
                                    </div>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>Account Number</label>
                                        <input style={styles.input} type="password"
                                            placeholder="Enter account number"
                                            value={bankDetails.accountNumber}
                                            onChange={e => setBankDetails({...bankDetails, accountNumber: e.target.value})}
                                            required />
                                    </div>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>Confirm Account Number</label>
                                        <input style={styles.input} type="text"
                                            placeholder="Re-enter account number"
                                            value={bankDetails.confirmAccountNumber}
                                            onChange={e => setBankDetails({...bankDetails, confirmAccountNumber: e.target.value})}
                                            required />
                                    </div>
                                    <div style={styles.formRow}>
                                        <div style={styles.inputGroup}>
                                            <label style={styles.label}>IFSC Code</label>
                                            <input style={styles.input} type="text"
                                                placeholder="e.g. SBIN0001234"
                                                value={bankDetails.ifscCode}
                                                onChange={e => setBankDetails({...bankDetails, ifscCode: e.target.value.toUpperCase()})}
                                                maxLength={11} required />
                                        </div>
                                        <div style={styles.inputGroup}>
                                            <label style={styles.label}>UPI ID <span style={styles.optionalLabel}>(Optional)</span></label>
                                            <input style={styles.input} type="text"
                                                placeholder="yourname@upi"
                                                value={bankDetails.upiId}
                                                onChange={e => setBankDetails({...bankDetails, upiId: e.target.value})} />
                                        </div>
                                    </div>
                                    <button style={bankLoading ? styles.btnDisabled : styles.submitBtn}
                                        type="submit" disabled={bankLoading}>
                                        {bankLoading ? '⏳ Saving...' : '🏦 Save Bank Details'}
                                    </button>
                                </form>
                            </div>
                        )}
                        <div style={styles.payoutInfoCard}>
                            <h3 style={styles.payoutTitle}>💡 How Payouts Work</h3>
                            <div style={styles.payoutSteps}>
                                {[
                                    ['1', 'Buyer places order and pays online'],
                                    ['2', 'You ship the product and mark as Delivered'],
                                    ['3', 'Admin verifies and processes your payout'],
                                    ['4', 'Amount is transferred to your bank account'],
                                ].map(([num, text]) => (
                                    <div key={num} style={styles.payoutStep}>
                                        <div style={styles.payoutStepNum}>{num}</div>
                                        <p style={styles.payoutStepText}>{text}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const styles = {
    page: { minHeight: '100vh', backgroundColor: C.light, fontFamily: 'Segoe UI, sans-serif' },
    navbar: {
        backgroundColor: C.dark, padding: '0 24px', height: '60px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: '0 2px 16px rgba(0,0,0,0.2)', position: 'sticky', top: 0, zIndex: 100
    },
    logo: { fontSize: '18px', fontWeight: 'bold', color: C.orange, margin: 0 },
    navRight: { display: 'flex', alignItems: 'center', gap: '8px' },
    browseBtn: {
        padding: '7px 14px', backgroundColor: 'rgba(249,115,22,0.15)',
        color: C.orange, border: '1px solid rgba(249,115,22,0.3)',
        borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600'
    },
    userBadge: {
        padding: '7px 13px', backgroundColor: 'rgba(249,115,22,0.2)',
        borderRadius: '8px', fontSize: '13px', fontWeight: '600', color: C.orange,
        border: '1px solid rgba(249,115,22,0.3)'
    },
    logoutBtn: {
        padding: '7px 13px', backgroundColor: 'rgba(220,38,38,0.15)',
        color: '#FCA5A5', border: '1px solid rgba(220,38,38,0.3)',
        borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
    },
    hamburger: {
        display: 'none', background: 'none', border: 'none',
        color: 'white', fontSize: '20px', cursor: 'pointer'
    },
    mobileMenu: {
        backgroundColor: C.dark, padding: '14px 24px',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: '10px'
    },
    mobileEmail: { color: 'rgba(255,255,255,0.7)', fontSize: '13px', margin: 0 },
    mobileMenuBtns: { display: 'flex', gap: '8px' },
    mobileBrowseBtn: {
        padding: '6px 12px', backgroundColor: 'rgba(249,115,22,0.2)',
        color: C.orange, border: '1px solid rgba(249,115,22,0.3)',
        borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600'
    },
    mobileLogout: {
        padding: '6px 12px', backgroundColor: 'rgba(220,38,38,0.2)',
        color: '#FCA5A5', border: '1px solid rgba(220,38,38,0.3)',
        borderRadius: '6px', cursor: 'pointer', fontSize: '12px'
    },
    toast: {
        position: 'fixed', top: '70px', right: '16px',
        color: 'white', padding: '12px 20px', borderRadius: '10px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
        zIndex: 1000, fontSize: '14px', fontWeight: '600',
        maxWidth: 'calc(100vw - 32px)'
    },
    content: { padding: '20px', maxWidth: '1200px', margin: '0 auto' },
    statsGrid: {
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
        gap: '12px', marginBottom: '20px'
    },
    statCard: {
        backgroundColor: C.white, borderRadius: '14px', padding: '16px',
        display: 'flex', alignItems: 'center', gap: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: `1px solid ${C.border}`
    },
    statIconBox: {
        width: '44px', height: '44px', borderRadius: '12px',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
    },
    statIcon: { fontSize: '22px' },
    statValue: { fontSize: '22px', fontWeight: 'bold', margin: 0 },
    statLabel: { fontSize: '11px', color: C.gray, margin: '2px 0 0' },
    tabRow: {
        display: 'flex', gap: '8px', marginBottom: '20px',
        overflowX: 'auto', paddingBottom: '4px'
    },
    tab: {
        padding: '9px 16px', backgroundColor: C.white,
        border: `1px solid ${C.border}`, borderRadius: '10px',
        cursor: 'pointer', fontSize: '13px', fontWeight: '600',
        color: C.gray, display: 'flex', alignItems: 'center', gap: '6px',
        whiteSpace: 'nowrap', flexShrink: 0
    },
    tabActive: {
        padding: '9px 16px', backgroundColor: C.orange,
        border: `1px solid ${C.orange}`, borderRadius: '10px',
        cursor: 'pointer', fontSize: '13px', fontWeight: '600',
        color: 'white', display: 'flex', alignItems: 'center', gap: '6px',
        whiteSpace: 'nowrap', flexShrink: 0
    },
    countBadge: {
        backgroundColor: C.border, color: C.gray,
        padding: '1px 7px', borderRadius: '20px', fontSize: '11px'
    },
    countBadgeActive: {
        backgroundColor: 'rgba(255,255,255,0.3)', color: 'white',
        padding: '1px 7px', borderRadius: '20px', fontSize: '11px'
    },
    tabHeader: {
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px'
    },
    tabTitle: { fontSize: '18px', fontWeight: 'bold', color: C.dark, marginBottom: '16px', marginTop: 0 },
    addBtn: {
        padding: '9px 18px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '10px',
        cursor: 'pointer', fontSize: '13px', fontWeight: 'bold'
    },
    infoBox: {
        backgroundColor: '#EFF6FF', color: '#1D4ED8', padding: '11px 14px',
        borderRadius: '10px', marginBottom: '18px', fontSize: '13px',
        border: '1px solid #BFDBFE'
    },
    formCard: {
        backgroundColor: C.white, borderRadius: '16px', padding: '24px',
        marginBottom: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        border: `2px solid ${C.orange}`
    },
    bankFormCard: {
        backgroundColor: C.white, borderRadius: '16px', padding: '24px',
        marginBottom: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        border: `1px solid ${C.border}`
    },
    formTitle: { fontSize: '16px', fontWeight: 'bold', color: C.dark, marginBottom: '18px', marginTop: 0 },
    formRow: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
    inputGroup: { flex: '1 1 200px', marginBottom: '14px' },
    label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '5px' },
    optionalLabel: { fontWeight: '400', color: C.gray, fontSize: '12px' },
    input: {
        width: '100%', padding: '10px 13px', borderRadius: '10px',
        border: `1.5px solid ${C.border}`, fontSize: '14px',
        boxSizing: 'border-box', outline: 'none', fontFamily: 'Segoe UI, sans-serif'
    },
    textarea: {
        width: '100%', padding: '10px 13px', borderRadius: '10px',
        border: `1.5px solid ${C.border}`, fontSize: '14px',
        boxSizing: 'border-box', outline: 'none',
        fontFamily: 'Segoe UI, sans-serif', resize: 'vertical'
    },
    submitBtn: {
        padding: '11px 24px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '10px',
        cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', width: '100%'
    },
    btnDisabled: {
        padding: '11px 24px', backgroundColor: '#94A3B8',
        color: 'white', border: 'none', borderRadius: '10px',
        cursor: 'not-allowed', fontSize: '14px', width: '100%'
    },
    secureNote: {
        backgroundColor: '#F0FDF4', color: '#166534', padding: '10px 14px',
        borderRadius: '10px', marginBottom: '16px', fontSize: '12px',
        border: '1px solid #BBF7D0'
    },
    loadingBox: { textAlign: 'center', padding: '60px 20px' },
    spinner: {
        width: '36px', height: '36px', border: `3px solid ${C.border}`,
        borderTop: `3px solid ${C.orange}`, borderRadius: '50%',
        margin: '0 auto 16px', animation: 'spin 0.8s linear infinite'
    },
    loadingText: { color: C.gray, fontSize: '14px' },
    emptyBox: {
        textAlign: 'center', padding: '60px 20px',
        backgroundColor: C.white, borderRadius: '16px',
        border: `1px solid ${C.border}`
    },
    emptyIcon: { fontSize: '48px', marginBottom: '8px' },
    emptyTitle: { fontSize: '16px', fontWeight: 'bold', color: C.dark, margin: '0 0 6px' },
    emptyText: { fontSize: '14px', color: C.gray },
    productGrid: {
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px'
    },
    productCard: {
        backgroundColor: C.white, borderRadius: '14px',
        overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        border: `1px solid ${C.border}`
    },
    productImg: { width: '100%', height: '150px', objectFit: 'cover' },
    productInfo: { padding: '12px' },
    productName: { fontSize: '13px', fontWeight: 'bold', color: C.dark, marginBottom: '4px', marginTop: 0 },
    productPrice: { fontSize: '16px', fontWeight: 'bold', color: C.orange, marginBottom: '3px' },
    productStock: { fontSize: '11px', color: C.gray, marginBottom: '8px' },
    badgeRow: { marginBottom: '8px' },
    approvedBadge: {
        fontSize: '11px', fontWeight: '600', color: C.green,
        backgroundColor: '#DCFCE7', padding: '3px 9px', borderRadius: '20px'
    },
    pendingBadge: {
        fontSize: '11px', fontWeight: '600', color: '#92400E',
        backgroundColor: '#FEF3C7', padding: '3px 9px', borderRadius: '20px'
    },
    rejectedBadge: {
        fontSize: '11px', fontWeight: '600', color: C.red,
        backgroundColor: '#FEE2E2', padding: '3px 9px', borderRadius: '20px'
    },
    rejectedNote: { fontSize: '11px', color: C.red, margin: '4px 0 8px' },
    productActions: { display: 'flex', justifyContent: 'flex-end' },
    deleteBtn: {
        padding: '5px 10px', backgroundColor: '#FEF2F2',
        color: C.red, border: `1px solid #FECACA`,
        borderRadius: '8px', cursor: 'pointer', fontSize: '11px'
    },
    ordersList: { display: 'flex', flexDirection: 'column', gap: '10px' },
    orderCard: {
        backgroundColor: C.white, borderRadius: '14px', padding: '14px',
        display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap',
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: `1px solid ${C.border}`
    },
    orderImg: { width: '72px', height: '72px', objectFit: 'cover', borderRadius: '10px', flexShrink: 0 },
    orderInfo: { flex: 1, minWidth: '160px' },
    orderProductName: { fontSize: '14px', fontWeight: 'bold', color: C.dark, marginBottom: '4px', marginTop: 0 },
    orderMeta: { fontSize: '12px', color: C.gray, margin: '2px 0' },
    orderRight: { textAlign: 'right' },
    orderTotal: { fontSize: '16px', fontWeight: 'bold', color: C.dark, marginBottom: '8px' },
    statusSelect: {
        padding: '7px 11px', borderRadius: '8px',
        border: `1.5px solid ${C.orange}`, fontSize: '12px',
        fontWeight: '600', color: C.dark, cursor: 'pointer',
        backgroundColor: C.white, outline: 'none'
    },
    bankSubtitle: { fontSize: '14px', color: C.gray, marginBottom: '20px', marginTop: '-8px' },
    bankSavedBox: {
        textAlign: 'center', padding: '48px 20px',
        backgroundColor: C.white, borderRadius: '16px',
        border: `2px solid ${C.green}`, marginBottom: '20px'
    },
    bankSavedIcon: { fontSize: '48px', margin: '0 0 12px' },
    bankSavedTitle: { fontSize: '18px', fontWeight: 'bold', color: C.green, margin: '0 0 8px' },
    bankSavedText: { fontSize: '14px', color: C.gray, maxWidth: '400px', margin: '0 auto' },
    payoutInfoCard: {
        backgroundColor: C.white, borderRadius: '16px', padding: '20px',
        border: `1px solid ${C.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
    },
    payoutTitle: { fontSize: '15px', fontWeight: 'bold', color: C.dark, marginBottom: '16px', marginTop: 0 },
    payoutSteps: { display: 'flex', flexDirection: 'column', gap: '12px' },
    payoutStep: { display: 'flex', alignItems: 'center', gap: '12px' },
    payoutStepNum: {
        width: '28px', height: '28px', borderRadius: '50%',
        backgroundColor: C.orange, color: 'white',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '13px', fontWeight: 'bold', flexShrink: 0
    },
    payoutStepText: { fontSize: '13px', color: C.gray, margin: 0 }
};

export default SellerDashboard;