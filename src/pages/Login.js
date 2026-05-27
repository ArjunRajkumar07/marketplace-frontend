import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../services/api';

const Login = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await loginUser(formData);
            const token = response.data;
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
        } catch (err) {
            setError('Invalid email or password. Please try again.');
        }
        setLoading(false);
    };

    return (
        <div style={styles.page}>
            <div style={styles.left}>
                <div style={styles.leftContent}>
                    <h1 style={styles.brand}>🛒 ShopHub</h1>
                    <h2 style={styles.tagline}>Your one-stop marketplace for everything</h2>
                    <p style={styles.taglineSub}>Buy from thousands of sellers across India</p>
                    <div style={styles.features}>
                        {['✅ Secure Payments via Cashfree',
                          '✅ OTP Verified Accounts',
                          '✅ Fast Delivery Tracking',
                          '✅ Easy Returns & Refunds'].map((f, i) => (
                            <p key={i} style={styles.feature}>{f}</p>
                        ))}
                    </div>
                </div>
            </div>
            <div style={styles.right}>
                <div style={styles.card}>
                    <h2 style={styles.title}>Welcome Back 👋</h2>
                    <p style={styles.subtitle}>Login to your account</p>
                    {error && <div style={styles.error}>⚠️ {error}</div>}
                    <form onSubmit={handleLogin}>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Email Address</label>
                            <input style={styles.input} type="email" name="email"
                                placeholder="you@example.com"
                                value={formData.email} onChange={handleChange} required />
                        </div>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Password</label>
                            <div style={styles.passwordWrapper}>
                                <input
                                    style={styles.passwordInput}
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />
                                <button
                                    type="button"
                                    style={styles.eyeBtn}
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? '🙈' : '👁️'}
                                </button>
                            </div>
                        </div>
                        <div style={styles.forgotRow}>
                            <span
                                style={styles.forgotLink}
                                onClick={() => navigate('/forgot-password')}
                            >
                                Forgot Password?
                            </span>
                        </div>
                        <button style={loading ? styles.btnDisabled : styles.btn}
                            type="submit" disabled={loading}>
                            {loading ? '⏳ Logging in...' : 'Login →'}
                        </button>
                    </form>
                    <p style={styles.linkText}>
                        Don't have an account?{' '}
                        <Link to="/register" style={styles.link}>Create one here</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

const C = {
    orange: '#F97316',
    dark: '#1E293B',
    gray: '#64748B',
    white: '#FFFFFF',
    border: '#E2E8F0',
};

const styles = {
    page: { display: 'flex', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' },
    left: {
        flex: 1, backgroundColor: C.dark,
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px'
    },
    leftContent: { color: 'white', maxWidth: '420px' },
    brand: { fontSize: '32px', fontWeight: 'bold', color: C.orange, marginBottom: '16px' },
    tagline: { fontSize: '24px', fontWeight: 'bold', marginBottom: '12px', lineHeight: 1.3 },
    taglineSub: { fontSize: '15px', opacity: 0.7, marginBottom: '32px' },
    features: { display: 'flex', flexDirection: 'column', gap: '12px' },
    feature: { fontSize: '15px', opacity: 0.85, margin: 0 },
    right: {
        width: '480px', display: 'flex', alignItems: 'center',
        justifyContent: 'center', backgroundColor: '#F8FAFC', padding: '32px'
    },
    card: {
        backgroundColor: C.white, borderRadius: '20px',
        padding: '40px', width: '100%',
        boxShadow: '0 8px 40px rgba(0,0,0,0.08)'
    },
    title: { fontSize: '26px', fontWeight: 'bold', color: C.dark, marginBottom: '6px' },
    subtitle: { fontSize: '14px', color: C.gray, marginBottom: '24px' },
    error: {
        backgroundColor: '#FEF2F2', color: '#DC2626',
        padding: '12px 16px', borderRadius: '10px',
        marginBottom: '20px', fontSize: '14px', border: '1px solid #FECACA'
    },
    inputGroup: { marginBottom: '20px' },
    label: {
        display: 'block', fontSize: '13px',
        fontWeight: '600', color: '#374151', marginBottom: '6px'
    },
    input: {
        width: '100%', padding: '12px 16px', borderRadius: '10px',
        border: `1.5px solid ${C.border}`, fontSize: '14px',
        boxSizing: 'border-box', outline: 'none'
    },
    passwordWrapper: {
        position: 'relative', display: 'flex', alignItems: 'center'
    },
    passwordInput: {
        width: '100%', padding: '12px 46px 12px 16px',
        borderRadius: '10px', border: `1.5px solid ${C.border}`,
        fontSize: '14px', boxSizing: 'border-box', outline: 'none'
    },
    eyeBtn: {
        position: 'absolute', right: '12px',
        background: 'none', border: 'none',
        cursor: 'pointer', fontSize: '18px', padding: '0'
    },
    forgotRow: {
        textAlign: 'right', marginBottom: '12px', marginTop: '-8px'
    },
    forgotLink: {
        fontSize: '13px', color: C.orange,
        cursor: 'pointer', fontWeight: '600'
    },
    btn: {
        width: '100%', padding: '14px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '10px',
        fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '8px'
    },
    btnDisabled: {
        width: '100%', padding: '14px', backgroundColor: '#94A3B8',
        color: 'white', border: 'none', borderRadius: '10px',
        fontSize: '16px', cursor: 'not-allowed', marginTop: '8px'
    },
    linkText: { textAlign: 'center', marginTop: '20px', fontSize: '14px', color: C.gray },
    link: { color: C.orange, fontWeight: 'bold', textDecoration: 'none' }
};

export default Login;