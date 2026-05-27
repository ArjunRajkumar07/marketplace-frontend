import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { placeOrder } from '../services/api';

const C = {
    orange: '#F97316', dark: '#1E293B',
    gray: '#64748B', light: '#F8FAFC',
    white: '#FFFFFF', border: '#E2E8F0',
    green: '#16A34A', red: '#DC2626'
};

const Checkout = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));

    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        pincode: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const shippingAddress =
        `${formData.fullName}, ${formData.phone}, ${formData.address}, ${formData.city}, ${formData.state} - ${formData.pincode}`;

    // Calculate total from cart
    try {
        const { getCart } = await import('../services/api');
        const cartRes = await getCart(user.userId);
        const cart = cartRes.data;
        const total = cart.cartItems.reduce((sum, item) =>
            sum + (item.product.price * item.quantity), 0);

        setLoading(false);
        // Navigate to payment page instead of placing order directly
        navigate('/payment', {
            state: {
                amount: total.toFixed(2),
                buyerId: user.userId,
                shippingAddress: shippingAddress
            }
        });
    } catch (err) {
        setLoading(false);
        setError('Failed to load cart. Please try again.');
    }
};

    return (
        <div style={styles.page}>
            <nav style={styles.navbar}>
                <h1 style={styles.logo} onClick={() => navigate('/home')}>
                    🛒 ShopHub
                </h1>
                <div style={styles.steps}>
                    <span style={styles.stepDone}>✓ Cart</span>
                    <span style={styles.stepArrow}>→</span>
                    <span style={styles.stepActive}>Delivery</span>
                    <span style={styles.stepArrow}>→</span>
                    <span style={styles.stepPending}>Payment</span>
                </div>
            </nav>

            <div style={styles.content}>
                <div style={styles.layout}>

                    {/* DELIVERY FORM */}
                    <div style={styles.formSection}>
                        <h2 style={styles.sectionTitle}>📦 Delivery Address</h2>
                        {error && <div style={styles.error}>⚠️ {error}</div>}

                        <form onSubmit={handlePlaceOrder}>
                            <div style={styles.row}>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>Full Name</label>
                                    <input style={styles.input} type="text"
                                        name="fullName" placeholder="Your full name"
                                        value={formData.fullName}
                                        onChange={handleChange} required />
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>Phone Number</label>
                                    <input style={styles.input} type="text"
                                        name="phone" placeholder="10 digit number"
                                        value={formData.phone}
                                        onChange={handleChange} required />
                                </div>
                            </div>

                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Full Address</label>
                                <textarea style={styles.textarea}
                                    name="address"
                                    placeholder="House no, Street, Area, Landmark"
                                    value={formData.address}
                                    onChange={handleChange} required rows={3} />
                            </div>

                            <div style={styles.row}>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>City</label>
                                    <input style={styles.input} type="text"
                                        name="city" placeholder="City"
                                        value={formData.city}
                                        onChange={handleChange} required />
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>State</label>
                                    <input style={styles.input} type="text"
                                        name="state" placeholder="State"
                                        value={formData.state}
                                        onChange={handleChange} required />
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>Pincode</label>
                                    <input style={styles.input} type="text"
                                        name="pincode" placeholder="6 digit pincode"
                                        value={formData.pincode}
                                        onChange={handleChange} required />
                                </div>
                            </div>

                            {/* PAYMENT INFO */}
                            <div style={styles.paymentBox}>
                                <h3 style={styles.paymentTitle}>💳 Payment Method</h3>
                                <div style={styles.paymentOption}>
                                    <div style={styles.radioSelected} />
                                    <div>
                                        <p style={styles.paymentName}>
                                            Cashfree — UPI / Card / NetBanking
                                        </p>
                                        <p style={styles.paymentSub}>
                                            100% secure payment gateway
                                        </p>
                                    </div>
                                    <span style={styles.secureTag}>🔒 Secure</span>
                                </div>
                            </div>

                            <button
                                style={loading ? styles.btnDisabled : styles.btn}
                                type="submit" disabled={loading}>
                                {loading ? '⏳ Placing Order...' : '🛒 Place Order →'}
                            </button>
                        </form>
                    </div>

                    {/* ORDER INFO */}
                    <div style={styles.infoBox}>
                        <h3 style={styles.infoTitle}>Order Info</h3>
                        <div style={styles.infoRow}>
                            <span>Delivery</span>
                            <span style={{ color: C.green, fontWeight: '600' }}>FREE</span>
                        </div>
                        <div style={styles.infoRow}>
                            <span>Payment</span>
                            <span>Cashfree</span>
                        </div>
                        <div style={styles.infoRow}>
                            <span>Security</span>
                            <span>🔒 SSL Secured</span>
                        </div>
                        <hr style={styles.divider} />
                        <div style={styles.guaranteeBox}>
                            <p style={styles.guarantee}>✅ Safe & Secure Shopping</p>
                            <p style={styles.guarantee}>✅ Easy 7-day Returns</p>
                            <p style={styles.guarantee}>✅ Genuine Products</p>
                            <p style={styles.guarantee}>✅ 24/7 Customer Support</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const styles = {
    page: { minHeight: '100vh', backgroundColor: C.light, fontFamily: 'Segoe UI, sans-serif' },
    navbar: {
        backgroundColor: C.dark, padding: '0 32px', height: '64px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: '0 2px 16px rgba(0,0,0,0.2)'
    },
    logo: { fontSize: '22px', fontWeight: 'bold', color: C.orange, margin: 0, cursor: 'pointer' },
    steps: { display: 'flex', alignItems: 'center', gap: '8px' },
    stepDone: { color: C.green, fontWeight: '600', fontSize: '14px' },
    stepActive: {
        color: C.orange, fontWeight: '700', fontSize: '14px',
        backgroundColor: 'rgba(249,115,22,0.15)',
        padding: '4px 12px', borderRadius: '20px'
    },
    stepPending: { color: '#475569', fontSize: '14px' },
    stepArrow: { color: '#475569', fontSize: '14px' },
    content: { padding: '32px', maxWidth: '1100px', margin: '0 auto' },
    layout: { display: 'flex', gap: '24px', alignItems: 'flex-start' },
    formSection: {
        flex: 1, backgroundColor: C.white,
        borderRadius: '16px', padding: '32px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)'
    },
    sectionTitle: { fontSize: '20px', fontWeight: 'bold', color: C.dark, marginBottom: '24px' },
    error: {
        backgroundColor: '#FEF2F2', color: C.red,
        padding: '12px 16px', borderRadius: '10px',
        marginBottom: '20px', fontSize: '14px', border: '1px solid #FECACA'
    },
    row: { display: 'flex', gap: '16px' },
    inputGroup: { flex: 1, marginBottom: '20px' },
    label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' },
    input: {
        width: '100%', padding: '12px 16px', borderRadius: '10px',
        border: `1.5px solid ${C.border}`, fontSize: '14px',
        boxSizing: 'border-box', outline: 'none', fontFamily: 'Segoe UI, sans-serif'
    },
    textarea: {
        width: '100%', padding: '12px 16px', borderRadius: '10px',
        border: `1.5px solid ${C.border}`, fontSize: '14px',
        boxSizing: 'border-box', outline: 'none',
        fontFamily: 'Segoe UI, sans-serif', resize: 'vertical'
    },
    paymentBox: {
        backgroundColor: '#F8FAFC', borderRadius: '12px',
        padding: '20px', marginBottom: '24px',
        border: `1px solid ${C.border}`
    },
    paymentTitle: { fontSize: '16px', fontWeight: 'bold', color: C.dark, marginBottom: '16px' },
    paymentOption: {
        display: 'flex', alignItems: 'center', gap: '12px',
        backgroundColor: C.white, padding: '14px',
        borderRadius: '10px', border: `2px solid ${C.orange}`
    },
    radioSelected: {
        width: '18px', height: '18px', borderRadius: '50%',
        backgroundColor: C.orange, flexShrink: 0
    },
    paymentName: { fontSize: '14px', fontWeight: '600', color: C.dark, margin: 0 },
    paymentSub: { fontSize: '12px', color: C.gray, margin: '2px 0 0' },
    secureTag: {
        marginLeft: 'auto', fontSize: '12px',
        color: C.green, fontWeight: '600'
    },
    btn: {
        width: '100%', padding: '16px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '12px',
        cursor: 'pointer', fontSize: '16px', fontWeight: 'bold'
    },
    btnDisabled: {
        width: '100%', padding: '16px', backgroundColor: '#94A3B8',
        color: 'white', border: 'none', borderRadius: '12px',
        cursor: 'not-allowed', fontSize: '16px'
    },
    infoBox: {
        width: '280px', backgroundColor: C.white,
        borderRadius: '16px', padding: '24px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        position: 'sticky', top: '80px'
    },
    infoTitle: { fontSize: '16px', fontWeight: 'bold', color: C.dark, marginBottom: '16px' },
    infoRow: {
        display: 'flex', justifyContent: 'space-between',
        fontSize: '14px', color: C.gray, marginBottom: '12px'
    },
    divider: { border: 'none', borderTop: `1px solid ${C.border}`, margin: '16px 0' },
    guaranteeBox: { display: 'flex', flexDirection: 'column', gap: '8px' },
    guarantee: { fontSize: '13px', color: C.gray, margin: 0 }
};

export default Checkout;