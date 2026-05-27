import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { placeOrder } from '../services/api';

const C = {
    orange: '#F97316', dark: '#1E293B',
    gray: '#64748B', light: '#F8FAFC',
    white: '#FFFFFF', border: '#E2E8F0',
    green: '#16A34A', red: '#DC2626'
};

const Payment = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { amount, buyerId, shippingAddress } = location.state || {};
    const user = JSON.parse(localStorage.getItem('user'));

    const [activeTab, setActiveTab] = useState('upi');
    const [upiId, setUpiId] = useState('');
    const [cardData, setCardData] = useState({
        number: '', name: '', expiry: '', cvv: ''
    });
    const [loading, setLoading] = useState(false);
    const [paymentDone, setPaymentDone] = useState(false);
    const [failed, setFailed] = useState(false);

    const handleUpiPay = async (e) => {
        e.preventDefault();
        if (!upiId.includes('@')) {
            alert('Please enter a valid UPI ID (example: arjun@upi)');
            return;
        }
        processPayment();
    };

    const handleCardPay = async (e) => {
        e.preventDefault();
        processPayment();
    };

    const handleNetBanking = () => {
        processPayment();
    };

    const processPayment = async () => {
        setLoading(true);
        // Simulate payment processing delay
        await new Promise(resolve => setTimeout(resolve, 3000));

        try {
            // Place the order after successful payment
            await placeOrder({
                buyerId: String(buyerId || user?.userId),
                shippingAddress: shippingAddress || 'Default Address'
            });
            setLoading(false);
            setPaymentDone(true);
            // Redirect to orders after 3 seconds
            setTimeout(() => navigate('/orders'), 3000);
        } catch (err) {
            setLoading(false);
            setFailed(true);
        }
    };

    // LOADING SCREEN
    if (loading) return (
        <div style={styles.fullPage}>
            <div style={styles.loadingBox}>
                <div style={styles.spinnerRing}></div>
                <h2 style={styles.loadingTitle}>Processing Payment...</h2>
                <p style={styles.loadingText}>Please do not close this window</p>
                <p style={styles.loadingAmount}>₹{amount}</p>
                <div style={styles.secureRow}>
                    <span>🔒</span>
                    <span style={styles.secureText}>256-bit SSL Encrypted</span>
                </div>
            </div>
        </div>
    );

    // SUCCESS SCREEN
    if (paymentDone) return (
        <div style={styles.fullPage}>
            <div style={styles.successBox}>
                <div style={styles.successIcon}>✅</div>
                <h2 style={styles.successTitle}>Payment Successful!</h2>
                <p style={styles.successAmount}>₹{amount} paid successfully</p>
                <p style={styles.successText}>
                    Your order has been placed. Redirecting to orders...
                </p>
                <div style={styles.successDetails}>
                    <div style={styles.successRow}>
                        <span>Transaction ID</span>
                        <span style={styles.successValue}>
                            TXN{Date.now()}
                        </span>
                    </div>
                    <div style={styles.successRow}>
                        <span>Amount</span>
                        <span style={styles.successValue}>₹{amount}</span>
                    </div>
                    <div style={styles.successRow}>
                        <span>Status</span>
                        <span style={{ color: C.green, fontWeight: '700' }}>
                            SUCCESS
                        </span>
                    </div>
                    <div style={styles.successRow}>
                        <span>Payment Method</span>
                        <span style={styles.successValue}>
                            {activeTab.toUpperCase()}
                        </span>
                    </div>
                </div>
                <button style={styles.viewOrderBtn}
                    onClick={() => navigate('/orders')}>
                    View My Orders →
                </button>
            </div>
        </div>
    );

    // FAILED SCREEN
    if (failed) return (
        <div style={styles.fullPage}>
            <div style={styles.failedBox}>
                <div style={styles.failedIcon}>❌</div>
                <h2 style={styles.failedTitle}>Payment Failed!</h2>
                <p style={styles.failedText}>
                    Something went wrong. Please try again.
                </p>
                <button style={styles.retryBtn}
                    onClick={() => setFailed(false)}>
                    Try Again
                </button>
                <button style={styles.cancelPayBtn}
                    onClick={() => navigate('/cart')}>
                    Back to Cart
                </button>
            </div>
        </div>
    );

    return (
        <div style={styles.page}>

            {/* HEADER */}
            <div style={styles.header}>
                <h1 style={styles.logo}>🛒 ShopHub</h1>
                <div style={styles.headerRight}>
                    <span style={styles.secureTag}>🔒 Secure Payment</span>
                    <span style={styles.poweredBy}>Powered by Cashfree</span>
                </div>
            </div>

            <div style={styles.content}>
                <div style={styles.layout}>

                    {/* PAYMENT METHODS */}
                    <div style={styles.paymentSection}>
                        <h2 style={styles.payTitle}>Complete Payment</h2>
                        <p style={styles.paySubtitle}>
                            Choose your preferred payment method
                        </p>

                        {/* TABS */}
                        <div style={styles.tabs}>
                            {[
                                { id: 'upi', label: '📱 UPI' },
                                { id: 'card', label: '💳 Card' },
                                { id: 'netbanking', label: '🏦 Net Banking' },
                            ].map(tab => (
                                <button key={tab.id}
                                    style={activeTab === tab.id
                                        ? styles.tabActive : styles.tab}
                                    onClick={() => setActiveTab(tab.id)}>
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        {/* UPI TAB */}
                        {activeTab === 'upi' && (
                            <div style={styles.tabContent}>
                                <p style={styles.tabDesc}>
                                    Pay using any UPI app — GPay, PhonePe, Paytm
                                </p>
                                <div style={styles.upiApps}>
                                    {['GPay', 'PhonePe', 'Paytm', 'BHIM'].map(app => (
                                        <div key={app} style={styles.upiApp}>
                                            <span style={styles.upiAppIcon}>
                                                {app === 'GPay' ? '🟦' :
                                                 app === 'PhonePe' ? '🟪' :
                                                 app === 'Paytm' ? '🟦' : '🟩'}
                                            </span>
                                            <span style={styles.upiAppName}>{app}</span>
                                        </div>
                                    ))}
                                </div>
                                <form onSubmit={handleUpiPay}>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>
                                            Enter UPI ID
                                        </label>
                                        <input
                                            style={styles.input}
                                            type="text"
                                            placeholder="yourname@upi"
                                            value={upiId}
                                            onChange={e => setUpiId(e.target.value)}
                                            required
                                        />
                                        <p style={styles.inputHint}>
                                            Example: arjun@okicici, 9999999999@ybl
                                        </p>
                                    </div>
                                    <button style={styles.payBtn} type="submit">
                                        Pay ₹{amount} →
                                    </button>
                                </form>
                            </div>
                        )}

                        {/* CARD TAB */}
                        {activeTab === 'card' && (
                            <div style={styles.tabContent}>
                                <p style={styles.tabDesc}>
                                    Pay using Credit or Debit Card
                                </p>
                                <form onSubmit={handleCardPay}>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>
                                            Card Number
                                        </label>
                                        <input
                                            style={styles.input}
                                            type="text"
                                            placeholder="1234 5678 9012 3456"
                                            maxLength={19}
                                            value={cardData.number}
                                            onChange={e => setCardData({
                                                ...cardData,
                                                number: e.target.value
                                                    .replace(/\D/g, '')
                                                    .replace(/(.{4})/g, '$1 ')
                                                    .trim()
                                            })}
                                            required
                                        />
                                    </div>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>
                                            Cardholder Name
                                        </label>
                                        <input
                                            style={styles.input}
                                            type="text"
                                            placeholder="Name on card"
                                            value={cardData.name}
                                            onChange={e => setCardData({
                                                ...cardData, name: e.target.value
                                            })}
                                            required
                                        />
                                    </div>
                                    <div style={styles.cardRow}>
                                        <div style={styles.inputGroup}>
                                            <label style={styles.label}>
                                                Expiry Date
                                            </label>
                                            <input
                                                style={styles.input}
                                                type="text"
                                                placeholder="MM/YY"
                                                maxLength={5}
                                                value={cardData.expiry}
                                                onChange={e => setCardData({
                                                    ...cardData,
                                                    expiry: e.target.value
                                                })}
                                                required
                                            />
                                        </div>
                                        <div style={styles.inputGroup}>
                                            <label style={styles.label}>CVV</label>
                                            <input
                                                style={styles.input}
                                                type="password"
                                                placeholder="•••"
                                                maxLength={3}
                                                value={cardData.cvv}
                                                onChange={e => setCardData({
                                                    ...cardData, cvv: e.target.value
                                                })}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <button style={styles.payBtn} type="submit">
                                        Pay ₹{amount} →
                                    </button>
                                </form>
                            </div>
                        )}

                        {/* NET BANKING TAB */}
                        {activeTab === 'netbanking' && (
                            <div style={styles.tabContent}>
                                <p style={styles.tabDesc}>
                                    Select your bank to pay
                                </p>
                                <div style={styles.bankGrid}>
                                    {[
                                        ['SBI', '🏦'],
                                        ['HDFC', '🏦'],
                                        ['ICICI', '🏦'],
                                        ['Axis', '🏦'],
                                        ['Kotak', '🏦'],
                                        ['Yes Bank', '🏦'],
                                    ].map(([bank, icon]) => (
                                        <div key={bank} style={styles.bankCard}
                                            onClick={handleNetBanking}>
                                            <span style={styles.bankIcon}>{icon}</span>
                                            <span style={styles.bankName}>{bank}</span>
                                        </div>
                                    ))}
                                </div>
                                <p style={styles.bankHint}>
                                    You will be redirected to your bank's secure page
                                </p>
                            </div>
                        )}
                    </div>

                    {/* ORDER SUMMARY */}
                    <div style={styles.summary}>
                        <h3 style={styles.summaryTitle}>Order Summary</h3>
                        <div style={styles.summaryRows}>
                            <div style={styles.summaryRow}>
                                <span>Subtotal</span>
                                <span>₹{amount}</span>
                            </div>
                            <div style={styles.summaryRow}>
                                <span>Delivery</span>
                                <span style={{ color: C.green }}>FREE</span>
                            </div>
                            <div style={styles.summaryRow}>
                                <span>Platform Fee</span>
                                <span>₹0</span>
                            </div>
                        </div>
                        <div style={styles.totalRow}>
                            <span style={styles.totalLabel}>Total</span>
                            <span style={styles.totalValue}>₹{amount}</span>
                        </div>
                        <div style={styles.secureBox}>
                            <p style={styles.secureItem}>🔒 256-bit SSL Encryption</p>
                            <p style={styles.secureItem}>✅ PCI DSS Compliant</p>
                            <p style={styles.secureItem}>🛡️ Fraud Protection</p>
                        </div>
                        <div style={styles.cashfreeBadge}>
                            <span>Powered by</span>
                            <span style={styles.cashfreeText}>💳 Cashfree Payments</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const styles = {
    page: { minHeight: '100vh', backgroundColor: '#F1F5F9', fontFamily: 'Segoe UI, sans-serif' },
    header: {
        backgroundColor: '#1E293B', padding: '0 32px', height: '60px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
    },
    logo: { fontSize: '20px', fontWeight: 'bold', color: '#F97316', margin: 0 },
    headerRight: { display: 'flex', alignItems: 'center', gap: '16px' },
    secureTag: {
        fontSize: '13px', color: '#94A3B8',
        backgroundColor: 'rgba(255,255,255,0.05)',
        padding: '4px 12px', borderRadius: '20px',
        border: '1px solid rgba(255,255,255,0.1)'
    },
    poweredBy: { fontSize: '12px', color: '#475569' },
    content: { padding: '32px', maxWidth: '1000px', margin: '0 auto' },
    layout: { display: 'flex', gap: '24px', alignItems: 'flex-start' },
    paymentSection: {
        flex: 1, backgroundColor: '#FFFFFF', borderRadius: '16px',
        padding: '28px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)'
    },
    payTitle: { fontSize: '20px', fontWeight: 'bold', color: '#1E293B', marginBottom: '4px' },
    paySubtitle: { fontSize: '14px', color: '#64748B', marginBottom: '24px' },
    tabs: {
        display: 'flex', gap: '0', marginBottom: '24px',
        border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden'
    },
    tab: {
        flex: 1, padding: '12px', border: 'none',
        backgroundColor: '#F8FAFC', cursor: 'pointer',
        fontSize: '14px', fontWeight: '600', color: '#64748B'
    },
    tabActive: {
        flex: 1, padding: '12px', border: 'none',
        backgroundColor: '#F97316', cursor: 'pointer',
        fontSize: '14px', fontWeight: '600', color: 'white'
    },
    tabContent: { animation: 'fadeIn 0.2s ease' },
    tabDesc: { fontSize: '14px', color: '#64748B', marginBottom: '20px' },
    upiApps: {
        display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap'
    },
    upiApp: {
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: '6px', padding: '12px 16px', backgroundColor: '#F8FAFC',
        borderRadius: '10px', border: '1px solid #E2E8F0', cursor: 'pointer'
    },
    upiAppIcon: { fontSize: '24px' },
    upiAppName: { fontSize: '12px', fontWeight: '600', color: '#374151' },
    inputGroup: { marginBottom: '16px', flex: 1 },
    label: {
        display: 'block', fontSize: '13px',
        fontWeight: '600', color: '#374151', marginBottom: '6px'
    },
    input: {
        width: '100%', padding: '12px 16px', borderRadius: '10px',
        border: '1.5px solid #E2E8F0', fontSize: '14px',
        boxSizing: 'border-box', outline: 'none', fontFamily: 'Segoe UI, sans-serif'
    },
    inputHint: { fontSize: '12px', color: '#94A3B8', margin: '4px 0 0' },
    cardRow: { display: 'flex', gap: '16px' },
    payBtn: {
        width: '100%', padding: '14px', backgroundColor: '#F97316',
        color: 'white', border: 'none', borderRadius: '10px',
        cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', marginTop: '8px'
    },
    bankGrid: {
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '12px', marginBottom: '16px'
    },
    bankCard: {
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: '8px', padding: '16px', backgroundColor: '#F8FAFC',
        borderRadius: '10px', border: '1px solid #E2E8F0',
        cursor: 'pointer', transition: 'all 0.2s'
    },
    bankIcon: { fontSize: '24px' },
    bankName: { fontSize: '13px', fontWeight: '600', color: '#374151' },
    bankHint: { fontSize: '12px', color: '#94A3B8', textAlign: 'center' },
    summary: {
        width: '300px', backgroundColor: '#FFFFFF', borderRadius: '16px',
        padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        position: 'sticky', top: '20px'
    },
    summaryTitle: {
        fontSize: '16px', fontWeight: 'bold',
        color: '#1E293B', marginBottom: '16px'
    },
    summaryRows: { marginBottom: '16px' },
    summaryRow: {
        display: 'flex', justifyContent: 'space-between',
        fontSize: '14px', color: '#64748B', marginBottom: '10px'
    },
    totalRow: {
        display: 'flex', justifyContent: 'space-between',
        padding: '16px 0', borderTop: '2px solid #E2E8F0',
        borderBottom: '2px solid #E2E8F0', marginBottom: '20px'
    },
    totalLabel: { fontSize: '16px', fontWeight: 'bold', color: '#1E293B' },
    totalValue: { fontSize: '22px', fontWeight: 'bold', color: '#1E293B' },
    secureBox: {
        backgroundColor: '#F0FDF4', borderRadius: '10px',
        padding: '14px', marginBottom: '16px'
    },
    secureItem: { fontSize: '12px', color: '#16A34A', margin: '4px 0', fontWeight: '600' },
    cashfreeBadge: {
        textAlign: 'center', fontSize: '12px', color: '#94A3B8',
        display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center'
    },
    cashfreeText: { fontSize: '14px', fontWeight: '700', color: '#6366F1' },
    // Full page screens
    fullPage: {
        minHeight: '100vh', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#F1F5F9', fontFamily: 'Segoe UI, sans-serif'
    },
    loadingBox: {
        textAlign: 'center', backgroundColor: 'white',
        padding: '48px', borderRadius: '20px',
        boxShadow: '0 8px 40px rgba(0,0,0,0.1)', width: '360px'
    },
    spinnerRing: {
        width: '60px', height: '60px', borderRadius: '50%',
        border: '4px solid #E2E8F0', borderTop: '4px solid #F97316',
        margin: '0 auto 24px', animation: 'spin 1s linear infinite'
    },
    loadingTitle: { fontSize: '20px', fontWeight: 'bold', color: '#1E293B', marginBottom: '8px' },
    loadingText: { fontSize: '14px', color: '#64748B', marginBottom: '16px' },
    loadingAmount: { fontSize: '28px', fontWeight: 'bold', color: '#F97316', marginBottom: '16px' },
    secureRow: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' },
    secureText: { fontSize: '12px', color: '#94A3B8' },
    successBox: {
        textAlign: 'center', backgroundColor: 'white',
        padding: '48px', borderRadius: '20px',
        boxShadow: '0 8px 40px rgba(0,0,0,0.1)', width: '420px'
    },
    successIcon: { fontSize: '64px', marginBottom: '16px' },
    successTitle: { fontSize: '24px', fontWeight: 'bold', color: '#16A34A', marginBottom: '8px' },
    successAmount: { fontSize: '20px', fontWeight: 'bold', color: '#1E293B', marginBottom: '8px' },
    successText: { fontSize: '14px', color: '#64748B', marginBottom: '24px' },
    successDetails: {
        backgroundColor: '#F8FAFC', borderRadius: '12px',
        padding: '16px', marginBottom: '24px', textAlign: 'left'
    },
    successRow: {
        display: 'flex', justifyContent: 'space-between',
        fontSize: '13px', color: '#64748B', marginBottom: '10px'
    },
    successValue: { fontWeight: '600', color: '#1E293B' },
    viewOrderBtn: {
        width: '100%', padding: '14px', backgroundColor: '#F97316',
        color: 'white', border: 'none', borderRadius: '10px',
        cursor: 'pointer', fontSize: '16px', fontWeight: 'bold'
    },
    failedBox: {
        textAlign: 'center', backgroundColor: 'white',
        padding: '48px', borderRadius: '20px',
        boxShadow: '0 8px 40px rgba(0,0,0,0.1)', width: '360px'
    },
    failedIcon: { fontSize: '64px', marginBottom: '16px' },
    failedTitle: { fontSize: '24px', fontWeight: 'bold', color: '#DC2626', marginBottom: '8px' },
    failedText: { fontSize: '14px', color: '#64748B', marginBottom: '24px' },
    retryBtn: {
        width: '100%', padding: '14px', backgroundColor: '#F97316',
        color: 'white', border: 'none', borderRadius: '10px',
        cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', marginBottom: '12px'
    },
    cancelPayBtn: {
        width: '100%', padding: '14px', backgroundColor: '#F1F5F9',
        color: '#64748B', border: '1px solid #E2E8F0', borderRadius: '10px',
        cursor: 'pointer', fontSize: '16px'
    }
};

export default Payment;