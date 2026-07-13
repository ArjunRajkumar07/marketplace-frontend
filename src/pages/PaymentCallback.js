import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { verifyCashfreeOrder, placeOrder } from '../services/api';

const C = {
    orange: '#F97316', dark: '#1E293B', green: '#16A34A',
    red: '#DC2626', gray: '#64748B', light: '#F1F5F9', white: '#FFFFFF'
};

const PaymentCallback = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [status, setStatus] = useState('verifying'); // verifying | success | failed
    const [txnId, setTxnId] = useState('');
    const [amount, setAmount] = useState('');

    useEffect(() => {
        const orderId = searchParams.get('order_id');
        if (orderId) {
            verifyAndPlace(orderId);
        } else {
            setStatus('failed');
        }
    }, []);

    const verifyAndPlace = async (orderId) => {
        try {
            const res = await verifyCashfreeOrder(orderId);
            const orderData = res.data;
            const paymentStatus = orderData?.order_status;

            if (paymentStatus === 'PAID') {
                // Place the actual marketplace order
                const buyerId = localStorage.getItem('pending_buyerId');
                const shippingAddress = localStorage.getItem('pending_shipping');
                const paidAmount = localStorage.getItem('pending_amount');

                await placeOrder({
                    buyerId: String(buyerId),
                    shippingAddress: shippingAddress || 'Default Address'
                });

                // Cleanup localStorage
                localStorage.removeItem('pending_shipping');
                localStorage.removeItem('pending_buyerId');
                localStorage.removeItem('pending_amount');

                setTxnId(orderId);
                setAmount(paidAmount);
                setStatus('success');

                // Auto redirect after 4 seconds
                setTimeout(() => navigate('/orders'), 4000);
            } else {
                setStatus('failed');
            }
        } catch (err) {
            console.error('Verification error:', err);
            setStatus('failed');
        }
    };

    // VERIFYING
    if (status === 'verifying') return (
        <div style={styles.fullPage}>
            <div style={styles.box}>
                <div style={styles.spinner}></div>
                <h2 style={styles.title}>Verifying Payment...</h2>
                <p style={styles.sub}>Please wait, do not close this window</p>
            </div>
        </div>
    );

    // SUCCESS
    if (status === 'success') return (
        <div style={styles.fullPage}>
            <div style={styles.box}>
                <div style={styles.iconCircle}>✅</div>
                <h2 style={{ ...styles.title, color: C.green }}>Payment Successful!</h2>
                <p style={styles.amountText}>₹{amount} paid successfully</p>
                <p style={styles.sub}>Your order has been placed. Redirecting to orders...</p>
                <div style={styles.detailsBox}>
                    <div style={styles.detailRow}>
                        <span style={styles.detailKey}>Transaction ID</span>
                        <span style={styles.detailVal}>{txnId}</span>
                    </div>
                    <div style={styles.detailRow}>
                        <span style={styles.detailKey}>Amount</span>
                        <span style={styles.detailVal}>₹{amount}</span>
                    </div>
                    <div style={styles.detailRow}>
                        <span style={styles.detailKey}>Status</span>
                        <span style={{ color: C.green, fontWeight: '700' }}>PAID</span>
                    </div>
                </div>
                <button style={styles.primaryBtn} onClick={() => navigate('/orders')}>
                    View My Orders →
                </button>
            </div>
        </div>
    );

    // FAILED
    return (
        <div style={styles.fullPage}>
            <div style={styles.box}>
                <div style={styles.iconCircle}>❌</div>
                <h2 style={{ ...styles.title, color: C.red }}>Payment Failed!</h2>
                <p style={styles.sub}>
                    Your payment could not be verified. No money has been deducted.
                </p>
                <button style={styles.primaryBtn} onClick={() => navigate('/cart')}>
                    ← Try Again
                </button>
                <button style={styles.secondaryBtn} onClick={() => navigate('/home')}>
                    Go to Home
                </button>
            </div>
        </div>
    );
};

const styles = {
    fullPage: {
        minHeight: '100vh', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: C.light, fontFamily: 'Segoe UI, sans-serif'
    },
    box: {
        backgroundColor: C.white, borderRadius: '20px',
        padding: '48px', width: '420px', maxWidth: '95vw',
        boxShadow: '0 8px 40px rgba(0,0,0,0.1)', textAlign: 'center'
    },
    spinner: {
        width: '56px', height: '56px', borderRadius: '50%',
        border: '4px solid #E2E8F0', borderTop: `4px solid ${C.orange}`,
        margin: '0 auto 24px',
        animation: 'spin 1s linear infinite'
    },
    iconCircle: { fontSize: '64px', marginBottom: '16px' },
    title: { fontSize: '24px', fontWeight: 'bold', color: C.dark, marginBottom: '8px' },
    amountText: { fontSize: '20px', fontWeight: 'bold', color: C.dark, marginBottom: '8px' },
    sub: { fontSize: '14px', color: C.gray, marginBottom: '24px' },
    detailsBox: {
        backgroundColor: '#F8FAFC', borderRadius: '12px',
        padding: '16px', marginBottom: '24px', textAlign: 'left'
    },
    detailRow: {
        display: 'flex', justifyContent: 'space-between',
        fontSize: '13px', color: C.gray, marginBottom: '10px'
    },
    detailKey: { color: C.gray },
    detailVal: { fontWeight: '600', color: C.dark },
    primaryBtn: {
        width: '100%', padding: '14px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '10px',
        cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', marginBottom: '12px'
    },
    secondaryBtn: {
        width: '100%', padding: '14px', backgroundColor: '#F1F5F9',
        color: C.gray, border: '1px solid #E2E8F0', borderRadius: '10px',
        cursor: 'pointer', fontSize: '16px'
    }
};

export default PaymentCallback;