import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../services/api';

const C = {
    orange: '#F97316', dark: '#1E293B',
    gray: '#64748B', white: '#FFFFFF',
    border: '#E2E8F0', red: '#DC2626'
};

const Login = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await loginUser(formData);
            const token = response.data;
            if (!token.includes('.')) {
                setError(token);
                setLoading(false);
                return;
            }
            const payload = JSON.parse(atob(token.split('.')[1]));
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify({
                email: payload.sub,
                role: payload.role,
                userId: payload.userId
            }));
            if (payload.role === 'ADMIN') navigate('/admin');
            else if (payload.role === 'SELLER') navigate('/seller');
            else navigate('/home');
        } catch {
            setError('Login failed. Please try again.');
        }
        setLoading(false);
    };

    return (
        <div style={s.page}>
            {/* LEFT — hidden on mobile */}
            <div style={s.left}>
                <div style={s.leftContent}>
                    <h1 style={s.brand}>🛒 ShopHub</h1>
                    <h2 style={s.tagline}>Your one-stop marketplace for everything</h2>
                    <p style={s.taglineSub}>Buy from thousands of verified sellers across India</p>
                    <div style={s.features}>
                        {[
                            '✅ Secure Payments via Cashfree',
                            '✅ OTP Verified Accounts',
                            '✅ Fast Delivery Tracking',
                            '✅ Easy Returns & Refunds'
                        ].map((f, i) => (
                            <div key={i} style={s.featureItem}>
                                <p style={s.feature}>{f}</p>
                            </div>
                        ))}
                    </div>
                    <div style={s.trustRow}>
                        {['🔒 Secure', '🚚 Fast', '↩️ Easy Returns'].map(t => (
                            <span key={t} style={s.trustBadge}>{t}</span>
                        ))}
                    </div>
                </div>
            </div>

            {/* RIGHT — full width on mobile */}
            <div style={s.right}>
                {/* Mobile logo — only shows on small screens */}
                <div style={s.mobileLogo}>🛒 ShopHub</div>

                <div style={s.card}>
                    <h2 style={s.title}>Welcome Back 👋</h2>
                    <p style={s.subtitle}>Login to your ShopHub account</p>

                    {error && <div style={s.errorBox}>⚠️ {error}</div>}

                    <form onSubmit={handleLogin}>
                        <div style={s.inputGroup}>
                            <label style={s.label}>Email Address</label>
                            <input style={s.input} type="email" name="email"
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={handleChange} required />
                        </div>
                        <div style={s.inputGroup}>
                            <label style={s.label}>Password</label>
                            <div style={s.passwordWrapper}>
                                <input style={s.passwordInput}
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange} required />
                                <button type="button" style={s.eyeBtn}
                                    onClick={() => setShowPassword(!showPassword)}>
                                    {showPassword ? '🙈' : '👁️'}
                                </button>
                            </div>
                        </div>
                        <div style={s.forgotRow}>
                            <span style={s.forgotLink}
                                onClick={() => navigate('/forgot-password')}>
                                Forgot Password?
                            </span>
                        </div>
                        <button style={loading ? s.btnDisabled : s.btn}
                            type="submit" disabled={loading}>
                            {loading ? '⏳ Logging in...' : 'Login →'}
                        </button>
                    </form>

                    <div style={s.divider}>
                        <span style={s.dividerText}>or</span>
                    </div>

                    <button style={s.guestBtn} onClick={() => navigate('/')}>
                        Browse as Guest
                    </button>

                    <p style={s.linkText}>
                        Don't have an account?{' '}
                        <Link to="/register" style={s.link}>Create one here</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

