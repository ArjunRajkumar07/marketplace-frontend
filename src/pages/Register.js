import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser, verifyOtp, uploadIdProof } from '../services/api';

const Register = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [formData, setFormData] = useState({
        name: '', email: '', phone: '', password: '', role: 'BUYER'
    });
    const [otp, setOtp] = useState('');
    const [idProofFile, setIdProofFile] = useState(null);
    const [idProofType, setIdProofType] = useState('AADHAAR');
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await registerUser(formData);
            setSuccess(response.data);
            setStep(2);
        } catch (err) {
            setError('Registration failed. Please try again.');
        }
        setLoading(false);
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await verifyOtp({ email: formData.email, otpCode: otp });
            if (response.data.includes('successfully')) {
                setSuccess(response.data);
                // If seller, go to ID proof step, else go to login
                if (formData.role === 'SELLER') {
                    setStep(3);
                    setSuccess('');
                } else {
                    setTimeout(() => navigate('/login'), 2000);
                }
            } else {
                setError(response.data);
            }
        } catch (err) {
            setError('Invalid OTP. Please try again.');
        }
        setLoading(false);
    };

    const handleIdProofUpload = async (e) => {
        e.preventDefault();
        if (!idProofFile) {
            setError('Please select a file to upload.');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const data = new FormData();
            data.append('file', idProofFile);
            data.append('email', formData.email);
            data.append('idProofType', idProofType);
            await uploadIdProof(data);
            setSuccess('ID proof uploaded! Your account is pending admin approval.');
            setTimeout(() => navigate('/login'), 3000);
        } catch (err) {
            setError('Upload failed. Please try again.');
        }
        setLoading(false);
    };

    const totalSteps = formData.role === 'SELLER' ? 3 : 2;
    const progressWidth = step === 1 ? '33%' : step === 2 ? '66%' : '100%';

    return (
        <div style={styles.page}>
            <div style={styles.left}>
                <div style={styles.leftContent}>
                    <h1 style={styles.brand}>🛒 ShopHub</h1>
                    <h2 style={styles.tagline}>Join thousands of buyers & sellers</h2>
                    <p style={styles.taglineSub}>Create your free account in minutes</p>
                    <div style={styles.steps}>
                        {[
                            ['1', 'Fill your details', 'Name, email and password'],
                            ['2', 'Verify your email', 'Enter the OTP we send you'],
                            ['3', 'Upload ID Proof', 'Aadhaar or PAN for verification'],
                        ].map(([num, title, sub]) => (
                            <div key={num} style={styles.step}>
                                <div style={step >= parseInt(num) ? styles.stepNumActive : styles.stepNum}>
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
                        <div style={{ ...styles.progressFill, width: progressWidth }} />
                    </div>
                    <p style={styles.stepLabel}>
                        Step {step} of {totalSteps} —{' '}
                        {step === 1 ? 'Create Account' : step === 2 ? 'Verify Email' : 'ID Proof'}
                    </p>

                    <h2 style={styles.title}>
                        {step === 1 ? 'Create Account 🚀' :
                         step === 2 ? 'Verify Your Email 📧' :
                         'Upload ID Proof 🪪'}
                    </h2>
                    <p style={styles.subtitle}>
                        {step === 1 ? 'Fill in your details below' :
                         step === 2 ? `OTP sent to ${formData.email}` :
                         'Required for seller verification by admin'}
                    </p>

                    {error && <div style={styles.error}>⚠️ {error}</div>}
                    {success && <div style={styles.successBox}>✅ {success}</div>}

                    {/* STEP 1 - Register */}
                    {step === 1 && (
                        <form onSubmit={handleRegister}>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Full Name</label>
                                <input style={styles.input} type="text" name="name"
                                    placeholder="Your full name"
                                    value={formData.name} onChange={handleChange} required />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Email Address</label>
                                <input style={styles.input} type="email" name="email"
                                    placeholder="you@example.com"
                                    value={formData.email} onChange={handleChange} required />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Phone Number</label>
                                <input style={styles.input} type="text" name="phone"
                                    placeholder="10 digit mobile number"
                                    value={formData.phone} onChange={handleChange} required />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Password</label>
                                <div style={styles.passwordWrapper}>
                                    <input
                                        style={styles.passwordInput}
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        placeholder="Create a strong password"
                                        value={formData.password}
                                        onChange={handleChange} required />
                                    <button type="button" style={styles.eyeBtn}
                                        onClick={() => setShowPassword(!showPassword)}>
                                        {showPassword ? '🙈' : '👁️'}
                                    </button>
                                </div>
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>I want to</label>
                                <div style={styles.roleSelector}>
                                    {[['BUYER', '🛒', 'Buy Products'],
                                      ['SELLER', '🏪', 'Sell Products']].map(([val, icon, label]) => (
                                        <div key={val}
                                            style={formData.role === val ? styles.roleCardActive : styles.roleCard}
                                            onClick={() => setFormData({ ...formData, role: val })}>
                                            <span style={styles.roleIcon}>{icon}</span>
                                            <span style={styles.roleLabel}>{label}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <button style={loading ? styles.btnDisabled : styles.btn}
                                type="submit" disabled={loading}>
                                {loading ? '⏳ Creating Account...' : 'Create Account →'}
                            </button>
                        </form>
                    )}

                    {/* STEP 2 - OTP */}
                    {step === 2 && (
                        <form onSubmit={handleVerifyOtp}>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Enter OTP</label>
                                <input style={styles.otpInput} type="text"
                                    placeholder="• • • • • •"
                                    value={otp} onChange={(e) => setOtp(e.target.value)}
                                    maxLength={6} required />
                                <p style={styles.otpHint}>Check your inbox at {formData.email}</p>
                            </div>
                            <button style={loading ? styles.btnDisabled : styles.btn}
                                type="submit" disabled={loading}>
                                {loading ? '⏳ Verifying...' : 'Verify OTP ✓'}
                            </button>
                        </form>
                    )}

                    {/* STEP 3 - ID Proof (Sellers only) */}
                    {step === 3 && (
                        <form onSubmit={handleIdProofUpload}>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>ID Proof Type</label>
                                <select style={styles.input} value={idProofType}
                                    onChange={(e) => setIdProofType(e.target.value)}>
                                    <option value="AADHAAR">Aadhaar Card</option>
                                    <option value="PAN">PAN Card</option>
                                    <option value="PASSPORT">Passport</option>
                                    <option value="DRIVING_LICENSE">Driving License</option>
                                </select>
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Upload ID Proof Image</label>
                                <div style={styles.uploadBox}
                                    onClick={() => document.getElementById('idProofInput').click()}>
                                    {idProofFile ? (
                                        <div>
                                            <p style={styles.uploadIcon}>✅</p>
                                            <p style={styles.uploadText}>{idProofFile.name}</p>
                                            <p style={styles.uploadHint}>Click to change file</p>
                                        </div>
                                    ) : (
                                        <div>
                                            <p style={styles.uploadIcon}>📄</p>
                                            <p style={styles.uploadText}>Click to upload</p>
                                            <p style={styles.uploadHint}>JPG, PNG or PDF — max 5MB</p>
                                        </div>
                                    )}
                                </div>
                                <input id="idProofInput" type="file"
                                    accept="image/*,.pdf"
                                    style={{ display: 'none' }}
                                    onChange={(e) => setIdProofFile(e.target.files[0])} />
                            </div>
                            <div style={styles.infoBox}>
                                ℹ️ Your ID proof will be reviewed by admin before your seller account is activated.
                            </div>
                            <button style={loading ? styles.btnDisabled : styles.btn}
                                type="submit" disabled={loading}>
                                {loading ? '⏳ Uploading...' : '📤 Submit ID Proof'}
                            </button>
                        </form>
                    )}

                    <p style={styles.linkText}>
                        Already have an account?{' '}
                        <Link to="/login" style={styles.link}>Login here</Link>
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
    steps: { display: 'flex', flexDirection: 'column', gap: '20px' },
    step: { display: 'flex', alignItems: 'center', gap: '16px' },
    stepNum: {
        width: '36px', height: '36px', borderRadius: '50%',
        backgroundColor: 'rgba(255,255,255,0.15)', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        fontWeight: 'bold', fontSize: '15px', flexShrink: 0, color: 'white'
    },
    stepNumActive: {
        width: '36px', height: '36px', borderRadius: '50%',
        backgroundColor: C.orange, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        fontWeight: 'bold', fontSize: '15px', flexShrink: 0, color: 'white'
    },
    stepTitle: { fontWeight: 'bold', margin: 0, fontSize: '15px' },
    stepSub: { opacity: 0.7, margin: 0, fontSize: '13px' },
    right: {
        width: '520px', display: 'flex', alignItems: 'center',
        justifyContent: 'center', backgroundColor: '#F8FAFC', padding: '32px'
    },
    card: {
        backgroundColor: C.white, borderRadius: '20px',
        padding: '40px', width: '100%',
        boxShadow: '0 8px 40px rgba(0,0,0,0.08)'
    },
    progressBar: {
        height: '4px', backgroundColor: C.border,
        borderRadius: '2px', marginBottom: '8px', overflow: 'hidden'
    },
    progressFill: {
        height: '100%', backgroundColor: C.orange,
        borderRadius: '2px', transition: 'width 0.4s ease'
    },
    stepLabel: { fontSize: '12px', color: C.gray, marginBottom: '16px' },
    title: { fontSize: '24px', fontWeight: 'bold', color: C.dark, marginBottom: '6px' },
    subtitle: { fontSize: '14px', color: C.gray, marginBottom: '24px' },
    error: {
        backgroundColor: '#FEF2F2', color: '#DC2626',
        padding: '12px 16px', borderRadius: '10px',
        marginBottom: '20px', fontSize: '14px', border: '1px solid #FECACA'
    },
    successBox: {
        backgroundColor: '#F0FDF4', color: '#16A34A',
        padding: '12px 16px', borderRadius: '10px',
        marginBottom: '20px', fontSize: '14px', border: '1px solid #BBF7D0'
    },
    inputGroup: { marginBottom: '16px' },
    label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' },
    input: {
        width: '100%', padding: '12px 16px', borderRadius: '10px',
        border: `1.5px solid ${C.border}`, fontSize: '14px',
        boxSizing: 'border-box', outline: 'none'
    },
    otpInput: {
        width: '100%', padding: '16px', borderRadius: '10px',
        border: `2px solid ${C.orange}`, fontSize: '28px',
        textAlign: 'center', letterSpacing: '12px',
        fontWeight: 'bold', boxSizing: 'border-box', outline: 'none'
    },
    otpHint: { fontSize: '12px', color: C.gray, marginTop: '8px', textAlign: 'center' },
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
    roleSelector: { display: 'flex', gap: '12px' },
    roleCard: {
        flex: 1, padding: '14px', borderRadius: '10px',
        border: `2px solid ${C.border}`, cursor: 'pointer',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px'
    },
    roleCardActive: {
        flex: 1, padding: '14px', borderRadius: '10px',
        border: `2px solid ${C.orange}`, cursor: 'pointer',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
        backgroundColor: '#FFF7ED'
    },
    roleIcon: { fontSize: '24px' },
    roleLabel: { fontSize: '13px', fontWeight: '600', color: C.dark },
    uploadBox: {
        border: `2px dashed ${C.orange}`, borderRadius: '12px',
        padding: '24px', textAlign: 'center', cursor: 'pointer',
        backgroundColor: '#FFF7ED', transition: 'all 0.2s'
    },
    uploadIcon: { fontSize: '32px', margin: '0 0 8px 0' },
    uploadText: { fontSize: '14px', fontWeight: '600', color: C.dark, margin: '0 0 4px 0' },
    uploadHint: { fontSize: '12px', color: C.gray, margin: 0 },
    infoBox: {
        backgroundColor: '#EFF6FF', color: '#1D4ED8',
        padding: '12px 16px', borderRadius: '10px',
        marginBottom: '16px', fontSize: '13px', border: '1px solid #BFDBFE'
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

export default Register;