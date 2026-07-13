import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser, uploadIdProof, verifyOtp, resendOtp } from '../services/api';

const C = {
    orange: '#F97316', dark: '#1E293B',
    gray: '#64748B', white: '#FFFFFF',
    border: '#E2E8F0', green: '#16A34A', red: '#DC2626',
    light: '#F8FAFC', orangeLight: '#FFF7ED'
};

const Register = () => {
    const navigate = useNavigate();
    // step 1=details, 2=otp, 3=id proof (sellers), 4=bank details (sellers)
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
    const [bankDetails, setBankDetails] = useState({
        accountHolderName: '', accountNumber: '', confirmAccountNumber: '',
        ifscCode: '', bankName: '', upiId: ''
    });
    const [bankLoading, setBankLoading] = useState(false);

    const totalSteps = formData.role === 'SELLER' ? 4 : 2;

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleBankChange = (e) => setBankDetails({ ...bankDetails, [e.target.name]: e.target.value });

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await registerUser(formData);
            setSuccess('Account created! OTP sent to your email.');
            setStep(2);
        } catch {
            setError('Registration failed. Email may already be registered.');
        }
        setLoading(false);
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            const response = await verifyOtp({ email: formData.email, otpCode: otp });
            if (response.data.includes('successfully')) {
                if (formData.role === 'SELLER') {
                    setSuccess('Email verified! Now upload your ID proof.');
                    setStep(3);
                } else {
                    setSuccess('Email verified! Redirecting to login...');
                    setTimeout(() => navigate('/login'), 2000);
                }
            } else {
                setError(response.data);
            }
        } catch {
            setError('Verification failed. Please try again.');
        }
        setLoading(false);
    };

    const handleResend = async () => {
        try {
            await resendOtp({ email: formData.email });
            setSuccess('New OTP sent!');
            setError('');
            setOtp('');
        } catch {
            setError('Failed to resend OTP.');
        }
    };

    const handleIdProofUpload = async (e) => {
        e.preventDefault();
        if (!idProofFile) { setError('Please select a file.'); return; }
        setLoading(true);
        setError('');
        try {
            const data = new FormData();
            data.append('file', idProofFile);
            data.append('email', formData.email);
            data.append('idProofType', idProofType);
            await uploadIdProof(data);
            setSuccess('ID proof uploaded! Now add your bank details.');
            setStep(4);
        } catch {
            setError('Upload failed. Please try again.');
        }
        setLoading(false);
    };

    const handleBankDetails = async (e) => {
        e.preventDefault();
        if (bankDetails.accountNumber !== bankDetails.confirmAccountNumber) {
            setError('Account numbers do not match.');
            return;
        }
        if (bankDetails.ifscCode.length !== 11) {
            setError('IFSC code must be 11 characters.');
            return;
        }
        setBankLoading(true);
        setError('');
        try {
            // Save bank details to backend
            const payload = {
                email: formData.email,
                accountHolderName: bankDetails.accountHolderName,
                accountNumber: bankDetails.accountNumber,
                ifscCode: bankDetails.ifscCode.toUpperCase(),
                bankName: bankDetails.bankName,
                upiId: bankDetails.upiId
            };
            // API call — add this endpoint to your backend
            await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8080/api'}/auth/save-bank-details`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            setSuccess('Bank details saved! Your account is pending admin approval.');
            setTimeout(() => navigate('/login'), 3000);
        } catch {
            setError('Failed to save bank details. Please try again.');
        }
        setBankLoading(false);
    };

    const skipBankDetails = () => {
        setSuccess('Registration complete! You can add bank details later from your dashboard. Pending admin approval.');
        setTimeout(() => navigate('/login'), 3000);
    };

    const progressWidth = `${(step / totalSteps) * 100}%`;

    const stepLabels = formData.role === 'SELLER'
        ? ['Create Account', 'Verify Email', 'ID Proof', 'Bank Details']
        : ['Create Account', 'Verify Email'];

    return (
        <div style={styles.page}>
            {/* LEFT PANEL */}
            <div style={styles.left}>
                <div style={styles.leftContent}>
                    <h1 style={styles.brand}>🛒 ShopHub</h1>
                    <h2 style={styles.tagline}>Join thousands of buyers & sellers</h2>
                    <p style={styles.taglineSub}>Create your free account in minutes</p>
                    <div style={styles.stepsPanel}>
                        {stepLabels.map((label, idx) => (
                            <div key={idx} style={styles.stepItem}>
                                <div style={
                                    step > idx + 1 ? styles.stepDone
                                    : step === idx + 1 ? styles.stepNumActive
                                    : styles.stepNum
                                }>
                                    {step > idx + 1 ? '✓' : idx + 1}
                                </div>
                                <div>
                                    <p style={{
                                        ...styles.stepTitle,
                                        color: step === idx + 1 ? 'white' : 'rgba(255,255,255,0.5)'
                                    }}>{label}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Trust badges */}
                    <div style={styles.trustRow}>
                        {['🔒 Secure', '✅ Verified', '🚀 Fast'].map(t => (
                            <span key={t} style={styles.trustBadge}>{t}</span>
                        ))}
                    </div>
                </div>
            </div>

            {/* RIGHT PANEL */}
            <div style={styles.right}>
                <div style={styles.card}>
                    {/* Progress */}
                    <div style={styles.progressBar}>
                        <div style={{ ...styles.progressFill, width: progressWidth }} />
                    </div>
                    <p style={styles.stepLabel}>Step {step} of {totalSteps} — {stepLabels[step - 1]}</p>

                    <h2 style={styles.title}>
                        {step === 1 ? 'Create Account 🚀'
                            : step === 2 ? 'Verify Your Email 📧'
                            : step === 3 ? 'Upload ID Proof 🪪'
                            : 'Bank Details 🏦'}
                    </h2>
                    <p style={styles.subtitle}>
                        {step === 1 ? 'Fill in your details below'
                            : step === 2 ? `OTP sent to ${formData.email}`
                            : step === 3 ? 'Required for seller verification'
                            : 'For receiving payments from sales'}
                    </p>

                    {error && <div style={styles.errorBox}>⚠️ {error}</div>}
                    {success && <div style={styles.successBox}>✅ {success}</div>}

                    {/* STEP 1 — Details */}
                    {step === 1 && (
                        <form onSubmit={handleRegister}>
                            <div style={styles.formRow}>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>Full Name</label>
                                    <input style={styles.input} type="text" name="name"
                                        placeholder="Your full name"
                                        value={formData.name} onChange={handleChange} required />
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>Phone Number</label>
                                    <input style={styles.input} type="text" name="phone"
                                        placeholder="10-digit number"
                                        value={formData.phone} onChange={handleChange} required />
                                </div>
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Email Address</label>
                                <input style={styles.input} type="email" name="email"
                                    placeholder="you@example.com"
                                    value={formData.email} onChange={handleChange} required />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Password</label>
                                <div style={styles.passwordWrapper}>
                                    <input style={styles.passwordInput}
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
                                    {[['BUYER', '🛒', 'Buy Products', 'Browse & purchase from sellers'],
                                      ['SELLER', '🏪', 'Sell Products', 'List & manage your products']].map(([val, icon, label, desc]) => (
                                        <div key={val}
                                            style={formData.role === val ? styles.roleCardActive : styles.roleCard}
                                            onClick={() => setFormData({ ...formData, role: val })}>
                                            <span style={styles.roleIcon}>{icon}</span>
                                            <span style={styles.roleLabel}>{label}</span>
                                            <span style={styles.roleDesc}>{desc}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            {formData.role === 'SELLER' && (
                                <div style={styles.sellerNote}>
                                    🏪 Seller accounts require ID verification and admin approval
                                </div>
                            )}
                            <button style={loading ? styles.btnDisabled : styles.btn}
                                type="submit" disabled={loading}>
                                {loading ? '⏳ Creating Account...' : 'Create Account →'}
                            </button>
                        </form>
                    )}

                    {/* STEP 2 — OTP */}
                    {step === 2 && (
                        <form onSubmit={handleVerifyOtp}>
                            <div style={styles.otpHint}>
                                <span style={styles.otpHintIcon}>📧</span>
                                <p style={styles.otpHintText}>Check your inbox at <strong>{formData.email}</strong></p>
                            </div>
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
                                <span style={styles.resendLink} onClick={handleResend}>Resend OTP</span>
                            </p>
                        </form>
                    )}

                    {/* STEP 3 — ID Proof */}
                    {step === 3 && (
                        <form onSubmit={handleIdProofUpload}>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>ID Proof Type</label>
                                <select style={styles.input} value={idProofType}
                                    onChange={e => setIdProofType(e.target.value)}>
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
                                            <p style={styles.uploadHint}>Click to change</p>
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
                                    accept="image/*,.pdf" style={{ display: 'none' }}
                                    onChange={e => setIdProofFile(e.target.files[0])} />
                            </div>
                            <div style={styles.infoBox}>
                                ℹ️ Your ID will be reviewed by admin before your account is activated.
                            </div>
                            <button style={loading ? styles.btnDisabled : styles.btn}
                                type="submit" disabled={loading}>
                                {loading ? '⏳ Uploading...' : '📤 Upload & Continue →'}
                            </button>
                        </form>
                    )}

                    {/* STEP 4 — Bank Details (sellers only) */}
                    {step === 4 && (
                        <form onSubmit={handleBankDetails}>
                            <div style={styles.formRow}>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>Account Holder Name</label>
                                    <input style={styles.input} type="text"
                                        name="accountHolderName"
                                        placeholder="As per bank records"
                                        value={bankDetails.accountHolderName}
                                        onChange={handleBankChange} required />
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>Bank Name</label>
                                    <input style={styles.input} type="text"
                                        name="bankName"
                                        placeholder="e.g. SBI, HDFC"
                                        value={bankDetails.bankName}
                                        onChange={handleBankChange} required />
                                </div>
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Account Number</label>
                                <input style={styles.input} type="password"
                                    name="accountNumber"
                                    placeholder="Enter account number"
                                    value={bankDetails.accountNumber}
                                    onChange={handleBankChange} required />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Confirm Account Number</label>
                                <input style={styles.input} type="text"
                                    name="confirmAccountNumber"
                                    placeholder="Re-enter account number"
                                    value={bankDetails.confirmAccountNumber}
                                    onChange={handleBankChange} required />
                            </div>
                            <div style={styles.formRow}>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>IFSC Code</label>
                                    <input style={styles.input} type="text"
                                        name="ifscCode"
                                        placeholder="e.g. SBIN0001234"
                                        value={bankDetails.ifscCode}
                                        onChange={handleBankChange}
                                        maxLength={11} required />
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>UPI ID <span style={styles.optional}>(Optional)</span></label>
                                    <input style={styles.input} type="text"
                                        name="upiId"
                                        placeholder="yourname@upi"
                                        value={bankDetails.upiId}
                                        onChange={handleBankChange} />
                                </div>
                            </div>
                            <div style={styles.secureNote}>
                                🔒 Your bank details are encrypted and only used for payouts
                            </div>
                            <button style={bankLoading ? styles.btnDisabled : styles.btn}
                                type="submit" disabled={bankLoading}>
                                {bankLoading ? '⏳ Saving...' : '🏦 Save Bank Details →'}
                            </button>
                            <button type="button" style={styles.skipBtn} onClick={skipBankDetails}>
                                Skip for now (add later from dashboard)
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

const styles = {
    page: {
        display: 'flex', minHeight: '100vh',
        fontFamily: 'Segoe UI, sans-serif',
        flexWrap: 'wrap'
    },
    left: {
        flex: '1 1 340px', backgroundColor: C.dark,
        display: 'flex', alignItems: 'center',
        justifyContent: 'center', padding: '48px 40px'
    },
    leftContent: { color: 'white', maxWidth: '380px', width: '100%' },
    brand: { fontSize: '30px', fontWeight: 'bold', color: C.orange, marginBottom: '12px' },
    tagline: { fontSize: '22px', fontWeight: 'bold', marginBottom: '10px', lineHeight: 1.3 },
    taglineSub: { fontSize: '14px', opacity: 0.6, marginBottom: '32px' },
    stepsPanel: { display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' },
    stepItem: { display: 'flex', alignItems: 'center', gap: '14px' },
    stepNum: {
        width: '34px', height: '34px', borderRadius: '50%',
        backgroundColor: 'rgba(255,255,255,0.12)', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        fontWeight: 'bold', fontSize: '14px', flexShrink: 0, color: 'rgba(255,255,255,0.5)'
    },
    stepNumActive: {
        width: '34px', height: '34px', borderRadius: '50%',
        backgroundColor: C.orange, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        fontWeight: 'bold', fontSize: '14px', flexShrink: 0, color: 'white',
        boxShadow: '0 0 0 4px rgba(249,115,22,0.25)'
    },
    stepDone: {
        width: '34px', height: '34px', borderRadius: '50%',
        backgroundColor: C.green, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        fontWeight: 'bold', fontSize: '14px', flexShrink: 0, color: 'white'
    },
    stepTitle: { fontWeight: '600', margin: 0, fontSize: '14px', transition: 'color 0.3s' },
    trustRow: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
    trustBadge: {
        fontSize: '12px', padding: '5px 12px',
        backgroundColor: 'rgba(255,255,255,0.08)',
        borderRadius: '20px', color: 'rgba(255,255,255,0.7)',
        border: '1px solid rgba(255,255,255,0.12)'
    },
    right: {
        flex: '1 1 400px', display: 'flex', alignItems: 'center',
        justifyContent: 'center', backgroundColor: C.light, padding: '32px 20px'
    },
    card: {
        backgroundColor: C.white, borderRadius: '20px',
        padding: '36px 32px', width: '100%', maxWidth: '500px',
        boxShadow: '0 8px 40px rgba(0,0,0,0.08)'
    },
    progressBar: {
        height: '5px', backgroundColor: C.border,
        borderRadius: '3px', marginBottom: '10px', overflow: 'hidden'
    },
    progressFill: {
        height: '100%', backgroundColor: C.orange,
        borderRadius: '3px', transition: 'width 0.4s ease'
    },
    stepLabel: { fontSize: '12px', color: C.gray, marginBottom: '18px', fontWeight: '500' },
    title: { fontSize: '22px', fontWeight: 'bold', color: C.dark, marginBottom: '4px' },
    subtitle: { fontSize: '13px', color: C.gray, marginBottom: '22px' },
    errorBox: {
        backgroundColor: '#FEF2F2', color: C.red, padding: '11px 14px',
        borderRadius: '10px', marginBottom: '18px', fontSize: '13px',
        border: '1px solid #FECACA'
    },
    successBox: {
        backgroundColor: '#F0FDF4', color: C.green, padding: '11px 14px',
        borderRadius: '10px', marginBottom: '18px', fontSize: '13px',
        border: '1px solid #BBF7D0'
    },
    formRow: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
    inputGroup: { flex: '1 1 180px', marginBottom: '14px' },
    label: { display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '5px' },
    optional: { fontWeight: '400', color: C.gray, fontSize: '12px' },
    input: {
        width: '100%', padding: '11px 14px', borderRadius: '10px',
        border: `1.5px solid ${C.border}`, fontSize: '14px',
        boxSizing: 'border-box', outline: 'none',
        transition: 'border-color 0.2s',
        fontFamily: 'Segoe UI, sans-serif'
    },
    otpHint: {
        display: 'flex', alignItems: 'center', gap: '12px',
        backgroundColor: '#EFF6FF', padding: '14px 16px',
        borderRadius: '12px', marginBottom: '20px',
        border: '1px solid #BFDBFE'
    },
    otpHintIcon: { fontSize: '24px' },
    otpHintText: { fontSize: '13px', color: '#1D4ED8', margin: 0 },
    otpInput: {
        width: '100%', padding: '16px', borderRadius: '10px',
        border: `2px solid ${C.orange}`, fontSize: '28px',
        textAlign: 'center', letterSpacing: '12px',
        fontWeight: 'bold', boxSizing: 'border-box', outline: 'none'
    },
    passwordWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
    passwordInput: {
        width: '100%', padding: '11px 46px 11px 14px', borderRadius: '10px',
        border: `1.5px solid ${C.border}`, fontSize: '14px',
        boxSizing: 'border-box', outline: 'none'
    },
    eyeBtn: {
        position: 'absolute', right: '12px', background: 'none',
        border: 'none', cursor: 'pointer', fontSize: '18px', padding: '0'
    },
    roleSelector: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
    roleCard: {
        flex: '1 1 120px', padding: '14px 12px', borderRadius: '12px',
        border: `2px solid ${C.border}`, cursor: 'pointer',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: '4px', transition: 'all 0.2s'
    },
    roleCardActive: {
        flex: '1 1 120px', padding: '14px 12px', borderRadius: '12px',
        border: `2px solid ${C.orange}`, cursor: 'pointer',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: '4px', backgroundColor: C.orangeLight, transition: 'all 0.2s'
    },
    roleIcon: { fontSize: '26px' },
    roleLabel: { fontSize: '13px', fontWeight: '700', color: C.dark },
    roleDesc: { fontSize: '11px', color: C.gray, textAlign: 'center' },
    sellerNote: {
        backgroundColor: '#FEF3C7', color: '#92400E', padding: '10px 14px',
        borderRadius: '10px', fontSize: '12px', marginBottom: '14px',
        border: '1px solid #FDE68A'
    },
    uploadBox: {
        border: `2px dashed ${C.orange}`, borderRadius: '12px',
        padding: '24px', textAlign: 'center', cursor: 'pointer',
        backgroundColor: C.orangeLight, transition: 'background 0.2s'
    },
    uploadIcon: { fontSize: '32px', margin: '0 0 8px 0' },
    uploadText: { fontSize: '14px', fontWeight: '600', color: C.dark, margin: '0 0 4px 0' },
    uploadHint: { fontSize: '12px', color: C.gray, margin: 0 },
    infoBox: {
        backgroundColor: '#EFF6FF', color: '#1D4ED8', padding: '11px 14px',
        borderRadius: '10px', marginBottom: '14px', fontSize: '13px',
        border: '1px solid #BFDBFE'
    },
    secureNote: {
        backgroundColor: '#F0FDF4', color: '#166534', padding: '10px 14px',
        borderRadius: '10px', marginBottom: '14px', fontSize: '12px',
        border: '1px solid #BBF7D0'
    },
    btn: {
        width: '100%', padding: '13px', backgroundColor: C.orange,
        color: 'white', border: 'none', borderRadius: '10px',
        fontSize: '15px', fontWeight: 'bold', cursor: 'pointer', marginTop: '6px'
    },
    btnDisabled: {
        width: '100%', padding: '13px', backgroundColor: '#94A3B8',
        color: 'white', border: 'none', borderRadius: '10px',
        fontSize: '15px', cursor: 'not-allowed', marginTop: '6px'
    },
    skipBtn: {
        width: '100%', padding: '11px', backgroundColor: 'transparent',
        color: C.gray, border: `1.5px solid ${C.border}`, borderRadius: '10px',
        fontSize: '13px', cursor: 'pointer', marginTop: '10px'
    },
    resendText: { textAlign: 'center', marginTop: '16px', fontSize: '13px', color: C.gray },
    resendLink: { color: C.orange, cursor: 'pointer', fontWeight: '600' },
    linkText: { textAlign: 'center', marginTop: '18px', fontSize: '13px', color: C.gray },
    link: { color: C.orange, fontWeight: 'bold', textDecoration: 'none' }
};

export default Register;