const s = {
    page: {
        display: 'flex', minHeight: '100vh',
        fontFamily: 'Segoe UI, sans-serif', flexWrap: 'wrap'
    },
    // Left panel — hides on small screens via minWidth trick
    left: {
        flex: '1 1 340px', backgroundColor: C.dark,
        display: 'flex', alignItems: 'center',
        justifyContent: 'center', padding: '48px 40px'
    },
    leftContent: { color: 'white', maxWidth: '400px', width: '100%' },
    brand: { fontSize: '30px', fontWeight: 'bold', color: C.orange, marginBottom: '14px' },
    tagline: { fontSize: '22px', fontWeight: 'bold', marginBottom: '10px', lineHeight: 1.3 },
    taglineSub: { fontSize: '14px', opacity: 0.65, marginBottom: '28px' },
    features: { display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '28px' },
    featureItem: {
        backgroundColor: 'rgba(255,255,255,0.06)', padding: '10px 14px',
        borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)'
    },
    feature: { fontSize: '14px', opacity: 0.85, margin: 0 },
    trustRow: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
    trustBadge: {
        fontSize: '12px', padding: '5px 12px',
        backgroundColor: 'rgba(255,255,255,0.08)',
        borderRadius: '20px', color: 'rgba(255,255,255,0.7)',
        border: '1px solid rgba(255,255,255,0.12)'
    },
    // Right panel
    right: {
        flex: '1 1 340px', display: 'flex',
        flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', backgroundColor: '#F8FAFC',
        padding: '32px 20px'
    },
    mobileLogo: {
        fontSize: '24px', fontWeight: 'bold', color: C.orange,
        marginBottom: '20px', display: 'none'
        // shown via media query — inline styles can't do @media,
        // so we rely on the left panel hiding on small screens naturally
    },
    card: {
        backgroundColor: C.white, borderRadius: '20px',
        padding: '36px 32px', width: '100%', maxWidth: '440px',
        boxShadow: '0 8px 40px rgba(0,0,0,0.08)'
    },
    title: { fontSize: '24px', fontWeight: 'bold', color: C.dark, marginBottom: '4px' },
    subtitle: { fontSize: '13px', color: C.gray, marginBottom: '22px' },
    errorBox: {
        backgroundColor: '#FEF2F2', color: C.red, padding: '11px 14px',
        borderRadius: '10px', marginBottom: '18px', fontSize: '13px',
        border: '1px solid #FECACA'
    },
    inputGroup: { marginBottom: '16px' },
    label: {
        display: 'block', fontSize: '13px',
        fontWeight: '600', color: '#374151', marginBottom: '5px'
    },
    input: {
        width: '100%', padding: '12px 14px', borderRadius: '10px',
        border: `1.5px solid ${C.border}`, fontSize: '14px',
        boxSizing: 'border-box', outline: 'none', fontFamily: 'Segoe UI, sans-serif'
    },
    passwordWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
    passwordInput: {
        width: '100%', padding: '12px 46px 12px 14px',
        borderRadius: '10px', border: `1.5px solid ${C.border}`,
        fontSize: '14px', boxSizing: 'border-box', outline: 'none'
    },
    eyeBtn: {
        position: 'absolute', right: '12px',
        background: 'none', border: 'none',
        cursor: 'pointer', fontSize: '18px', padding: '0'
    },
    forgotRow: { textAlign: 'right', marginBottom: '14px', marginTop: '-4px' },
    forgotLink: { fontSize: '13px', color: C.orange, cursor: 'pointer', fontWeight: '600' },
    btn: {
        width: '100%', padding: '13px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '10px',
        fontSize: '15px', fontWeight: 'bold', cursor: 'pointer'
    },
    btnDisabled: {
        width: '100%', padding: '13px', backgroundColor: '#94A3B8',
        color: 'white', border: 'none', borderRadius: '10px',
        fontSize: '15px', cursor: 'not-allowed'
    },
    divider: {
        display: 'flex', alignItems: 'center',
        margin: '18px 0', gap: '12px'
    },
    dividerText: {
        fontSize: '12px', color: C.gray, whiteSpace: 'nowrap',
        padding: '0 8px', backgroundColor: C.white, position: 'relative'
    },
    guestBtn: {
        width: '100%', padding: '11px', backgroundColor: 'transparent',
        color: C.gray, border: `1.5px solid ${C.border}`,
        borderRadius: '10px', fontSize: '14px', cursor: 'pointer',
        fontWeight: '600', marginBottom: '4px'
    },
    linkText: { textAlign: 'center', marginTop: '18px', fontSize: '13px', color: C.gray },
    link: { color: C.orange, fontWeight: 'bold', textDecoration: 'none' }
};

export default Login;