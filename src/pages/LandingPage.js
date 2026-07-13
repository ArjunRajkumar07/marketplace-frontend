import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllProducts } from '../services/api';

const C = {
    orange: '#F97316', dark: '#1E293B', gray: '#64748B',
    light: '#F8FAFC', white: '#FFFFFF', border: '#E2E8F0',
    green: '#16A34A', navy: '#0F172A', orangeLight: '#FFF7ED',
    orangeMid: '#FED7AA'
};

const CATEGORIES = [
    { name: 'Electronics', icon: '💻', desc: 'Phones, laptops & more' },
    { name: 'Clothing',    icon: '👕', desc: 'Fashion for everyone' },
    { name: 'Books',       icon: '📚', desc: 'Learn & explore' },
    { name: 'Home & Kitchen', icon: '🏠', desc: 'Make home beautiful' },
    { name: 'Sports',      icon: '⚽', desc: 'Gear up & play' },
];

const FEATURES = [
    { icon: '🚚', title: 'Free Delivery',     desc: 'On orders above ₹500' },
    { icon: '🔒', title: 'Secure Payments',   desc: 'UPI, cards & COD accepted' },
    { icon: '↩️', title: '7-Day Returns',     desc: 'Easy & hassle-free' },
    { icon: '✅', title: 'Verified Sellers',  desc: 'ID-checked & approved' },
];

