import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllProducts, searchProducts, addToCart, submitScamReport, getAllUsers } from '../services/api';

const C = {
    orange: '#F97316', orangeDark: '#EA580C',
    dark: '#1E293B', gray: '#64748B',
    light: '#F8FAFC', white: '#FFFFFF',
    border: '#E2E8F0', green: '#16A34A',
    red: '#DC2626'
};

const Home = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchKeyword, setSearchKeyword] = useState('');
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('success');

    // Report modal state
    const [showReportModal, setShowReportModal] = useState(false);
    const [reportProduct, setReportProduct] = useState(null);
    const [reportForm, setReportForm] = useState({ subject: '', description: '' });
    const [reportLoading, setReportLoading] = useState(false);

    useEffect(() => { fetchProducts(); }, []);

    const fetchProducts = async () => {
        try {
            const response = await getAllProducts();
            setProducts(response.data);
        } catch (err) {
            console.error('Error fetching products');
        }
        setLoading(false);
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchKeyword.trim()) { fetchProducts(); return; }
        try {
            const response = await searchProducts(searchKeyword);
            setProducts(response.data);
        } catch (err) { console.error('Error searching'); }
    };

    const showMessage = (msg, type = 'success') => {
        setMessage(msg);
        setMessageType(type);
        setTimeout(() => setMessage(''), 3000);
    };

    const handleAddToCart = async (productId) => {
        if (!user) { navigate('/login'); return; }
        try {
            await addToCart({
                buyerId: String(user.userId),
                productId: String(productId),
                quantity: '1'
            });
            showMessage('✅ Product added to cart!');
        } catch (err) {
            showMessage('❌ Failed to add to cart.', 'error');
        }
    };

    const handleOpenReport = (product) => {
        if (!user) { navigate('/login'); return; }
        setReportProduct(product);
        setReportForm({ subject: '', description: '' });
        setShowReportModal(true);
    };

    const handleSubmitReport = async (e) => {
        e.preventDefault();
        if (!reportForm.subject.trim() || !reportForm.description.trim()) {
            showMessage('❌ Please fill all fields.', 'error');
            return;
        }
        setReportLoading(true);
        try {
            await submitScamReport({
                buyerId: String(user.userId),
                sellerId: String(reportProduct.seller?.userId),
                subject: reportForm.subject,
                description: reportForm.description
            });
            setShowReportModal(false);
            showMessage('✅ Report submitted! Admin will review it.');
        } catch (err) {
            showMessage('❌ Failed to submit report.', 'error');
        }
        setReportLoading(false);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div style={styles.page}>

            {/* NAVBAR */}
            <nav style={styles.navbar}>
                <h1 style={styles.logo}>🛒 ShopHub</h1>
                <form onSubmit={handleSearch} style={styles.searchForm}>
                    <div style={styles.searchBox}>
                        <span style={styles.searchIcon}>🔍</span>
                        <input
                            style={styles.searchInput}
                            type="text"
                            placeholder="Search for products..."
                            value={searchKeyword}
                            onChange={(e) => setSearchKeyword(e.target.value)}
                        />
                        <button style={styles.searchBtn} type="submit">Search</button>
                    </div>
                </form>
                <div style={styles.navRight}>
                    <button style={styles.navBtn} onClick={() => navigate('/cart')}>
                        🛒 Cart
                    </button>
                    <button style={styles.navBtn} onClick={() => navigate('/orders')}>
                        📦 Orders
                    </button>
                    <div style={styles.userBadge}>
                        👤 {user?.email?.split('@')[0]}
                    </div>
                    <button style={styles.logoutBtn} onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </nav>

            {/* HERO */}
            <div style={styles.hero}>
                <div style={styles.heroContent}>
                    <h2 style={styles.heroTitle}>Welcome to ShopHub 🎉</h2>
                    <p style={styles.heroSub}>
                        Discover amazing products from top sellers across India
                    </p>
                    <div style={styles.heroBadges}>
                        <span style={styles.badge}>🚚 Free Delivery</span>
                        <span style={styles.badge}>🔒 Secure Payment</span>
                        <span style={styles.badge}>↩️ Easy Returns</span>
                    </div>
                </div>
            </div>

            {/* TOAST */}
            {message && (
                <div style={messageType === 'success' ? styles.toast : styles.toastError}>
                    {message}
                </div>
            )}

            {/* REPORT MODAL */}
            {showReportModal && (
                <div style={styles.modalOverlay} onClick={() => setShowReportModal(false)}>
                    <div style={styles.modalBox} onClick={e => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h3 style={styles.modalTitle}>🚨 Report Seller</h3>
                            <button style={styles.modalClose}
                                onClick={() => setShowReportModal(false)}>✕</button>
                        </div>
                        <div style={styles.modalSellerInfo}>
                            <p style={styles.modalSellerLabel}>Reporting seller of:</p>
                            <p style={styles.modalProductName}>{reportProduct?.name}</p>
                            <p style={styles.modalSellerName}>
                                🏪 {reportProduct?.seller?.name}
                            </p>
                        </div>
                        <form onSubmit={handleSubmitReport}>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Subject</label>
                                <select style={styles.input}
                                    value={reportForm.subject}
                                    onChange={e => setReportForm({
                                        ...reportForm, subject: e.target.value
                                    })}>
                                    <option value="">Select a reason</option>
                                    <option value="Fake Product">Fake Product</option>
                                    <option value="Wrong Item Delivered">Wrong Item Delivered</option>
                                    <option value="Item Not Delivered">Item Not Delivered</option>
                                    <option value="Scam / Fraud">Scam / Fraud</option>
                                    <option value="Poor Quality">Poor Quality</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Description</label>
                                <textarea style={styles.textarea}
                                    placeholder="Describe the issue in detail..."
                                    value={reportForm.description}
                                    onChange={e => setReportForm({
                                        ...reportForm, description: e.target.value
                                    })}
                                    rows={4} required />
                            </div>
                            <div style={styles.modalActions}>
                                <button type="button" style={styles.cancelBtn}
                                    onClick={() => setShowReportModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit"
                                    style={reportLoading ? styles.reportBtnDisabled : styles.reportBtn}
                                    disabled={reportLoading}>
                                    {reportLoading ? '⏳ Submitting...' : '🚨 Submit Report'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* PRODUCTS */}
            <div style={styles.content}>
                <div style={styles.sectionHeader}>
                    <h2 style={styles.sectionTitle}>
                        {searchKeyword ? `Results for "${searchKeyword}"` : '🔥 All Products'}
                    </h2>
                    <span style={styles.countBadge}>{products.length} products</span>
                </div>

                {loading ? (
                    <div style={styles.centerBox}>
                        <p style={styles.loadingText}>⏳ Loading products...</p>
                    </div>
                ) : products.length === 0 ? (
                    <div style={styles.centerBox}>
                        <p style={{ fontSize: '48px' }}>🔍</p>
                        <p style={styles.emptyText}>No products found</p>
                        <button style={styles.clearBtn} onClick={() => {
                            setSearchKeyword('');
                            fetchProducts();
                        }}>Clear Search</button>
                    </div>
                ) : (
                    <div style={styles.grid}>
                        {products.map(product => (
                            <div key={product.productId} style={styles.card}>
                                <div style={styles.imgWrapper}>
                                    <img
                                        src={product.imageUrl ||
                                            'https://via.placeholder.com/300x200'}
                                        alt={product.name}
                                        style={styles.img}
                                    />
                                    {product.category?.name && (
                                        <div style={styles.catBadge}>
                                            {product.category.name}
                                        </div>
                                    )}
                                </div>
                                <div style={styles.cardBody}>
                                    <h3 style={styles.productName}>{product.name}</h3>
                                    <p style={styles.sellerTag}>
                                        🏪 {product.seller?.name || 'Unknown Seller'}
                                    </p>
                                    <p style={styles.productDesc}>
                                        {product.description?.substring(0, 65)}...
                                    </p>
                                    <div style={styles.cardFooter}>
                                        <div>
                                            <p style={styles.price}>₹{product.price}</p>
                                            <p style={styles.stockText}>
                                                {product.stockQuantity > 0
                                                    ? `✅ In Stock`
                                                    : '❌ Out of Stock'}
                                            </p>
                                        </div>
                                        <button
                                            style={product.stockQuantity > 0
                                                ? styles.addBtn : styles.addBtnDisabled}
                                            onClick={() => handleAddToCart(product.productId)}
                                            disabled={product.stockQuantity === 0}>
                                            Add to Cart
                                        </button>
                                    </div>
                                    {/* REPORT BUTTON */}
                                    <button style={styles.reportSellerBtn}
                                        onClick={() => handleOpenReport(product)}>
                                        🚨 Report Seller
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* FOOTER */}
            <footer style={styles.footer}>
                <p style={styles.footerText}>
                    © 2025 ShopHub — Multi-Vendor Marketplace Platform
                </p>
            </footer>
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
    logo: { fontSize: '22px', fontWeight: 'bold', color: C.orange, margin: 0 },
    searchForm: { flex: 1, maxWidth: '500px', margin: '0 24px' },
    searchBox: {
        display: 'flex', alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: '10px', border: '1px solid rgba(255,255,255,0.2)',
        overflow: 'hidden'
    },
    searchIcon: { padding: '0 12px', fontSize: '14px' },
    searchInput: {
        flex: 1, padding: '10px 0', border: 'none',
        backgroundColor: 'transparent', fontSize: '14px',
        outline: 'none', color: 'white'
    },
    searchBtn: {
        padding: '10px 20px', backgroundColor: C.orange,
        color: 'white', border: 'none', cursor: 'pointer',
        fontSize: '14px', fontWeight: 'bold'
    },
    navRight: { display: 'flex', alignItems: 'center', gap: '8px' },
    navBtn: {
        padding: '8px 14px', backgroundColor: 'rgba(255,255,255,0.1)',
        border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px',
        cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: 'white'
    },
    userBadge: {
        padding: '8px 14px', backgroundColor: 'rgba(249,115,22,0.2)',
        borderRadius: '8px', fontSize: '13px',
        fontWeight: '600', color: C.orange,
        border: '1px solid rgba(249,115,22,0.3)'
    },
    logoutBtn: {
        padding: '8px 14px', backgroundColor: 'rgba(220,38,38,0.15)',
        color: '#FCA5A5', border: '1px solid rgba(220,38,38,0.3)',
        borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600'
    },
    hero: {
        background: `linear-gradient(135deg, ${C.dark} 0%, #334155 100%)`,
        padding: '48px 32px', borderBottom: `3px solid ${C.orange}`
    },
    heroContent: { maxWidth: '600px', margin: '0 auto', textAlign: 'center' },
    heroTitle: { fontSize: '32px', fontWeight: 'bold', color: 'white', marginBottom: '12px' },
    heroSub: { fontSize: '16px', color: '#94A3B8', marginBottom: '24px' },
    heroBadges: { display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' },
    badge: {
        backgroundColor: 'rgba(249,115,22,0.15)', color: C.orange,
        padding: '6px 16px', borderRadius: '20px',
        fontSize: '13px', fontWeight: '600',
        border: '1px solid rgba(249,115,22,0.3)'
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
    // Report Modal
    modalOverlay: {
        position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 2000
    },
    modalBox: {
        backgroundColor: C.white, borderRadius: '20px',
        padding: '28px', width: '480px', maxWidth: '95vw',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
    },
    modalHeader: {
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: '16px'
    },
    modalTitle: { fontSize: '18px', fontWeight: 'bold', color: C.dark, margin: 0 },
    modalClose: {
        background: 'none', border: 'none', fontSize: '20px',
        cursor: 'pointer', color: C.gray, padding: '4px 8px'
    },
    modalSellerInfo: {
        backgroundColor: '#FEF2F2', borderRadius: '10px',
        padding: '12px 16px', marginBottom: '16px',
        border: '1px solid #FECACA'
    },
    modalSellerLabel: { fontSize: '12px', color: C.gray, margin: '0 0 4px' },
    modalProductName: { fontSize: '14px', fontWeight: 'bold', color: C.dark, margin: '0 0 4px' },
    modalSellerName: { fontSize: '13px', color: C.orange, margin: 0 },
    inputGroup: { marginBottom: '16px' },
    label: {
        display: 'block', fontSize: '13px',
        fontWeight: '600', color: '#374151', marginBottom: '6px'
    },
    input: {
        width: '100%', padding: '11px 14px', borderRadius: '10px',
        border: `1.5px solid ${C.border}`, fontSize: '14px',
        boxSizing: 'border-box', outline: 'none'
    },
    textarea: {
        width: '100%', padding: '11px 14px', borderRadius: '10px',
        border: `1.5px solid ${C.border}`, fontSize: '14px',
        boxSizing: 'border-box', outline: 'none',
        fontFamily: 'Segoe UI, sans-serif', resize: 'vertical'
    },
    modalActions: { display: 'flex', gap: '12px', justifyContent: 'flex-end' },
    cancelBtn: {
        padding: '10px 20px', backgroundColor: C.light,
        color: C.gray, border: `1px solid ${C.border}`,
        borderRadius: '10px', cursor: 'pointer', fontSize: '14px'
    },
    reportBtn: {
        padding: '10px 20px', backgroundColor: C.red,
        color: 'white', border: 'none',
        borderRadius: '10px', cursor: 'pointer',
        fontSize: '14px', fontWeight: 'bold'
    },
    reportBtnDisabled: {
        padding: '10px 20px', backgroundColor: '#94A3B8',
        color: 'white', border: 'none',
        borderRadius: '10px', cursor: 'not-allowed', fontSize: '14px'
    },
    content: { padding: '32px', maxWidth: '1400px', margin: '0 auto' },
    sectionHeader: {
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', marginBottom: '24px'
    },
    sectionTitle: { fontSize: '22px', fontWeight: 'bold', color: C.dark },
    countBadge: {
        backgroundColor: 'rgba(249,115,22,0.1)', color: C.orange,
        padding: '4px 14px', borderRadius: '20px',
        fontSize: '13px', fontWeight: '600',
        border: '1px solid rgba(249,115,22,0.2)'
    },
    centerBox: { textAlign: 'center', padding: '80px', color: C.gray },
    loadingText: { fontSize: '18px' },
    emptyText: { fontSize: '18px', marginBottom: '16px' },
    clearBtn: {
        padding: '10px 24px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '8px',
        cursor: 'pointer', fontSize: '14px', fontWeight: 'bold'
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
        gap: '24px'
    },
    card: {
        backgroundColor: C.white, borderRadius: '16px',
        overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        transition: 'transform 0.2s, box-shadow 0.2s'
    },
    imgWrapper: { position: 'relative' },
    img: { width: '100%', height: '200px', objectFit: 'cover' },
    catBadge: {
        position: 'absolute', top: '10px', left: '10px',
        backgroundColor: C.orange, color: 'white',
        padding: '4px 10px', borderRadius: '20px',
        fontSize: '11px', fontWeight: '700', textTransform: 'uppercase'
    },
    cardBody: { padding: '16px' },
    productName: {
        fontSize: '15px', fontWeight: 'bold',
        color: C.dark, marginBottom: '4px'
    },
    sellerTag: {
        fontSize: '12px', color: C.orange,
        marginBottom: '6px', fontWeight: '600'
    },
    productDesc: {
        fontSize: '12px', color: '#94A3B8',
        marginBottom: '14px', lineHeight: 1.5
    },
    cardFooter: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
        marginBottom: '10px'
    },
    price: { fontSize: '20px', fontWeight: 'bold', color: C.dark, margin: 0 },
    stockText: { fontSize: '11px', color: C.gray, margin: '4px 0 0' },
    addBtn: {
        padding: '8px 16px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '8px',
        cursor: 'pointer', fontSize: '13px', fontWeight: 'bold'
    },
    addBtnDisabled: {
        padding: '8px 16px', backgroundColor: '#E2E8F0',
        color: '#94A3B8', border: 'none', borderRadius: '8px',
        cursor: 'not-allowed', fontSize: '13px'
    },
    reportSellerBtn: {
        width: '100%', padding: '7px', backgroundColor: '#FEF2F2',
        color: C.red, border: `1px solid #FECACA`,
        borderRadius: '8px', cursor: 'pointer',
        fontSize: '12px', fontWeight: '600', marginTop: '4px'
    },
    footer: {
        backgroundColor: C.dark, padding: '24px',
        textAlign: 'center', marginTop: '48px'
    },
    footerText: { color: '#475569', fontSize: '13px', margin: 0 }
};

export default Home;