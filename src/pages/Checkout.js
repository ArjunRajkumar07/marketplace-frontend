import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCart, placeOrder } from '../services/api';

const C = {
    orange: '#F97316', dark: '#1E293B',
    gray: '#64748B', light: '#F8FAFC',
    white: '#FFFFFF', border: '#E2E8F0',
    green: '#16A34A', red: '#DC2626'
};

// GST rate by category
const GST_RATES = {
    'Electronics': 0.18,
    'Clothing':    0.05,
    'Books':       0.00,
    'Home & Kitchen': 0.12,
    'Sports':      0.12,
    'default':     0.18
};

const DELIVERY_CHARGE = 40;
const FREE_DELIVERY_ABOVE = 500;
const COD_FEE = 60;

const getGstRate = (categoryName) => {
    if (!categoryName) return GST_RATES['default'];
    const key = Object.keys(GST_RATES).find(k =>
        categoryName.toLowerCase().includes(k.toLowerCase())
    );
    return key ? GST_RATES[key] : GST_RATES['default'];
};

const Checkout = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));

    const [formData, setFormData] = useState({
        fullName: '', phone: '', address: '',
        city: '', state: '', pincode: ''
    });
    const [paymentMethod, setPaymentMethod] = useState('ONLINE');
    const [cartItems, setCartItems] = useState([]);
    const [loadingCart, setLoadingCart] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchCart = async () => {
            try {
                const res = await getCart(user.userId);
                setCartItems(res.data.cartItems || []);
            } catch {
                setError('Failed to load cart.');
            }
            setLoadingCart(false);
        };
        fetchCart();
    }, []);

    const handleChange = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    // ── Price calculations ────────────────────────────────────
    const subtotal = cartItems.reduce(
        (sum, item) => sum + item.product.price * item.quantity, 0
    );

    const gstAmount = cartItems.reduce((sum, item) => {
        const rate = getGstRate(item.product.category?.name);
        return sum + item.product.price * item.quantity * rate;
    }, 0);

    const deliveryCharge = subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_CHARGE;
    const codFee = paymentMethod === 'COD' ? COD_FEE : 0;
    const total = subtotal + gstAmount + deliveryCharge + codFee;

    // ── Place order ───────────────────────────────────────────
    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const shippingAddress =
            `${formData.fullName}, ${formData.phone}, ${formData.address}, ${formData.city}, ${formData.state} - ${formData.pincode}`;

        if (paymentMethod === 'COD') {
            try {
                await placeOrder({
                    buyerId: String(user.userId),
                    shippingAddress,
                    paymentMethod: 'COD',
                    totalAmount: total.toFixed(2)
                });
                navigate('/order-success');
            } catch {
                setError('Failed to place order. Please try again.');
            }
            setLoading(false);
        } else {
            // Online — go to payment page
            navigate('/payment', {
                state: {
                    amount: total.toFixed(2),
                    buyerId: user.userId,
                    shippingAddress,
                    paymentMethod: 'ONLINE'
                }
            });
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            {/* NAVBAR */}
            <nav style={styles.navbar}>
                <h1 style={styles.logo} onClick={() => navigate('/home')}>🛒 ShopHub</h1>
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

                    {/* LEFT — FORM */}
                    <div style={styles.formSection}>

                        {/* Delivery address */}
                        <h2 style={styles.sectionTitle}>📦 Delivery Address</h2>
                        {error && <div style={styles.errorBox}>⚠️ {error}</div>}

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

                            {/* PAYMENT METHOD */}
                            <h3 style={styles.paymentTitle}>💳 Payment Method</h3>
                            <div style={styles.paymentOptions}>

                                {/* Online */}
                                <div
                                    style={paymentMethod === 'ONLINE' ? styles.paymentCardActive : styles.paymentCard}
                                    onClick={() => setPaymentMethod('ONLINE')}>
                                    <div style={paymentMethod === 'ONLINE' ? styles.radioOn : styles.radioOff} />
                                    <div style={styles.paymentCardBody}>
                                        <p style={styles.paymentName}>💳 Online Payment</p>
                                        <p style={styles.paymentSub}>UPI / Card / NetBanking via Cashfree</p>
                                    </div>
                                    <span style={styles.secureTag}>🔒 Secure</span>
                                </div>

                                {/* COD */}
                                <div
                                    style={paymentMethod === 'COD' ? styles.paymentCardActive : styles.paymentCard}
                                    onClick={() => setPaymentMethod('COD')}>
                                    <div style={paymentMethod === 'COD' ? styles.radioOn : styles.radioOff} />
                                    <div style={styles.paymentCardBody}>
                                        <p style={styles.paymentName}>💵 Cash on Delivery</p>
                                        <p style={styles.paymentSub}>Pay when your order arrives</p>
                                    </div>
                                    <span style={styles.codTag}>+₹{COD_FEE} fee</span>
                                </div>
                            </div>

                            {paymentMethod === 'COD' && (
                                <div style={styles.codNote}>
                                    ℹ️ A ₹{COD_FEE} handling fee is charged for Cash on Delivery orders.
                                    Keep exact change ready at delivery.
                                </div>
                            )}

                            <button
                                style={loading ? styles.btnDisabled : styles.btn}
                                type="submit" disabled={loading}>
                                {loading ? '⏳ Processing...'
                                    : paymentMethod === 'COD'
                                    ? `💵 Place Order (COD) — ₹${total.toFixed(2)}`
                                    : `💳 Proceed to Payment — ₹${total.toFixed(2)}`}
                            </button>
                        </form>
                    </div>

                    {/* RIGHT — ORDER SUMMARY */}
                    <div style={styles.summaryBox}>
                        <h3 style={styles.summaryTitle}>🧾 Order Summary</h3>

                        {/* Cart items */}
                        {loadingCart ? (
                            <p style={styles.loadingText}>Loading...</p>
                        ) : (
                            <div style={styles.itemsList}>
                                {cartItems.map(item => (
                                    <div key={item.cartItemId} style={styles.cartItem}>
                                        <img
                                            src={item.product.imageUrl || 'https://via.placeholder.com/48'}
                                            alt={item.product.name}
                                            style={styles.cartItemImg}
                                        />
                                        <div style={styles.cartItemInfo}>
                                            <p style={styles.cartItemName}>{item.product.name}</p>
                                            <p style={styles.cartItemMeta}>
                                                Qty: {item.quantity} × ₹{item.product.price}
                                            </p>
                                            <p style={styles.cartItemGst}>
                                                GST ({((getGstRate(item.product.category?.name)) * 100).toFixed(0)}%)
                                            </p>
                                        </div>
                                        <p style={styles.cartItemTotal}>
                                            ₹{(item.product.price * item.quantity).toFixed(2)}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}

                        <hr style={styles.divider} />

                        {/* Price breakdown */}
                        <div style={styles.priceRow}>
                            <span style={styles.priceLabel}>Subtotal</span>
                            <span style={styles.priceValue}>₹{subtotal.toFixed(2)}</span>
                        </div>
                        <div style={styles.priceRow}>
                            <span style={styles.priceLabel}>GST</span>
                            <span style={styles.priceValue}>₹{gstAmount.toFixed(2)}</span>
                        </div>
                        <div style={styles.priceRow}>
                            <span style={styles.priceLabel}>Delivery</span>
                            <span style={deliveryCharge === 0 ? styles.freeLabel : styles.priceValue}>
                                {deliveryCharge === 0 ? '🎉 FREE' : `₹${deliveryCharge}`}
                            </span>
                        </div>
                        {paymentMethod === 'COD' && (
                            <div style={styles.priceRow}>
                                <span style={styles.priceLabel}>COD Fee</span>
                                <span style={styles.priceValue}>₹{COD_FEE}</span>
                            </div>
                        )}
                        {subtotal < FREE_DELIVERY_ABOVE && (
                            <p style={styles.freeDeliveryHint}>
                                Add ₹{(FREE_DELIVERY_ABOVE - subtotal).toFixed(0)} more for free delivery!
                            </p>
                        )}

                        <hr style={styles.divider} />

                        <div style={styles.totalRow}>
                            <span style={styles.totalLabel}>Total</span>
                            <span style={styles.totalValue}>₹{total.toFixed(2)}</span>
                        </div>

                        <div style={styles.gstNote}>
                            * Prices include applicable GST as per product category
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
        backgroundColor: C.dark, padding: '0 24px', height: '60px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: '0 2px 16px rgba(0,0,0,0.2)', position: 'sticky', top: 0, zIndex: 100
    },
    logo: { fontSize: '20px', fontWeight: 'bold', color: C.orange, margin: 0, cursor: 'pointer' },
    steps: { display: 'flex', alignItems: 'center', gap: '8px' },
    stepDone: { color: C.green, fontWeight: '600', fontSize: '13px' },
    stepActive: {
        color: C.orange, fontWeight: '700', fontSize: '13px',
        backgroundColor: 'rgba(249,115,22,0.15)', padding: '4px 10px', borderRadius: '20px'
    },
    stepPending: { color: '#475569', fontSize: '13px' },
    stepArrow: { color: '#475569', fontSize: '13px' },
    content: { padding: '24px 16px', maxWidth: '1100px', margin: '0 auto' },
    layout: { display: 'flex', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap' },

    // Form
    formSection: {
        flex: '1 1 480px', backgroundColor: C.white,
        borderRadius: '16px', padding: '28px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)'
    },
    sectionTitle: { fontSize: '18px', fontWeight: 'bold', color: C.dark, marginBottom: '20px', marginTop: 0 },
    errorBox: {
        backgroundColor: '#FEF2F2', color: C.red, padding: '11px 14px',
        borderRadius: '10px', marginBottom: '18px', fontSize: '13px', border: '1px solid #FECACA'
    },
    row: { display: 'flex', gap: '14px', flexWrap: 'wrap' },
    inputGroup: { flex: '1 1 140px', marginBottom: '16px' },
    label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '5px' },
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

    // Payment
    paymentTitle: { fontSize: '16px', fontWeight: 'bold', color: C.dark, margin: '8px 0 14px' },
    paymentOptions: { display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' },
    paymentCard: {
        display: 'flex', alignItems: 'center', gap: '12px',
        backgroundColor: C.light, padding: '14px',
        borderRadius: '12px', border: `2px solid ${C.border}`,
        cursor: 'pointer', transition: 'all 0.2s'
    },
    paymentCardActive: {
        display: 'flex', alignItems: 'center', gap: '12px',
        backgroundColor: '#FFF7ED', padding: '14px',
        borderRadius: '12px', border: `2px solid ${C.orange}`,
        cursor: 'pointer', transition: 'all 0.2s'
    },
    radioOn: {
        width: '18px', height: '18px', borderRadius: '50%',
        backgroundColor: C.orange, flexShrink: 0,
        boxShadow: `0 0 0 3px rgba(249,115,22,0.2)`
    },
    radioOff: {
        width: '18px', height: '18px', borderRadius: '50%',
        border: `2px solid ${C.border}`, flexShrink: 0, backgroundColor: C.white
    },
    paymentCardBody: { flex: 1 },
    paymentName: { fontSize: '14px', fontWeight: '600', color: C.dark, margin: 0 },
    paymentSub: { fontSize: '12px', color: C.gray, margin: '2px 0 0' },
    secureTag: { fontSize: '12px', color: C.green, fontWeight: '600', flexShrink: 0 },
    codTag: {
        fontSize: '12px', color: '#92400E', fontWeight: '600',
        backgroundColor: '#FEF3C7', padding: '3px 8px',
        borderRadius: '20px', flexShrink: 0
    },
    codNote: {
        backgroundColor: '#FEF3C7', color: '#92400E', padding: '11px 14px',
        borderRadius: '10px', fontSize: '13px', marginBottom: '16px',
        border: '1px solid #FDE68A'
    },
    btn: {
        width: '100%', padding: '14px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '12px',
        cursor: 'pointer', fontSize: '15px', fontWeight: 'bold', marginTop: '8px'
    },
    btnDisabled: {
        width: '100%', padding: '14px', backgroundColor: '#94A3B8',
        color: 'white', border: 'none', borderRadius: '12px',
        cursor: 'not-allowed', fontSize: '15px', marginTop: '8px'
    },

    // Summary
    summaryBox: {
        width: '300px', minWidth: '260px', backgroundColor: C.white,
        borderRadius: '16px', padding: '22px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        position: 'sticky', top: '80px', flex: '0 0 300px'
    },
    summaryTitle: { fontSize: '16px', fontWeight: 'bold', color: C.dark, marginBottom: '14px', marginTop: 0 },
    loadingText: { color: C.gray, fontSize: '13px', textAlign: 'center', padding: '20px 0' },
    itemsList: { display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '12px' },
    cartItem: { display: 'flex', gap: '10px', alignItems: 'center' },
    cartItemImg: { width: '44px', height: '44px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 },
    cartItemInfo: { flex: 1 },
    cartItemName: { fontSize: '12px', fontWeight: '600', color: C.dark, margin: 0 },
    cartItemMeta: { fontSize: '11px', color: C.gray, margin: '1px 0' },
    cartItemGst: { fontSize: '10px', color: '#8B5CF6', margin: 0 },
    cartItemTotal: { fontSize: '13px', fontWeight: 'bold', color: C.dark, flexShrink: 0 },
    divider: { border: 'none', borderTop: `1px solid ${C.border}`, margin: '12px 0' },
    priceRow: {
        display: 'flex', justifyContent: 'space-between',
        fontSize: '13px', color: C.gray, marginBottom: '8px'
    },
    priceLabel: { color: C.gray },
    priceValue: { color: C.dark, fontWeight: '500' },
    freeLabel: { color: C.green, fontWeight: '600' },
    freeDeliveryHint: {
        fontSize: '11px', color: C.orange, textAlign: 'right',
        margin: '-4px 0 8px', fontWeight: '500'
    },
    totalRow: {
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: '6px'
    },
    totalLabel: { fontSize: '15px', fontWeight: 'bold', color: C.dark },
    totalValue: { fontSize: '20px', fontWeight: 'bold', color: C.orange },
    gstNote: { fontSize: '10px', color: C.gray, marginBottom: '4px' },
    guaranteeBox: { display: 'flex', flexDirection: 'column', gap: '6px' },
    guarantee: { fontSize: '12px', color: C.gray, margin: 0 }
};

export default Checkout;