const LandingPage = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [email, setEmail] = useState('');

    useEffect(() => {
        getAllProducts()
            .then(res => setProducts(res.data.slice(0, 8)))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const getDiscount = (price) => {
        const mrp = Math.round(price * 1.2);
        return { mrp, pct: Math.round(((mrp - price) / mrp) * 100) };
    };

    return (
        <div style={s.page}>

            {/* ── NAVBAR ─────────────────────────────────────── */}
            <nav style={s.nav}>
                <h1 style={s.logo}>🛒 ShopHub</h1>
                <div style={s.navLinks}>
                    <span style={s.navLink} onClick={() => navigate('/home')}>Shop</span>
                    <span style={s.navLink} onClick={() => navigate('/register')}>Sell</span>
                </div>
                <div style={s.navRight}>
                    <button style={s.loginBtn} onClick={() => navigate('/login')}>Login</button>
                    <button style={s.signupBtn} onClick={() => navigate('/register')}>Sign Up Free</button>
                </div>
                {/* Mobile */}
                <div style={s.navMobile}>
                    <button style={s.loginBtn} onClick={() => navigate('/login')}>Login</button>
                    <button style={s.signupBtn} onClick={() => navigate('/register')}>Sign Up</button>
                </div>
            </nav>

            {/* ── HERO ───────────────────────────────────────── */}
            <section style={s.hero}>
                <div style={s.heroContent}>
                    <div style={s.heroPill}>🇮🇳 India's Growing Marketplace</div>
                    <h2 style={s.heroTitle}>
                        Shop from <span style={s.heroAccent}>Verified Sellers</span>
                        <br />across India
                    </h2>
                    <p style={s.heroSub}>
                        Thousands of products. Secure payments. Delivered to your door.
                    </p>
                    <div style={s.heroCtas}>
                        <button style={s.ctaPrimary} onClick={() => navigate('/register')}>
                            Start Shopping →
                        </button>
                        <button style={s.ctaSecondary} onClick={() => navigate('/register')}>
                            Become a Seller
                        </button>
                    </div>
                    <div style={s.heroStats}>
                        {[['500+', 'Products'], ['100+', 'Sellers'], ['4.8★', 'Rating']].map(([val, label]) => (
                            <div key={label} style={s.heroStat}>
                                <span style={s.heroStatVal}>{val}</span>
                                <span style={s.heroStatLabel}>{label}</span>
                            </div>
                        ))}
                    </div>
                </div>
                <div style={s.heroVisual}>
                    <div style={s.heroCard}>
                        <div style={s.heroCardTop}>
                            <span style={s.heroCardBadge}>🔥 Trending</span>
                        </div>
                        <div style={s.heroCardGrid}>
                            {['💻', '👟', '📱', '🎧'].map((icon, i) => (
                                <div key={i} style={s.heroCardItem}>{icon}</div>
                            ))}
                        </div>
                        <div style={s.heroCardBottom}>
                            <span style={s.heroCardText}>New arrivals daily</span>
                            <span style={s.heroCardArrow}>→</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── FEATURES ───────────────────────────────────── */}
            <section style={s.features}>
                {FEATURES.map(f => (
                    <div key={f.title} style={s.featureItem}>
                        <span style={s.featureIcon}>{f.icon}</span>
                        <div>
                            <p style={s.featureTitle}>{f.title}</p>
                            <p style={s.featureDesc}>{f.desc}</p>
                        </div>
                    </div>
                ))}
            </section>

            {/* ── CATEGORIES ─────────────────────────────────── */}
            <section style={s.section}>
                <div style={s.sectionHead}>
                    <h2 style={s.sectionTitle}>Shop by Category</h2>
                    <button style={s.seeAll} onClick={() => navigate('/register')}>
                        See all →
                    </button>
                </div>
                <div style={s.catGrid}>
                    {CATEGORIES.map(cat => (
                        <div key={cat.name} style={s.catCard}
                            onClick={() => navigate('/register')}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                            <div style={s.catIcon}>{cat.icon}</div>
                            <p style={s.catName}>{cat.name}</p>
                            <p style={s.catDesc}>{cat.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── FEATURED PRODUCTS ──────────────────────────── */}
            <section style={{ ...s.section, backgroundColor: C.light }}>
                <div style={s.sectionHead}>
                    <h2 style={s.sectionTitle}>🔥 Featured Products</h2>
                    <button style={s.seeAll} onClick={() => navigate('/register')}>
                        View all →
                    </button>
                </div>
                {loading ? (
                    <div style={s.loadingRow}>
                        {[1,2,3,4].map(i => <div key={i} style={s.skeleton} />)}
                    </div>
                ) : products.length === 0 ? (
                    <div style={s.emptyProducts}>
                        <p style={s.emptyIcon}>🛍️</p>
                        <p style={s.emptyText}>Products coming soon — be the first seller!</p>
                        <button style={s.ctaPrimary} onClick={() => navigate('/register')}>
                            Register as Seller
                        </button>
                    </div>
                ) : (
                    <div style={s.productGrid}>
                        {products.map(p => {
                            const { mrp, pct } = getDiscount(p.price);
                            return (
                                <div key={p.productId} style={s.productCard}
                                    onClick={() => navigate('/register')}
                                    onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'}
                                    onMouseLeave={e => e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'}>
                                    <div style={s.productImgWrap}>
                                        <img
                                            src={p.imageUrl || 'https://via.placeholder.com/300x200'}
                                            alt={p.name}
                                            style={s.productImg}
                                        />
                                        <span style={s.discountBadge}>{pct}% off</span>
                                    </div>
                                    <div style={s.productBody}>
                                        <p style={s.productSeller}>🏪 {p.seller?.name || 'ShopHub Seller'}</p>
                                        <h3 style={s.productName}>{p.name}</h3>
                                        <div style={s.productPriceRow}>
                                            <span style={s.productPrice}>₹{p.price}</span>
                                            <span style={s.productMrp}>₹{mrp}</span>
                                        </div>
                                        <p style={s.productFreeShip}>🚚 Free delivery</p>
                                        <button style={s.productBtn}>Login to Buy</button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* ── SELLER CTA ──────────────────────────────────── */}
            <section style={s.sellerSection}>
                <div style={s.sellerContent}>
                    <div style={s.sellerLeft}>
                        <div style={s.sellerPill}>🏪 For Sellers</div>
                        <h2 style={s.sellerTitle}>Start selling on ShopHub today</h2>
                        <p style={s.sellerSub}>
                            Reach thousands of buyers across India. Easy setup, verified listings,
                            and secure payouts directly to your bank account.
                        </p>
                        <div style={s.sellerSteps}>
                            {[
                                ['1', 'Register & upload ID proof'],
                                ['2', 'Get approved by admin'],
                                ['3', 'List your products'],
                                ['4', 'Start earning!'],
                            ].map(([num, text]) => (
                                <div key={num} style={s.sellerStep}>
                                    <div style={s.sellerStepNum}>{num}</div>
                                    <span style={s.sellerStepText}>{text}</span>
                                </div>
                            ))}
                        </div>
                        <button style={s.ctaPrimary} onClick={() => navigate('/register')}>
                            Register as Seller →
                        </button>
                    </div>
                    <div style={s.sellerRight}>
                        <div style={s.sellerCard}>
                            <p style={s.sellerCardTitle}>💰 Seller Benefits</p>
                            {[
                                '✅ Zero listing fee',
                                '✅ Direct bank payouts',
                                '✅ Real-time order tracking',
                                '✅ Admin support',
                                '✅ Secure ID verification',
                            ].map(b => (
                                <p key={b} style={s.sellerBenefit}>{b}</p>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ── NEWSLETTER ──────────────────────────────────── */}
            <section style={s.newsletter}>
                <h2 style={s.newsletterTitle}>Get the best deals in your inbox</h2>
                <p style={s.newsletterSub}>Join thousands of smart shoppers</p>
                <div style={s.newsletterForm}>
                    <input
                        style={s.newsletterInput}
                        type="email"
                        placeholder="Enter your email address"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                    />
                    <button style={s.newsletterBtn}
                        onClick={() => { setEmail(''); alert('Thanks! We\'ll be in touch.'); }}>
                        Subscribe
                    </button>
                </div>
            </section>

            {/* ── FOOTER ─────────────────────────────────────── */}
            <footer style={s.footer}>
                <div style={s.footerTop}>
                    <div style={s.footerBrand}>
                        <h3 style={s.footerLogo}>🛒 ShopHub</h3>
                        <p style={s.footerTagline}>India's trusted multi-vendor marketplace</p>
                    </div>
                    <div style={s.footerLinks}>
                        <div style={s.footerCol}>
                            <p style={s.footerColTitle}>Buyers</p>
                            <p style={s.footerLink} onClick={() => navigate('/register')}>Browse Products</p>
                            <p style={s.footerLink} onClick={() => navigate('/register')}>My Orders</p>
                            <p style={s.footerLink} onClick={() => navigate('/register')}>My Cart</p>
                        </div>
                        <div style={s.footerCol}>
                            <p style={s.footerColTitle}>Sellers</p>
                            <p style={s.footerLink} onClick={() => navigate('/register')}>Start Selling</p>
                            <p style={s.footerLink} onClick={() => navigate('/register')}>Seller Dashboard</p>
                            <p style={s.footerLink} onClick={() => navigate('/register')}>Payouts</p>
                        </div>
                        <div style={s.footerCol}>
                            <p style={s.footerColTitle}>Support</p>
                            <p style={s.footerLink}>Help Center</p>
                            <p style={s.footerLink}>Returns Policy</p>
                            <p style={s.footerLink}>Privacy Policy</p>
                        </div>
                    </div>
                </div>
                <div style={s.footerBottom}>
                    <p style={s.footerCopy}>© 2025 ShopHub. All rights reserved.</p>
                    <div style={s.footerPayments}>
                        <span style={s.payIcon}>💳</span>
                        <span style={s.payIcon}>📱</span>
                        <span style={s.payIcon}>🏦</span>
                        <span style={s.payLabel}>Secure payments by Cashfree</span>
                    </div>
                </div>
            </footer>
        </div>
    );
};

const s = {
    page: { minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif', backgroundColor: C.white },

    // Navbar
    nav: {
        backgroundColor: C.navy, padding: '0 32px', height: '64px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        position: 'sticky', top: 0, zIndex: 100,
        boxShadow: '0 2px 12px rgba(0,0,0,0.3)'
    },
    logo: { fontSize: '22px', fontWeight: 'bold', color: C.orange, margin: 0 },
    navLinks: { display: 'flex', gap: '28px' },
    navLink: {
        color: 'rgba(255,255,255,0.7)', fontSize: '14px', fontWeight: '600',
        cursor: 'pointer', transition: 'color 0.2s'
    },
    navRight: { display: 'flex', gap: '10px', alignItems: 'center' },
    navMobile: { display: 'none', gap: '8px' },
    loginBtn: {
        padding: '8px 18px', backgroundColor: 'transparent',
        color: 'white', border: '1px solid rgba(255,255,255,0.3)',
        borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600'
    },
    signupBtn: {
        padding: '8px 18px', backgroundColor: C.orange,
        color: 'white', border: 'none',
        borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '700'
    },

    // Hero
    hero: {
        background: `linear-gradient(135deg, ${C.navy} 0%, #1E293B 100%)`,
        padding: '60px 32px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        gap: '48px', flexWrap: 'wrap',
        borderBottom: `3px solid ${C.orange}`
    },
    heroContent: { maxWidth: '520px', flex: '1 1 320px' },
    heroPill: {
        display: 'inline-block', backgroundColor: 'rgba(249,115,22,0.15)',
        color: C.orange, padding: '6px 16px', borderRadius: '20px',
        fontSize: '13px', fontWeight: '600', marginBottom: '20px',
        border: '1px solid rgba(249,115,22,0.3)'
    },
    heroTitle: {
        fontSize: '42px', fontWeight: '800', color: 'white',
        lineHeight: 1.2, marginBottom: '16px', marginTop: 0
    },
    heroAccent: { color: C.orange },
    heroSub: { fontSize: '16px', color: '#94A3B8', marginBottom: '28px', lineHeight: 1.6 },
    heroCtas: { display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '32px' },
    ctaPrimary: {
        padding: '13px 28px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '10px',
        cursor: 'pointer', fontSize: '15px', fontWeight: '700',
        boxShadow: '0 4px 14px rgba(249,115,22,0.4)'
    },
    ctaSecondary: {
        padding: '13px 28px', backgroundColor: 'transparent',
        color: 'white', border: '1px solid rgba(255,255,255,0.3)',
        borderRadius: '10px', cursor: 'pointer', fontSize: '15px', fontWeight: '600'
    },
    heroStats: { display: 'flex', gap: '32px' },
    heroStat: { display: 'flex', flexDirection: 'column', gap: '2px' },
    heroStatVal: { fontSize: '24px', fontWeight: '800', color: 'white' },
    heroStatLabel: { fontSize: '12px', color: '#64748B' },

    // Hero visual
    heroVisual: { flex: '0 0 260px', display: 'flex', justifyContent: 'center' },
    heroCard: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '20px', padding: '24px', width: '220px',
        backdropFilter: 'blur(10px)'
    },
    heroCardTop: { marginBottom: '16px' },
    heroCardBadge: {
        backgroundColor: 'rgba(249,115,22,0.2)', color: C.orange,
        padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '700'
    },
    heroCardGrid: {
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px'
    },
    heroCardItem: {
        backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '12px',
        padding: '16px', fontSize: '28px', textAlign: 'center',
        border: '1px solid rgba(255,255,255,0.1)'
    },
    heroCardBottom: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
    },
    heroCardText: { fontSize: '12px', color: '#94A3B8' },
    heroCardArrow: { color: C.orange, fontSize: '18px', fontWeight: 'bold' },

    // Features
    features: {
        backgroundColor: C.white, padding: '20px 32px',
        display: 'flex', justifyContent: 'center',
        gap: '0', flexWrap: 'wrap',
        borderBottom: `1px solid ${C.border}`
    },
    featureItem: {
        display: 'flex', alignItems: 'center', gap: '12px',
        padding: '16px 32px', flex: '1 1 200px',
        borderRight: `1px solid ${C.border}`
    },
    featureIcon: { fontSize: '28px', flexShrink: 0 },
    featureTitle: { fontSize: '14px', fontWeight: '700', color: C.dark, margin: 0 },
    featureDesc: { fontSize: '12px', color: C.gray, margin: '2px 0 0' },

    // Sections
    section: { padding: '48px 32px', maxWidth: '1300px', margin: '0 auto' },
    sectionHead: {
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: '24px'
    },
    sectionTitle: { fontSize: '22px', fontWeight: '800', color: C.dark, margin: 0 },
    seeAll: {
        backgroundColor: 'transparent', border: `1px solid ${C.orange}`,
        color: C.orange, padding: '7px 16px', borderRadius: '8px',
        cursor: 'pointer', fontSize: '13px', fontWeight: '600'
    },

    // Categories
    catGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
        gap: '16px'
    },
    catCard: {
        backgroundColor: C.white, borderRadius: '16px', padding: '24px 16px',
        textAlign: 'center', cursor: 'pointer',
        border: `1px solid ${C.border}`,
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
        transition: 'transform 0.2s, box-shadow 0.2s'
    },
    catIcon: { fontSize: '36px', marginBottom: '10px' },
    catName: { fontSize: '14px', fontWeight: '700', color: C.dark, margin: '0 0 4px' },
    catDesc: { fontSize: '11px', color: C.gray, margin: 0 },

    // Products
    loadingRow: { display: 'flex', gap: '16px', flexWrap: 'wrap' },
    skeleton: {
        flex: '1 1 200px', height: '300px', backgroundColor: C.border,
        borderRadius: '12px', animation: 'pulse 1.5s ease-in-out infinite'
    },
    emptyProducts: { textAlign: 'center', padding: '48px' },
    emptyIcon: { fontSize: '48px', margin: '0 0 12px' },
    emptyText: { fontSize: '16px', color: C.gray, marginBottom: '20px' },
    productGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
        gap: '20px'
    },
    productCard: {
        backgroundColor: C.white, borderRadius: '14px', overflow: 'hidden',
        border: `1px solid ${C.border}`, cursor: 'pointer',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)', transition: 'box-shadow 0.2s'
    },
    productImgWrap: { position: 'relative' },
    productImg: { width: '100%', height: '180px', objectFit: 'cover', display: 'block' },
    discountBadge: {
        position: 'absolute', top: '8px', right: '8px',
        backgroundColor: C.green, color: 'white',
        padding: '3px 8px', borderRadius: '6px',
        fontSize: '11px', fontWeight: '700'
    },
    productBody: { padding: '14px' },
    productSeller: { fontSize: '11px', color: C.orange, fontWeight: '600', margin: '0 0 4px' },
    productName: { fontSize: '13px', fontWeight: '700', color: C.dark, margin: '0 0 8px' },
    productPriceRow: { display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '4px' },
    productPrice: { fontSize: '18px', fontWeight: '800', color: C.dark },
    productMrp: { fontSize: '12px', color: '#94A3B8', textDecoration: 'line-through' },
    productFreeShip: { fontSize: '11px', color: C.green, margin: '2px 0 10px', fontWeight: '600' },
    productBtn: {
        width: '100%', padding: '8px', backgroundColor: C.orangeLight,
        color: C.orange, border: `1px solid ${C.orangeMid}`,
        borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '700'
    },

    // Seller section
    sellerSection: {
        background: `linear-gradient(135deg, ${C.navy} 0%, #1E293B 100%)`,
        padding: '60px 32px'
    },
    sellerContent: {
        maxWidth: '1100px', margin: '0 auto',
        display: 'flex', gap: '48px', alignItems: 'center', flexWrap: 'wrap'
    },
    sellerLeft: { flex: '1 1 380px' },
    sellerPill: {
        display: 'inline-block', backgroundColor: 'rgba(249,115,22,0.15)',
        color: C.orange, padding: '6px 16px', borderRadius: '20px',
        fontSize: '13px', fontWeight: '600', marginBottom: '16px',
        border: '1px solid rgba(249,115,22,0.3)'
    },
    sellerTitle: {
        fontSize: '32px', fontWeight: '800', color: 'white',
        marginBottom: '14px', marginTop: 0, lineHeight: 1.3
    },
    sellerSub: { fontSize: '15px', color: '#94A3B8', marginBottom: '24px', lineHeight: 1.6 },
    sellerSteps: { display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '28px' },
    sellerStep: { display: 'flex', alignItems: 'center', gap: '12px' },
    sellerStepNum: {
        width: '28px', height: '28px', borderRadius: '50%',
        backgroundColor: C.orange, color: 'white',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '13px', fontWeight: '700', flexShrink: 0
    },
    sellerStepText: { fontSize: '14px', color: 'rgba(255,255,255,0.8)' },
    sellerRight: { flex: '0 1 280px' },
    sellerCard: {
        backgroundColor: 'rgba(255,255,255,0.06)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: '16px', padding: '24px'
    },
    sellerCardTitle: {
        fontSize: '16px', fontWeight: '700', color: 'white', marginBottom: '14px', marginTop: 0
    },
    sellerBenefit: { fontSize: '14px', color: 'rgba(255,255,255,0.75)', margin: '0 0 10px' },

    // Newsletter
    newsletter: {
        backgroundColor: C.orangeLight, padding: '48px 32px', textAlign: 'center',
        borderTop: `3px solid ${C.orangeMid}`
    },
    newsletterTitle: { fontSize: '24px', fontWeight: '800', color: C.dark, marginBottom: '8px' },
    newsletterSub: { fontSize: '15px', color: C.gray, marginBottom: '24px' },
    newsletterForm: {
        display: 'flex', gap: '12px', maxWidth: '440px',
        margin: '0 auto', flexWrap: 'wrap', justifyContent: 'center'
    },
    newsletterInput: {
        flex: '1 1 240px', padding: '12px 16px', borderRadius: '10px',
        border: `1.5px solid ${C.orangeMid}`, fontSize: '14px',
        outline: 'none', fontFamily: 'Segoe UI, sans-serif'
    },
    newsletterBtn: {
        padding: '12px 24px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '10px',
        cursor: 'pointer', fontSize: '14px', fontWeight: '700'
    },

    // Footer
    footer: { backgroundColor: C.navy, padding: '40px 32px 20px' },
    footerTop: {
        display: 'flex', gap: '48px', flexWrap: 'wrap',
        marginBottom: '32px', paddingBottom: '32px',
        borderBottom: '1px solid rgba(255,255,255,0.08)'
    },
    footerBrand: { flex: '1 1 200px' },
    footerLogo: { fontSize: '20px', fontWeight: 'bold', color: C.orange, marginBottom: '8px', marginTop: 0 },
    footerTagline: { fontSize: '13px', color: '#64748B', margin: 0 },
    footerLinks: { flex: '2 1 400px', display: 'flex', gap: '40px', flexWrap: 'wrap' },
    footerCol: { flex: '1 1 100px' },
    footerColTitle: { fontSize: '13px', fontWeight: '700', color: 'white', marginBottom: '12px' },
    footerLink: {
        fontSize: '13px', color: '#64748B', marginBottom: '8px',
        cursor: 'pointer', transition: 'color 0.2s'
    },
    footerBottom: {
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', flexWrap: 'wrap', gap: '12px'
    },
    footerCopy: { fontSize: '12px', color: '#475569', margin: 0 },
    footerPayments: { display: 'flex', alignItems: 'center', gap: '8px' },
    payIcon: { fontSize: '18px' },
    payLabel: { fontSize: '12px', color: '#475569' }
};

export default LandingPage;