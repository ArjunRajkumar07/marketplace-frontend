import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { createCashfreeOrder } from '../services/api';

const C = {
    orange: '#F97316', dark: '#1E293B', gray: '#64748B',
    light: '#F8FAFC', white: '#FFFFFF', border: '#E2E8F0',
    green: '#16A34A', red: '#DC2626'
};

const Payment = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { amount, buyerId, shippingAddress } = location.state || {};
    const user = JSON.parse(localStorage.getItem('user'));
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Load Cashfree JS SDK
    useEffect(() => {
        const script = document.createElement('script');
        script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
        script.async = true;
        document.body.appendChild(script);
        return () => document.body.removeChild(script);
    }, []);

    const handlePay = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await createCashfreeOrder({
                buyerId: String(buyerId || user?.userId),
                amount: Number(amount),
                customerEmail: user?.email || 'customer@example.com',
                customerPhone: user?.phone || '9999999999',
                shippingAddress
            });

            const { payment_session_id } = res.data;

            if (!payment_session_id) {
                setError('Failed to create payment session. Try again.');
                setLoading(false);
                return;
            }

            // Save shippingAddress + buyerId for callback page
            localStorage.setItem('pending_shipping', shippingAddress);
            localStorage.setItem('pending_buyerId', String(buyerId || user?.userId));
            localStorage.setItem('pending_amount', String(amount));

            // Open Cashfree checkout
            const cashfree = window.Cashfree({ mode: 'sandbox' });
            cashfree.checkout({
                paymentSessionId: payment_session_id,
                redirectTarget: '_self'
            });

        } catch (err) {
            setError('Payment initiation failed. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.header}>
                <h1 style={styles.logo}>🛒 ShopHub</h1>
                <div style={styles.headerRight}>
                    <span style={styles.secureTag}>🔒 Secure Payment</span>
                    <span style={styles.poweredBy}>Powered by Cashfree</span>
                </div>
            </div>

            <div style={styles.content}>
                <div style={styles.layout}>

                    {/* LEFT — Pay Button */}
                    <div style={styles.paymentSection}>
                        <h2 style={styles.payTitle}>Complete Your Payment</h2>
                        <p style={styles.paySubtitle}>
                            Click below to open Cashfree's secure checkout — UPI, Cards, Net Banking all supported.
                        </p>

                        <div style={styles.amountDisplay}>
                            <p style={styles.amountLabel}>Amount to Pay</p>
                            <p style={styles.amountValue}>₹{amount}</p>
                        </div>

                        <div style={styles.methodsList}>
                            {['📱 UPI — GPay, PhonePe, Paytm', '💳 Credit & Debit Cards', '🏦 Net Banking', '💼 Wallets'].map(m => (
                                <div key={m} style={styles.methodItem}>
                                    <span style={styles.methodCheck}>✓</span>
                                    <span style={styles.methodText}>{m}</span>
                                </div>
                            ))}
                        </div>

                        {error && <div style={styles.errorBox}>{error}</div>}

                        <button
                            style={loading ? styles.payBtnDisabled : styles.payBtn}
                            onClick={handlePay}
                            disabled={loading}>
                            {loading ? '⏳ Opening Checkout...' : `🔒 Pay ₹${amount} Securely →`}
                        </button>

                        <p style={styles.hint}>
                            You'll be redirected to Cashfree's secure payment page
                        </p>

                        <button style={styles.backBtn} onClick={() => navigate('/cart')}>
                            ← Back to Cart
                        </button>
                    </div>

                    {/* RIGHT — Summary */}
                    <div style={styles.summary}>
                        <h3 style={styles.summaryTitle}>Order Summary</h3>
                        <div style={styles.summaryRows}>
                            <div style={styles.summaryRow}>
                                <span>Subtotal</span><span>₹{amount}</span>
                            </div>
                            <div style={styles.summaryRow}>
                                <span>Delivery</span>
                                <span style={{ color: C.green }}>FREE</span>
                            </div>
                            <div style={styles.summaryRow}>
                                <span>Platform Fee</span><span>₹0</span>
                            </div>
                        </div>
                        <div style={styles.totalRow}>
                            <span style={styles.totalLabel}>Total</span>
                            <span style={styles.totalValue}>₹{amount}</span>
                        </div>
                        <div style={styles.addressBox}>
                            <p style={styles.addressLabel}>📍 Delivery Address</p>
                            <p style={styles.addressText}>{shippingAddress}</p>
                        </div>
                        <div style={styles.secureBox}>
                            <p style={styles.secureItem}>🔒 256-bit SSL Encryption</p>
                            <p style={styles.secureItem}>✅ PCI DSS Compliant</p>
                            <p style={styles.secureItem}>🛡️ Fraud Protection Active</p>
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
        fontSize: '13px', color: '#94A3B8', backgroundColor: 'rgba(255,255,255,0.05)',
        padding: '4px 12px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.1)'
    },
    poweredBy: { fontSize: '12px', color: '#475569' },
    content: { padding: '40px 32px', maxWidth: '1000px', margin: '0 auto' },
    layout: { display: 'flex', gap: '24px', alignItems: 'flex-start' },
    paymentSection: {
        flex: 1, backgroundColor: '#FFFFFF', borderRadius: '16px',
        padding: '32px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)'
    },
    payTitle: { fontSize: '22px', fontWeight: 'bold', color: '#1E293B', marginBottom: '8px' },
    paySubtitle: { fontSize: '14px', color: '#64748B', marginBottom: '28px' },
    amountDisplay: {
        backgroundColor: '#FFF7ED', border: '2px solid #FED7AA',
        borderRadius: '12px', padding: '20px', textAlign: 'center', marginBottom: '24px'
    },
    amountLabel: { fontSize: '13px', color: '#9A3412', margin: '0 0 4px', fontWeight: '600' },
    amountValue: { fontSize: '36px', fontWeight: 'bold', color: '#F97316', margin: 0 },
    methodsList: { marginBottom: '28px' },
    methodItem: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' },
    methodCheck: {
        width: '22px', height: '22px', backgroundColor: '#DCFCE7',
        color: '#16A34A', borderRadius: '50%', display: 'flex',
        alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '12px',
        flexShrink: 0
    },
    methodText: { fontSize: '14px', color: '#374151', fontWeight: '500' },
    errorBox: {
        backgroundColor: '#FEE2E2', color: '#DC2626', padding: '12px 16px',
        borderRadius: '10px', fontSize: '14px', marginBottom: '16px',
        border: '1px solid #FECACA'
    },
    payBtn: {
        width: '100%', padding: '16px', backgroundColor: '#F97316',
        color: 'white', border: 'none', borderRadius: '12px',
        cursor: 'pointer', fontSize: '17px', fontWeight: 'bold',
        boxShadow: '0 4px 14px rgba(249,115,22,0.4)', marginBottom: '12px'
    },
    payBtnDisabled: {
        width: '100%', padding: '16px', backgroundColor: '#94A3B8',
        color: 'white', border: 'none', borderRadius: '12px',
        cursor: 'not-allowed', fontSize: '17px', fontWeight: 'bold', marginBottom: '12px'
    },
    hint: { fontSize: '12px', color: '#94A3B8', textAlign: 'center', marginBottom: '20px' },
    backBtn: {
        width: '100%', padding: '12px', backgroundColor: '#F1F5F9',
        color: '#64748B', border: '1px solid #E2E8F0', borderRadius: '10px',
        cursor: 'pointer', fontSize: '14px'
    },
    summary: {
        width: '300px', backgroundColor: '#FFFFFF', borderRadius: '16px',
        padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        position: 'sticky', top: '20px'
    },
    summaryTitle: { fontSize: '16px', fontWeight: 'bold', color: '#1E293B', marginBottom: '16px' },
    summaryRows: { marginBottom: '16px' },
    summaryRow: {
        display: 'flex', justifyContent: 'space-between',
        fontSize: '14px', color: '#64748B', marginBottom: '10px'
    },
    totalRow: {
        display: 'flex', justifyContent: 'space-between',
        padding: '16px 0', borderTop: '2px solid #E2E8F0',
        borderBottom: '2px solid #E2E8F0', marginBottom: '16px'
    },
    totalLabel: { fontSize: '16px', fontWeight: 'bold', color: '#1E293B' },
    totalValue: { fontSize: '22px', fontWeight: 'bold', color: '#1E293B' },
    addressBox: {
        backgroundColor: '#F8FAFC', borderRadius: '10px',
        padding: '12px', marginBottom: '16px'
    },
    addressLabel: { fontSize: '12px', fontWeight: '700', color: '#64748B', margin: '0 0 4px' },
    addressText: { fontSize: '13px', color: '#1E293B', margin: 0 },
    secureBox: {
        backgroundColor: '#F0FDF4', borderRadius: '10px',
        padding: '14px', marginBottom: '16px'
    },
    secureItem: { fontSize: '12px', color: '#16A34A', margin: '4px 0', fontWeight: '600' },
    cashfreeBadge: {
        textAlign: 'center', fontSize: '12px', color: '#94A3B8',
        display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center'
    },
    cashfreeText: { fontSize: '14px', fontWeight: '700', color: '#6366F1' }
};

export default Payment;