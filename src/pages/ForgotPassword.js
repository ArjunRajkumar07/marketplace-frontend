import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { resendOtp, checkOtp } from '../services/api';
import axios from 'axios';

const C = {
    orange: '#F97316', dark: '#1E293B',
    gray: '#64748B', light: '#F8FAFC',
    white: '#FFFFFF', border: '#E2E8F0',
    green: '#16A34A', red: '#DC2626'
};

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSendOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await resendOtp({ email });
            setSuccess('OTP sent to your email!');
            setStep(2);
        } catch {
            setError('Email not found. Please check and try again.');
        }
        setLoading(false);
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            // Use checkOtp — verifies but does NOT consume the OTP
            const response = await checkOtp({ email, otpCode: otp });
            if (response.data.includes('verified')) {
                setSuccess('OTP verified! Set your new password.');
                setStep(3);
            } else {
                setError(response.data);
            }
        } catch {
            setError('Invalid OTP. Please try again.');
        }
        setLoading(false);
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await axios.post('http://localhost:8080/api/auth/reset-password', {
                email, newPassword
            });
            setSuccess('Password reset successfully! Redirecting to login...');
            setTimeout(() => navigate('/login'), 2000);
        } catch {
            setError('Failed to reset password. Please try again.');
        }
        setLoading(false);
    };

    const handleResend = async () => {
        try {
            await resendOtp({ email });
            setSuccess('New OTP sent!');
            setError('');
            setOtp('');
        } catch {
            setError('Failed to resend OTP.');
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.left}>
                <div style={styles.leftContent}>
                    <h1 style={styles.brand}>🛒 ShopHub</h1>
                    <h2 style={styles.tagline}>Reset your password</h2>
                    <p style={styles.taglineSub}>Follow the steps to regain access</p>
                    <div style={styles.steps}>
                        {[
                            ['1', 'Enter Email', 'We verify your account'],
                            ['2', 'Verify OTP', 'Check your inbox'],
                            ['3', 'New Password', 'Set a strong password'],
                        ].map(([num, title, sub]) => (
                            <div key={num} style={styles.step}>
                                <div style={{
                                    ...styles.stepNum,
                                    backgroundColor: step >= parseInt(num)
                                        ? C.orange : 'rgba(255,255,255,0.15)'
                                }}>
                                    {step > parseInt(num) ? '✓' : num}
                                </div>
                                <div>
                                    <p style={styles.stepTitle}>{title}</p>
                                    <p style={styles.stepSub}>{sub}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div style={styles.right}>
                <div style={styles.card}>
                    <div style={styles.progressBar}>
                        <div style={{
                            ...styles.progressFill,
                            width: step === 1 ? '33%' : step === 2 ? '66%' : '100%'
                        }} />
                    </div>
                    <p style={styles.stepLabel}>Step {step} of 3</p>

                    <h2 style={styles.title}>
                        {step === 1 ? '📧 Enter your Email' :
                         step === 2 ? '🔢 Verify OTP' : '🔑 Set New Password'}
                    </h2>

                    {error && <div style={styles.error}>⚠️ {error}</div>}
                    {success && <div style={styles.successBox}>✅ {success}</div>}

                    {step === 1 && (
                        <form onSubmit={handleSendOtp}>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Registered Email Address</label>
                                <input style={styles.input} type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    required />
                            </div>
                            <button style={loading ? styles.btnDisabled : styles.btn}
                                type="submit" disabled={loading}>
                                {loading ? '⏳ Sending OTP...' : 'Send OTP →'}
                            </button>
                        </form>
                    )}

                    {step === 2 && (
                        <form onSubmit={handleVerifyOtp}>
                            <p style={styles.infoText}>
                                OTP sent to <b>{email}</b>
                            </p>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Enter 6-digit OTP</label>
                                <input style={styles.otpInput} type="text"
                                    placeholder="000000"
                                    value={otp}
                                    onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                                    maxLength={6} required />
                            </div>
                            <button style={loading ? styles.btnDisabled : styles.btn}
                                type="submit" disabled={loading}>
                                {loading ? '⏳ Verifying...' : 'Verify OTP →'}
                            </button>
                            <p style={styles.resendText}>
                                Didn't receive?{' '}
                                <span style={styles.resendLink} onClick={handleResend}>
                                    Resend OTP
                                </span>
                            </p>
                        </form>
                    )}

                    {step === 3 && (
                        <form onSubmit={handleResetPassword}>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>New Password</label>
                                <div style={styles.passwordWrapper}>
                                    <input
                                        style={styles.passwordInput}
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Min 6 characters"
                                        value={newPassword}
                                        onChange={e => setNewPassword(e.target.value)}
                                        minLength={6} required />
                                    <button type="button" style={styles.eyeBtn}
                                        onClick={() => setShowPassword(!showPassword)}>
                                        {showPassword ? '🙈' : '👁️'}
                                    </button>
                                </div>
                            </div>
                            <button style={loading ? styles.btnDisabled : styles.btn}
                                type="submit" disabled={loading}>
                                {loading ? '⏳ Resetting...' : '🔑 Reset Password'}
                            </button>
                        </form>
                    )}

                    <p style={styles.linkText}>
                        Remember your password?{' '}
                        <Link to="/login" style={styles.link}>Login here</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

const styles = {
    page: { display: 'flex', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' },
    left: {
        flex: 1, backgroundColor: C.dark,
        display: 'flex', alignItems: 'center',
        justifyContent: 'center', padding: '48px',
        borderRight: `3px solid ${C.orange}`
    },
    leftContent: { color: 'white', maxWidth: '420px' },
    brand: { fontSize: '32px', fontWeight: 'bold', color: C.orange, marginBottom: '16px' },
    tagline: { fontSize: '24px', fontWeight: 'bold', marginBottom: '12px', lineHeight: 1.3 },
    taglineSub: { fontSize: '15px', opacity: 0.7, marginBottom: '32px' },
    steps: { display: 'flex', flexDirection: 'column', gap: '20px' },
    step: { display: 'flex', alignItems: 'center', gap: '16px' },
    stepNum: {
        width: '36px', height: '36px', borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 'bold', fontSize: '16px', flexShrink: 0,
        color: 'white', transition: 'all 0.3s'
    },
    stepTitle: { fontWeight: 'bold', margin: 0, fontSize: '15px' },
    stepSub: { opacity: 0.7, margin: 0, fontSize: '13px' },
    right: {
        width: '520px', display: 'flex', alignItems: 'center',
        justifyContent: 'center', backgroundColor: C.light, padding: '32px'
    },
    card: {
        backgroundColor: C.white, borderRadius: '20px',
        padding: '40px', width: '100%',
        boxShadow: '0 8px 40px rgba(0,0,0,0.08)'
    },
    progressBar: {
        height: '4px', backgroundColor: '#E2E8F0',
        borderRadius: '2px', marginBottom: '8px', overflow: 'hidden'
    },
    progressFill: {
        height: '100%', backgroundColor: C.orange,
        borderRadius: '2px', transition: 'width 0.4s ease'
    },
    stepLabel: { fontSize: '12px', color: C.gray, marginBottom: '16px' },
    title: { fontSize: '22px', fontWeight: 'bold', color: C.dark, marginBottom: '20px' },
    error: {
        backgroundColor: '#FEF2F2', color: C.red,
        padding: '12px 16px', borderRadius: '10px',
        marginBottom: '16px', fontSize: '14px', border: '1px solid #FECACA'
    },
    successBox: {
        backgroundColor: '#F0FDF4', color: C.green,
        padding: '12px 16px', borderRadius: '10px',
        marginBottom: '16px', fontSize: '14px', border: '1px solid #BBF7D0'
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
    otpInput: {
        width: '100%', padding: '16px', borderRadius: '10px',
        border: `2px solid ${C.orange}`, fontSize: '24px',
        textAlign: 'center', letterSpacing: '8px',
        fontWeight: 'bold', boxSizing: 'border-box', outline: 'none'
    },
    passwordWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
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
    infoText: { fontSize: '14px', color: C.gray, marginBottom: '16px' },
    resendText: { textAlign: 'center', marginTop: '16px', fontSize: '13px', color: C.gray },
    resendLink: { color: C.orange, cursor: 'pointer', fontWeight: '600' },
    linkText: { textAlign: 'center', marginTop: '20px', fontSize: '14px', color: C.gray },
    link: { color: C.orange, fontWeight: 'bold', textDecoration: 'none' }
};

export default ForgotPassword;