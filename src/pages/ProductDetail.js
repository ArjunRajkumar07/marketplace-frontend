import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getProductById, addToCart, submitScamReport } from '../services/api';

const C = {
    orange: '#F97316', dark: '#1E293B', gray: '#64748B',
    light: '#F1F5F9', white: '#FFFFFF', border: '#E2E8F0',
    green: '#16A34A', red: '#DC2626', navy: '#131921'
};

const staticReviews = [
    { id: 1, name: 'Rahul M.', rating: 5, date: '12 May 2025', comment: 'Excellent product! Exactly as described. Fast delivery too.' },
    { id: 2, name: 'Priya S.', rating: 4, date: '3 Apr 2025', comment: 'Good quality, packaging was neat. Would recommend.' },
    { id: 3, name: 'Amit K.', rating: 4, date: '18 Mar 2025', comment: 'Value for money. Works perfectly fine.' },
    { id: 4, name: 'Sneha R.', rating: 5, date: '2 Feb 2025', comment: 'Loved it! Great build quality and quick dispatch.' },
];

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('success');
    const [showReportModal, setShowReportModal] = useState(false);
    const [reportForm, setReportForm] = useState({ subject: '', description: '' });
    const [reportLoading, setReportLoading] = useState(false);
    const [showDotMenu, setShowDotMenu] = useState(false);
    const [activeTab, setActiveTab] = useState('description');

    useEffect(() => {
        fetchProduct();
    }, [id]);

    const fetchProduct = async () => {
        try {
            const res = await getProductById(id);
            setProduct(res.data);
        } catch { showMsg('❌ Failed to load product.', 'error'); }
        setLoading(false);
    };

    const showMsg = (msg, type = 'success') => {
        setMessage(msg); setMessageType(type);
        setTimeout(() => setMessage(''), 3000);
    };

    const handleAddToCart = async () => {
        if (!user) { navigate('/login'); return; }
        try {
            await addToCart({
                buyerId: String(user.userId),
                productId: String(product.productId),
                quantity: String(quantity)
            });
            showMsg('✅ Added to cart!');
        } catch { showMsg('❌ Failed to add to cart.', 'error'); }
    };

    const handleSubmitReport = async (e) => {
        e.preventDefault();
        if (!reportForm.subject || !reportForm.description.trim()) {
            showMsg('❌ Please fill all fields.', 'error'); return;
        }
        setReportLoading(true);
        try {
            await submitScamReport({
                buyerId: String(user.userId),
                sellerId: String(product.seller?.userId),
                subject: reportForm.subject,
                description: reportForm.description
            });
            setShowReportModal(false);
            showMsg('✅ Report submitted! Admin will review it.');
        } catch { showMsg('❌ Failed to submit report.', 'error'); }
        setReportLoading(false);
    };

    const avgRating = (staticReviews.reduce((a, r) => a + r.rating, 0) / staticReviews.length).toFixed(1);

    const renderStars = (rating) =>
        Array.from({ length: 5 }, (_, i) => (
            <span key={i} style={{ color: i < rating ? '#F59E0B' : '#D1D5DB', fontSize: '16px' }}>★</span>
        ));

    if (loading) return (
        <div style={styles.loadingPage}>
            <div style={styles.spinner}></div>
            <p style={{ color: C.gray }}>Loading product...</p>
        </div>
    );

    if (!product) return (
        <div style={styles.loadingPage}>
            <p style={{ fontSize: 48 }}>😕</p>
            <p>Product not found</p>
            <button style={styles.backBtn} onClick={() => navigate('/home')}>← Back to Home</button>
        </div>
    );

    const mrp = Math.round(product.price * 1.2);
    const discount = Math.round(((mrp - product.price) / mrp) * 100);

    return (
        <div style={styles.page}>

            {/* NAVBAR */}
            <nav style={styles.navbar}>
                <h1 style={styles.logo} onClick={() => navigate('/home')}>🛒 ShopHub</h1>
                <div style={styles.navRight}>
                    <button style={styles.navBtn} onClick={() => navigate('/cart')}>🛒 Cart</button>
                    <button style={styles.navBtn} onClick={() => navigate('/orders')}>📦 Orders</button>
                    <button style={styles.navBtnBack} onClick={() => navigate('/home')}>← Back</button>
                </div>
            </nav>

            {/* BREADCRUMB */}
            <div style={styles.breadcrumb}>
                <span style={styles.breadLink} onClick={() => navigate('/home')}>Home</span>
                <span style={styles.breadSep}> / </span>
                <span style={styles.breadLink}>{product.category?.name || 'Products'}</span>
                <span style={styles.breadSep}> / </span>
                <span style={styles.breadCurrent}>{product.name}</span>
            </div>

            {/* TOAST */}
            {message && (
                <div style={messageType === 'success' ? styles.toast : styles.toastError}>
                    {message}
                </div>
            )}

            {/* REPORT MODAL */}
            {showReportModal && (
                <div style={styles.overlay} onClick={() => setShowReportModal(false)}>
                    <div style={styles.modal} onClick={e => e.stopPropagation()}>
                        <div style={styles.modalHead}>
                            <h3 style={styles.modalTitle}>🚨 Report Seller</h3>
                            <button style={styles.modalClose} onClick={() => setShowReportModal(false)}>✕</button>
                        </div>
                        <div style={styles.reportInfo}>
                            <p style={styles.reportInfoLabel}>Reporting seller of:</p>
                            <p style={styles.reportProductName}>{product.name}</p>
                            <p style={styles.reportSellerName}>🏪 {product.seller?.name}</p>
                        </div>
                        <form onSubmit={handleSubmitReport}>
                            <div style={styles.fGroup}>
                                <label style={styles.fLabel}>Reason</label>
                                <select style={styles.fInput}
                                    value={reportForm.subject}
                                    onChange={e => setReportForm({ ...reportForm, subject: e.target.value })}>
                                    <option value="">Select a reason</option>
                                    <option>Fake Product</option>
                                    <option>Wrong Item Delivered</option>
                                    <option>Item Not Delivered</option>
                                    <option>Scam / Fraud</option>
                                    <option>Poor Quality</option>
                                    <option>Other</option>
                                </select>
                            </div>
                            <div style={styles.fGroup}>
                                <label style={styles.fLabel}>Description</label>
                                <textarea style={styles.fTextarea}
                                    placeholder="Describe the issue..."
                                    value={reportForm.description}
                                    onChange={e => setReportForm({ ...reportForm, description: e.target.value })}
                                    rows={4} />
                            </div>
                            <div style={styles.modalActions}>
                                <button type="button" style={styles.btnGray}
                                    onClick={() => setShowReportModal(false)}>Cancel</button>
                                <button type="submit"
                                    style={reportLoading ? styles.btnDisabled : styles.btnRed}
                                    disabled={reportLoading}>
                                    {reportLoading ? '⏳ Submitting...' : '🚨 Submit Report'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div style={styles.content}>
                {/* TOP SECTION */}
                <div style={styles.topSection}>

                    {/* IMAGE */}
                    <div style={styles.imageSection}>
                        <img
                            src={product.imageUrl || 'https://via.placeholder.com/500x400'}
                            alt={product.name}
                            style={styles.mainImage}
                        />
                        {product.category?.name && (
                            <span style={styles.catBadge}>{product.category.name}</span>
                        )}
                    </div>

                    {/* PRODUCT INFO */}
                    <div style={styles.infoSection}>

                        {/* Title + 3-dot */}
                        <div style={styles.titleRow}>
                            <h1 style={styles.productTitle}>{product.name}</h1>
                            <div style={{ position: 'relative' }}>
                                <button style={styles.dotBtn}
                                    onClick={() => setShowDotMenu(!showDotMenu)}>⋮</button>
                                {showDotMenu && (
                                    <div style={styles.dotDropdown}>
                                        <button style={styles.dotOption}
                                            onClick={() => {
                                                if (!user) { navigate('/login'); return; }
                                                setShowDotMenu(false);
                                                setReportForm({ subject: '', description: '' });
                                                setShowReportModal(true);
                                            }}>
                                            🚨 Report Seller
                                        </button>
                                        <button style={styles.dotOption}
                                            onClick={() => {
                                                navigator.clipboard?.writeText(window.location.href);
                                                showMsg('🔗 Link copied!');
                                                setShowDotMenu(false);
                                            }}>
                                            🔗 Share Product
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Seller */}
                        <p style={styles.sellerLine}>
                            Sold by <span style={styles.sellerName}>🏪 {product.seller?.name || 'Unknown Seller'}</span>
                        </p>

                        {/* Rating summary */}
                        <div style={styles.ratingRow}>
                            <span style={styles.ratingNum}>{avgRating}</span>
                            <div style={styles.starsRow}>{renderStars(Math.round(avgRating))}</div>
                            <span style={styles.ratingCount}>({staticReviews.length} reviews)</span>
                        </div>

                        <div style={styles.divider} />

                        {/* Price */}
                        <div style={styles.priceBlock}>
                            <span style={styles.price}>₹{product.price}</span>
                            <span style={styles.mrp}>₹{mrp}</span>
                            <span style={styles.discountBadge}>{discount}% off</span>
                        </div>
                        <p style={styles.freeDelivery}>🚚 Free delivery on this order</p>

                        <div style={styles.divider} />

                        {/* Stock */}
                        <div style={styles.stockRow}>
                            {product.stockQuantity > 0 ? (
                                <>
                                    <span style={styles.inStock}>✅ In Stock</span>
                                    <span style={styles.stockCount}>({product.stockQuantity} units available)</span>
                                </>
                            ) : (
                                <span style={styles.outOfStock}>❌ Out of Stock</span>
                            )}
                        </div>

                        {/* Add to Cart */}
                        {product.stockQuantity > 0 && (
                            <button style={styles.addCartBtn} onClick={handleAddToCart}>
                                🛒 Add to Cart
                            </button>
                        )}

                        {/* Trust badges */}
                        <div style={styles.badges}>
                            <div style={styles.badge}>🔒 Secure Payment</div>
                            <div style={styles.badge}>↩️ Easy Returns</div>
                            <div style={styles.badge}>✅ Verified Seller</div>
                        </div>
                    </div>
                </div>

                {/* TABS — Description / Seller Info / Reviews */}
                <div style={styles.tabsSection}>
                    <div style={styles.tabBar}>
                        {[
                            { id: 'description', label: '📋 Description' },
                            { id: 'seller', label: '🏪 Seller Info' },
                            { id: 'reviews', label: `⭐ Reviews (${staticReviews.length})` },
                        ].map(tab => (
                            <button key={tab.id}
                                style={activeTab === tab.id ? styles.tabActive : styles.tab}
                                onClick={() => setActiveTab(tab.id)}>
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <div style={styles.tabContent}>

                        {/* DESCRIPTION TAB */}
                        {activeTab === 'description' && (
                            <div>
                                <h3 style={styles.tabHeading}>Product Description</h3>
                                <p style={styles.descText}>
                                    {product.description || 'No description available for this product.'}
                                </p>
                                <div style={styles.specGrid}>
                                    <div style={styles.specItem}>
                                        <span style={styles.specKey}>Category</span>
                                        <span style={styles.specVal}>{product.category?.name || '—'}</span>
                                    </div>
                                    <div style={styles.specItem}>
                                        <span style={styles.specKey}>Stock</span>
                                        <span style={styles.specVal}>{product.stockQuantity} units</span>
                                    </div>
                                    <div style={styles.specItem}>
                                        <span style={styles.specKey}>Price</span>
                                        <span style={styles.specVal}>₹{product.price}</span>
                                    </div>
                                    <div style={styles.specItem}>
                                        <span style={styles.specKey}>Delivery</span>
                                        <span style={styles.specVal}>Free</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* SELLER INFO TAB */}
                        {activeTab === 'seller' && (
                            <div style={styles.sellerCard}>
                                <div style={styles.sellerAvatar}>
                                    {product.seller?.name?.charAt(0)?.toUpperCase() || 'S'}
                                </div>
                                <div style={styles.sellerDetails}>
                                    <h3 style={styles.sellerCardName}>{product.seller?.name || 'Unknown Seller'}</h3>
                                    <p style={styles.sellerEmail}>📧 {product.seller?.email || '—'}</p>
                                    <div style={styles.sellerStats}>
                                        <div style={styles.statBox}>
                                            <span style={styles.statNum}>4.6</span>
                                            <span style={styles.statLabel}>Seller Rating</span>
                                        </div>
                                        <div style={styles.statBox}>
                                            <span style={styles.statNum}>98%</span>
                                            <span style={styles.statLabel}>Positive Feedback</span>
                                        </div>
                                        <div style={styles.statBox}>
                                            <span style={styles.statNum}>500+</span>
                                            <span style={styles.statLabel}>Orders Fulfilled</span>
                                        </div>
                                    </div>
                                    <button style={styles.reportSellerBtn}
                                        onClick={() => {
                                            if (!user) { navigate('/login'); return; }
                                            setReportForm({ subject: '', description: '' });
                                            setShowReportModal(true);
                                        }}>
                                        🚨 Report this Seller
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* REVIEWS TAB */}
                        {activeTab === 'reviews' && (
                            <div>
                                {/* Rating summary bar */}
                                <div style={styles.ratingSummary}>
                                    <div style={styles.ratingBig}>
                                        <span style={styles.ratingBigNum}>{avgRating}</span>
                                        <div>{renderStars(Math.round(avgRating))}</div>
                                        <span style={styles.ratingTotal}>{staticReviews.length} reviews</span>
                                    </div>
                                    <div style={styles.ratingBars}>
                                        {[5, 4, 3, 2, 1].map(star => {
                                            const count = staticReviews.filter(r => r.rating === star).length;
                                            const pct = Math.round((count / staticReviews.length) * 100);
                                            return (
                                                <div key={star} style={styles.ratingBarRow}>
                                                    <span style={styles.ratingBarLabel}>{star} ★</span>
                                                    <div style={styles.ratingBarTrack}>
                                                        <div style={{ ...styles.ratingBarFill, width: `${pct}%` }} />
                                                    </div>
                                                    <span style={styles.ratingBarPct}>{pct}%</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Individual reviews */}
                                <div style={styles.reviewsList}>
                                    {staticReviews.map(review => (
                                        <div key={review.id} style={styles.reviewCard}>
                                            <div style={styles.reviewHeader}>
                                                <div style={styles.reviewAvatar}>
                                                    {review.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p style={styles.reviewName}>{review.name}</p>
                                                    <p style={styles.reviewDate}>{review.date}</p>
                                                </div>
                                                <div style={styles.reviewStars}>
                                                    {renderStars(review.rating)}
                                                </div>
                                            </div>
                                            <p style={styles.reviewText}>{review.comment}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const styles = {
    page: { minHeight: '100vh', backgroundColor: C.light, fontFamily: 'Segoe UI, sans-serif' },
    loadingPage: {
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: '16px',
        fontFamily: 'Segoe UI, sans-serif', color: C.dark
    },
    spinner: {
        width: '48px', height: '48px', borderRadius: '50%',
        border: '4px solid #E2E8F0', borderTop: `4px solid ${C.orange}`,
        animation: 'spin 1s linear infinite'
    },
    navbar: {
        backgroundColor: C.navy, padding: '0 32px', height: '64px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        position: 'sticky', top: 0, zIndex: 100,
        boxShadow: '0 2px 12px rgba(0,0,0,0.3)'
    },
    logo: { fontSize: '22px', fontWeight: 'bold', color: C.orange, margin: 0, cursor: 'pointer' },
    navRight: { display: 'flex', gap: '10px', alignItems: 'center' },
    navBtn: {
        padding: '8px 16px', backgroundColor: 'transparent',
        color: 'white', border: '1px solid rgba(255,255,255,0.2)',
        borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
    },
    navBtnBack: {
        padding: '8px 16px', backgroundColor: 'rgba(249,115,22,0.15)',
        color: C.orange, border: `1px solid rgba(249,115,22,0.3)`,
        borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600'
    },
    breadcrumb: {
        padding: '12px 32px', backgroundColor: C.white,
        borderBottom: `1px solid ${C.border}`, fontSize: '13px'
    },
    breadLink: { color: C.orange, cursor: 'pointer', fontWeight: '600' },
    breadSep: { color: C.gray, margin: '0 6px' },
    breadCurrent: { color: C.gray },
    toast: {
        position: 'fixed', top: '80px', right: '24px',
        backgroundColor: C.green, color: 'white',
        padding: '14px 24px', borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)', zIndex: 1000,
        fontSize: '14px', fontWeight: '600'
    },
    toastError: {
        position: 'fixed', top: '80px', right: '24px',
        backgroundColor: C.red, color: 'white',
        padding: '14px 24px', borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)', zIndex: 1000,
        fontSize: '14px', fontWeight: '600'
    },
    overlay: {
        position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000
    },
    modal: {
        backgroundColor: C.white, borderRadius: '20px', padding: '28px',
        width: '480px', maxWidth: '95vw', boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
    },
    modalHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
    modalTitle: { fontSize: '18px', fontWeight: 'bold', color: C.dark, margin: 0 },
    modalClose: { background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: C.gray },
    reportInfo: {
        backgroundColor: '#FEF2F2', borderRadius: '10px',
        padding: '12px 16px', marginBottom: '16px', border: '1px solid #FECACA'
    },
    reportInfoLabel: { fontSize: '12px', color: C.gray, margin: '0 0 4px' },
    reportProductName: { fontSize: '14px', fontWeight: 'bold', color: C.dark, margin: '0 0 4px' },
    reportSellerName: { fontSize: '13px', color: C.orange, margin: 0 },
    fGroup: { marginBottom: '14px' },
    fLabel: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' },
    fInput: {
        width: '100%', padding: '10px 14px', borderRadius: '10px',
        border: `1.5px solid ${C.border}`, fontSize: '14px',
        boxSizing: 'border-box', outline: 'none'
    },
    fTextarea: {
        width: '100%', padding: '10px 14px', borderRadius: '10px',
        border: `1.5px solid ${C.border}`, fontSize: '14px',
        boxSizing: 'border-box', outline: 'none',
        fontFamily: 'Segoe UI, sans-serif', resize: 'vertical'
    },
    modalActions: { display: 'flex', gap: '12px', justifyContent: 'flex-end' },
    btnGray: {
        padding: '10px 20px', backgroundColor: C.light,
        color: C.gray, border: `1px solid ${C.border}`,
        borderRadius: '10px', cursor: 'pointer', fontSize: '14px'
    },
    btnRed: {
        padding: '10px 20px', backgroundColor: C.red, color: 'white',
        border: 'none', borderRadius: '10px', cursor: 'pointer',
        fontSize: '14px', fontWeight: 'bold'
    },
    btnDisabled: {
        padding: '10px 20px', backgroundColor: '#94A3B8', color: 'white',
        border: 'none', borderRadius: '10px', cursor: 'not-allowed', fontSize: '14px'
    },
    content: { padding: '32px', maxWidth: '1200px', margin: '0 auto' },
    topSection: { display: 'flex', gap: '40px', marginBottom: '40px', alignItems: 'flex-start' },
    imageSection: { position: 'relative', flexShrink: 0 },
    mainImage: {
        width: '420px', height: '380px', objectFit: 'cover',
        borderRadius: '16px', border: `1px solid ${C.border}`,
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
    },
    catBadge: {
        position: 'absolute', top: '12px', left: '12px',
        backgroundColor: C.orange, color: 'white',
        padding: '4px 12px', borderRadius: '20px',
        fontSize: '11px', fontWeight: '700', textTransform: 'uppercase'
    },
    infoSection: { flex: 1 },
    titleRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '8px' },
    productTitle: { fontSize: '24px', fontWeight: 'bold', color: C.dark, margin: 0, lineHeight: 1.3 },
    dotBtn: {
        width: '36px', height: '36px', borderRadius: '50%',
        backgroundColor: C.light, color: C.dark,
        border: `1px solid ${C.border}`, cursor: 'pointer',
        fontSize: '20px', display: 'flex', alignItems: 'center',
        justifyContent: 'center', flexShrink: 0
    },
    dotDropdown: {
        position: 'absolute', top: '42px', right: 0,
        backgroundColor: C.white, borderRadius: '10px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
        border: `1px solid ${C.border}`, minWidth: '160px', zIndex: 500
    },
    dotOption: {
        display: 'block', width: '100%', padding: '12px 16px',
        backgroundColor: 'transparent', border: 'none',
        textAlign: 'left', cursor: 'pointer', fontSize: '13px',
        fontWeight: '600', color: C.dark
    },
    sellerLine: { fontSize: '14px', color: C.gray, marginBottom: '12px' },
    sellerName: { color: C.orange, fontWeight: '700' },
    ratingRow: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' },
    ratingNum: { fontSize: '18px', fontWeight: 'bold', color: C.dark },
    starsRow: { display: 'flex' },
    ratingCount: { fontSize: '13px', color: C.gray },
    divider: { height: '1px', backgroundColor: C.border, margin: '16px 0' },
    priceBlock: { display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '8px' },
    price: { fontSize: '32px', fontWeight: 'bold', color: C.dark },
    mrp: { fontSize: '16px', color: '#94A3B8', textDecoration: 'line-through' },
    discountBadge: {
        backgroundColor: '#DCFCE7', color: C.green,
        padding: '3px 10px', borderRadius: '20px',
        fontSize: '13px', fontWeight: '700'
    },
    freeDelivery: { fontSize: '13px', color: C.green, fontWeight: '600', margin: '0 0 16px' },
    stockRow: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' },
    inStock: { fontSize: '14px', fontWeight: '700', color: C.green },
    outOfStock: { fontSize: '14px', fontWeight: '700', color: C.red },
    stockCount: { fontSize: '13px', color: C.gray },
    addCartBtn: {
        width: '100%', padding: '14px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '12px',
        cursor: 'pointer', fontSize: '16px', fontWeight: 'bold',
        boxShadow: '0 4px 14px rgba(249,115,22,0.35)',
        marginBottom: '16px'
    },
    badges: { display: 'flex', gap: '10px', flexWrap: 'wrap' },
    badge: {
        padding: '6px 14px', backgroundColor: C.light,
        borderRadius: '20px', fontSize: '12px',
        fontWeight: '600', color: C.gray, border: `1px solid ${C.border}`
    },
    backBtn: {
        padding: '10px 24px', backgroundColor: C.orange, color: 'white',
        border: 'none', borderRadius: '8px', cursor: 'pointer',
        fontSize: '14px', fontWeight: 'bold'
    },
    // TABS
    tabsSection: {
        backgroundColor: C.white, borderRadius: '16px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'hidden'
    },
    tabBar: {
        display: 'flex', borderBottom: `1px solid ${C.border}`,
        backgroundColor: '#F8FAFC'
    },
    tab: {
        padding: '16px 28px', backgroundColor: 'transparent',
        border: 'none', cursor: 'pointer', fontSize: '14px',
        fontWeight: '600', color: C.gray
    },
    tabActive: {
        padding: '16px 28px', backgroundColor: 'transparent',
        border: 'none', cursor: 'pointer', fontSize: '14px',
        fontWeight: '700', color: C.orange,
        borderBottom: `3px solid ${C.orange}`
    },
    tabContent: { padding: '28px' },
    tabHeading: { fontSize: '17px', fontWeight: 'bold', color: C.dark, marginBottom: '12px' },
    descText: { fontSize: '15px', color: '#374151', lineHeight: 1.7, marginBottom: '24px' },
    specGrid: {
        display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '12px'
    },
    specItem: {
        backgroundColor: C.light, borderRadius: '10px',
        padding: '14px 16px', display: 'flex',
        justifyContent: 'space-between', alignItems: 'center'
    },
    specKey: { fontSize: '13px', color: C.gray, fontWeight: '600' },
    specVal: { fontSize: '13px', color: C.dark, fontWeight: '700' },
    // Seller tab
    sellerCard: {
        display: 'flex', gap: '24px', alignItems: 'flex-start'
    },
    sellerAvatar: {
        width: '72px', height: '72px', borderRadius: '50%',
        backgroundColor: C.orange, color: 'white',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '28px', fontWeight: 'bold', flexShrink: 0
    },
    sellerDetails: { flex: 1 },
    sellerCardName: { fontSize: '20px', fontWeight: 'bold', color: C.dark, margin: '0 0 4px' },
    sellerEmail: { fontSize: '14px', color: C.gray, marginBottom: '20px' },
    sellerStats: { display: 'flex', gap: '16px', marginBottom: '20px' },
    statBox: {
        backgroundColor: C.light, borderRadius: '10px',
        padding: '12px 20px', textAlign: 'center',
        border: `1px solid ${C.border}`
    },
    statNum: { display: 'block', fontSize: '20px', fontWeight: 'bold', color: C.dark },
    statLabel: { fontSize: '11px', color: C.gray, fontWeight: '600' },
    reportSellerBtn: {
        padding: '10px 20px', backgroundColor: '#FEF2F2',
        color: C.red, border: '1px solid #FECACA',
        borderRadius: '10px', cursor: 'pointer',
        fontSize: '14px', fontWeight: '600'
    },
    // Reviews tab
    ratingSummary: {
        display: 'flex', gap: '40px', alignItems: 'center',
        marginBottom: '28px', padding: '20px',
        backgroundColor: C.light, borderRadius: '12px'
    },
    ratingBig: { textAlign: 'center', flexShrink: 0 },
    ratingBigNum: { display: 'block', fontSize: '48px', fontWeight: 'bold', color: C.dark },
    ratingTotal: { fontSize: '13px', color: C.gray },
    ratingBars: { flex: 1 },
    ratingBarRow: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' },
    ratingBarLabel: { fontSize: '13px', color: C.gray, width: '28px', textAlign: 'right' },
    ratingBarTrack: {
        flex: 1, height: '8px', backgroundColor: '#E2E8F0',
        borderRadius: '4px', overflow: 'hidden'
    },
    ratingBarFill: { height: '100%', backgroundColor: '#F59E0B', borderRadius: '4px' },
    ratingBarPct: { fontSize: '12px', color: C.gray, width: '32px' },
    reviewsList: { display: 'flex', flexDirection: 'column', gap: '16px' },
    reviewCard: {
        padding: '18px', backgroundColor: C.light,
        borderRadius: '12px', border: `1px solid ${C.border}`
    },
    reviewHeader: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' },
    reviewAvatar: {
        width: '38px', height: '38px', borderRadius: '50%',
        backgroundColor: C.orange, color: 'white',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 'bold', fontSize: '15px', flexShrink: 0
    },
    reviewName: { fontSize: '14px', fontWeight: 'bold', color: C.dark, margin: 0 },
    reviewDate: { fontSize: '12px', color: C.gray, margin: '2px 0 0' },
    reviewStars: { marginLeft: 'auto', display: 'flex' },
    reviewText: { fontSize: '14px', color: '#374151', lineHeight: 1.6, margin: 0 }
};

export default ProductDetail;