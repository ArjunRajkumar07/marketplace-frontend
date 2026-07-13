import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllProducts, searchProducts, addToCart } from '../services/api';

const C = {
    orange: '#F97316', dark: '#1E293B', gray: '#64748B',
    light: '#F1F5F9', white: '#FFFFFF', border: '#E2E8F0',
    green: '#16A34A', red: '#DC2626', navy: '#131921'
};

const categories = ['All', 'Electronics', 'Clothing', 'Books', 'Home & Kitchen', 'Sports'];

const Home = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));
    const [products, setProducts] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchKeyword, setSearchKeyword] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('success');
    const [openDotMenu, setOpenDotMenu] = useState(null);
    const dotMenuRef = useRef(null);

    useEffect(() => { fetchProducts(); }, []);

    useEffect(() => {
        const handler = (e) => {
            if (dotMenuRef.current && !dotMenuRef.current.contains(e.target)) {
                setOpenDotMenu(null);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await getAllProducts();
            setProducts(res.data);
            setFiltered(res.data);
        } catch (err) { console.error(err); }
        setLoading(false);
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchKeyword.trim()) { fetchProducts(); return; }
        try {
            const res = await searchProducts(searchKeyword);
            setFiltered(res.data);
            setActiveCategory('All');
        } catch (err) { console.error(err); }
    };

    const handleCategory = (cat) => {
        setActiveCategory(cat);
        if (cat === 'All') { setFiltered(products); return; }
        setFiltered(products.filter(p => p.category?.name === cat));
    };

    const showMsg = (msg, type = 'success') => {
        setMessage(msg); setMessageType(type);
        setTimeout(() => setMessage(''), 3000);
    };

    const handleAddToCart = async (e, productId) => {
        e.stopPropagation();
        if (!user) { navigate('/login'); return; }
        try {
            await addToCart({ buyerId: String(user.userId), productId: String(productId), quantity: '1' });
            showMsg('✅ Added to cart!');
        } catch { showMsg('❌ Failed to add to cart.', 'error'); }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const getDiscount = (price) => {
        const mrp = Math.round(price * 1.2);
        return Math.round(((mrp - price) / mrp) * 100);
    };

    const maxDiscount = products.length > 0
        ? Math.max(...products.map(p => getDiscount(p.price)))
        : 20;

    return (
        <div style={styles.page}>

            {/* TOP BAR */}
            <nav style={styles.topBar}>
                <h1 style={styles.logo}>🛒 ShopHub</h1>
                <form onSubmit={handleSearch} style={styles.searchForm}>
                    <div style={styles.searchBox}>
                        <input style={styles.searchInput} type="text"
                            placeholder="Search products, brands and more..."
                            value={searchKeyword}
                            onChange={e => setSearchKeyword(e.target.value)} />
                        <button style={styles.searchBtn} type="submit">🔍</button>
                    </div>
                </form>
                <div style={styles.navRight}>
                    <button style={styles.navBtn} onClick={() => navigate('/cart')}>
                        🛒 <span style={styles.navBtnLabel}>Cart</span>
                    </button>
                    <button style={styles.navBtn} onClick={() => navigate('/orders')}>
                        📦 <span style={styles.navBtnLabel}>Orders</span>
                    </button>
                    {/* ── Show My Dashboard button if user is a SELLER ── */}
                    {user?.role === 'SELLER' && (
                        <button style={styles.dashboardBtn} onClick={() => navigate('/seller')}>
                            🏪 My Dashboard
                        </button>
                    )}
                    <div style={styles.userBadge}>👤 {user?.email?.split('@')[0]}</div>
                    <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
                </div>
            </nav>

            {/* CATEGORY BAR */}
            <div style={styles.catBar}>
                {categories.map(cat => (
                    <button key={cat}
                        style={activeCategory === cat ? styles.catBtnActive : styles.catBtn}
                        onClick={() => handleCategory(cat)}>
                        {cat}
                    </button>
                ))}
            </div>

            {/* HERO BANNER */}
            <div style={styles.hero}>
                <div style={styles.heroInner}>
                    <h2 style={styles.heroTitle}>🎉 Mega Sale — Up to {maxDiscount}% Off!</h2>
                    <p style={styles.heroSub}>Top products from verified sellers across India</p>
                    <div style={styles.heroBadges}>
                        <span style={styles.heroBadge}>🚚 Free Delivery</span>
                        <span style={styles.heroBadge}>🔒 Secure Payments</span>
                        <span style={styles.heroBadge}>↩️ Easy Returns</span>
                    </div>
                </div>
            </div>

            {/* TOAST */}
            {message && (
                <div style={messageType === 'success' ? styles.toast : styles.toastError}>
                    {message}
                </div>
            )}

            {/* PRODUCTS GRID */}
            <div style={styles.content}>
                <div style={styles.sectionHead}>
                    <h2 style={styles.sectionTitle}>
                        {searchKeyword ? `Results for "${searchKeyword}"` : activeCategory === 'All' ? '🔥 All Products' : `📂 ${activeCategory}`}
                    </h2>
                    <span style={styles.countPill}>{filtered.length} products</span>
                </div>

                {loading ? (
                    <div style={styles.center}><p>⏳ Loading products...</p></div>
                ) : filtered.length === 0 ? (
                    <div style={styles.center}>
                        <p style={{ fontSize: 48 }}>🔍</p>
                        <p>No products found</p>
                        <button style={styles.btnOrange} onClick={() => { setSearchKeyword(''); setActiveCategory('All'); fetchProducts(); }}>
                            Clear Search
                        </button>
                    </div>
                ) : (
                    <div style={styles.grid}>
                        {filtered.map(product => {
                            const mrp = Math.round(product.price * 1.2);
                            const discount = getDiscount(product.price);
                            return (
                                <div key={product.productId} style={styles.card}
                                    onClick={() => navigate(`/product/${product.productId}`)}
                                    onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'}
                                    onMouseLeave={e => e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.07)'}>
                                    <div style={styles.imgWrap}>
                                        <img src={product.imageUrl || 'https://via.placeholder.com/300x200'}
                                            alt={product.name} style={styles.img} />
                                        {product.category?.name && (
                                            <span style={styles.catTag}>{product.category.name}</span>
                                        )}
                                        <div style={styles.dotMenuWrap}
                                            ref={openDotMenu === product.productId ? dotMenuRef : null}
                                            onClick={e => e.stopPropagation()}>
                                            <button style={styles.dotBtn}
                                                onClick={() => setOpenDotMenu(
                                                    openDotMenu === product.productId ? null : product.productId
                                                )}>⋮</button>
                                            {openDotMenu === product.productId && (
                                                <div style={styles.dotDropdown}>
                                                    <button style={styles.dotOption}
                                                        onClick={() => { setOpenDotMenu(null); navigate(`/product/${product.productId}`); }}>
                                                        🚨 Report Seller
                                                    </button>
                                                    <button style={styles.dotOption}
                                                        onClick={() => { showMsg('🔗 Link copied!'); setOpenDotMenu(null); }}>
                                                        🔗 Share Product
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div style={styles.cardBody}>
                                        <p style={styles.sellerTag}>🏪 {product.seller?.name || 'Unknown Seller'}</p>
                                        <h3 style={styles.productName}>{product.name}</h3>
                                        <p style={styles.productDesc}>{product.description?.substring(0, 70)}...</p>
                                        <div style={styles.stars}>⭐⭐⭐⭐☆ <span style={styles.ratingCount}>(128)</span></div>
                                        <div style={styles.priceRow}>
                                            <span style={styles.price}>₹{product.price}</span>
                                            <span style={styles.mrp}>₹{mrp}</span>
                                            <span style={styles.discount}>{discount}% off</span>
                                        </div>
                                        <p style={styles.freeDelivery}>🚚 Free delivery</p>
                                        <p style={styles.stockText}>
                                            {product.stockQuantity > 0
                                                ? `✅ In Stock (${product.stockQuantity} left)`
                                                : '❌ Out of Stock'}
                                        </p>
                                        <button
                                            style={product.stockQuantity > 0 ? styles.addBtn : styles.addBtnOff}
                                            onClick={(e) => handleAddToCart(e, product.productId)}
                                            disabled={product.stockQuantity === 0}>
                                            {product.stockQuantity > 0 ? '🛒 Add to Cart' : 'Out of Stock'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* FOOTER */}
            <footer style={styles.footer}>
                <p style={{ color: '#94A3B8', fontSize: 13, margin: 0 }}>
                    © 2025 ShopHub — Multi-Vendor Marketplace
                </p>
            </footer>
        </div>
    );
};

const styles = {
    page: { minHeight: '100vh', backgroundColor: C.light, fontFamily: 'Segoe UI, sans-serif' },
    topBar: {
        backgroundColor: C.navy, padding: '0 24px', height: '64px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: '16px', position: 'sticky', top: 0, zIndex: 100,
        boxShadow: '0 2px 12px rgba(0,0,0,0.3)'
    },
    logo: { fontSize: '22px', fontWeight: 'bold', color: C.orange, margin: 0, whiteSpace: 'nowrap' },
    searchForm: { flex: 1, maxWidth: '560px' },
    searchBox: { display: 'flex', borderRadius: '8px', overflow: 'hidden', border: '2px solid #F97316' },
    searchInput: {
        flex: 1, padding: '10px 16px', border: 'none',
        fontSize: '14px', outline: 'none', backgroundColor: 'white'
    },
    searchBtn: {
        padding: '10px 20px', backgroundColor: C.orange,
        color: 'white', border: 'none', cursor: 'pointer', fontSize: '16px'
    },
    navRight: { display: 'flex', alignItems: 'center', gap: '8px' },
    navBtn: {
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        padding: '6px 12px', backgroundColor: 'transparent',
        border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px',
        cursor: 'pointer', color: 'white', fontSize: '13px', gap: '2px'
    },
    navBtnLabel: { fontSize: '11px', color: '#94A3B8' },
    // ── NEW ──
    dashboardBtn: {
        padding: '7px 13px', backgroundColor: 'rgba(249,115,22,0.2)',
        color: C.orange, border: '1px solid rgba(249,115,22,0.4)',
        borderRadius: '8px', cursor: 'pointer', fontSize: '13px',
        fontWeight: '700', whiteSpace: 'nowrap'
    },
    userBadge: {
        padding: '7px 12px', backgroundColor: 'rgba(249,115,22,0.15)',
        borderRadius: '8px', fontSize: '13px', fontWeight: '600',
        color: C.orange, border: '1px solid rgba(249,115,22,0.3)', whiteSpace: 'nowrap'
    },
    logoutBtn: {
        padding: '7px 12px', backgroundColor: 'rgba(220,38,38,0.15)',
        color: '#FCA5A5', border: '1px solid rgba(220,38,38,0.3)',
        borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
    },
    catBar: {
        backgroundColor: '#1E293B', padding: '0 24px',
        display: 'flex', gap: '4px', overflowX: 'auto',
        borderBottom: '1px solid #334155'
    },
    catBtn: {
        padding: '12px 18px', backgroundColor: 'transparent',
        border: 'none', color: '#94A3B8', cursor: 'pointer',
        fontSize: '13px', fontWeight: '600', whiteSpace: 'nowrap'
    },
    catBtnActive: {
        padding: '12px 18px', backgroundColor: 'transparent',
        border: 'none', color: C.orange, cursor: 'pointer',
        fontSize: '13px', fontWeight: '700', whiteSpace: 'nowrap',
        borderBottom: `3px solid ${C.orange}`
    },
    hero: {
        background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)',
        padding: '40px 24px', borderBottom: `3px solid ${C.orange}`
    },
    heroInner: { maxWidth: '640px', margin: '0 auto', textAlign: 'center' },
    heroTitle: { fontSize: '30px', fontWeight: 'bold', color: 'white', marginBottom: '10px' },
    heroSub: { fontSize: '15px', color: '#94A3B8', marginBottom: '20px' },
    heroBadges: { display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' },
    heroBadge: {
        backgroundColor: 'rgba(249,115,22,0.15)', color: C.orange,
        padding: '6px 16px', borderRadius: '20px', fontSize: '13px',
        fontWeight: '600', border: '1px solid rgba(249,115,22,0.3)'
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
    content: { padding: '28px 24px', maxWidth: '1400px', margin: '0 auto' },
    sectionHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' },
    sectionTitle: { fontSize: '20px', fontWeight: 'bold', color: C.dark },
    countPill: {
        backgroundColor: 'rgba(249,115,22,0.1)', color: C.orange,
        padding: '4px 14px', borderRadius: '20px', fontSize: '13px',
        fontWeight: '600', border: '1px solid rgba(249,115,22,0.2)'
    },
    center: { textAlign: 'center', padding: '80px', color: C.gray, fontSize: '16px' },
    btnOrange: {
        padding: '10px 24px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '8px',
        cursor: 'pointer', fontSize: '14px', fontWeight: 'bold'
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: '20px'
    },
    card: {
        backgroundColor: C.white, borderRadius: '12px',
        overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
        border: `1px solid ${C.border}`,
        transition: 'box-shadow 0.2s', cursor: 'pointer'
    },
    imgWrap: { position: 'relative' },
    img: { width: '100%', height: '190px', objectFit: 'cover' },
    catTag: {
        position: 'absolute', top: '8px', left: '8px',
        backgroundColor: C.orange, color: 'white',
        padding: '3px 10px', borderRadius: '20px',
        fontSize: '10px', fontWeight: '700', textTransform: 'uppercase'
    },
    dotMenuWrap: { position: 'absolute', top: '8px', right: '8px' },
    dotBtn: {
        width: '28px', height: '28px', borderRadius: '50%',
        backgroundColor: 'rgba(0,0,0,0.5)', color: 'white',
        border: 'none', cursor: 'pointer', fontSize: '16px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 'bold', lineHeight: 1
    },
    dotDropdown: {
        position: 'absolute', top: '34px', right: 0,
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
    cardBody: { padding: '14px' },
    sellerTag: { fontSize: '11px', color: C.orange, fontWeight: '600', margin: '0 0 4px' },
    productName: { fontSize: '14px', fontWeight: 'bold', color: C.dark, margin: '0 0 6px' },
    productDesc: { fontSize: '12px', color: '#94A3B8', margin: '0 0 8px', lineHeight: 1.5 },
    stars: { fontSize: '12px', color: '#F59E0B', marginBottom: '8px' },
    ratingCount: { color: '#64748B', fontSize: '11px' },
    priceRow: { display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '4px' },
    price: { fontSize: '20px', fontWeight: 'bold', color: C.dark },
    mrp: { fontSize: '13px', color: '#94A3B8', textDecoration: 'line-through' },
    discount: { fontSize: '12px', fontWeight: '700', color: C.green },
    freeDelivery: { fontSize: '11px', color: C.green, margin: '2px 0 4px', fontWeight: '600' },
    stockText: { fontSize: '11px', color: C.gray, margin: '0 0 10px' },
    addBtn: {
        width: '100%', padding: '9px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '8px',
        cursor: 'pointer', fontSize: '13px', fontWeight: 'bold'
    },
    addBtnOff: {
        width: '100%', padding: '9px', backgroundColor: '#E2E8F0',
        color: '#94A3B8', border: 'none', borderRadius: '8px',
        cursor: 'not-allowed', fontSize: '13px'
    },
    footer: {
        backgroundColor: C.navy, padding: '24px', textAlign: 'center', marginTop: '48px'
    }
};

export default Home;