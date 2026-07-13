import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
    baseURL: BASE_URL,
    headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Auth
export const registerUser = (data) => api.post('/auth/register', data);
export const verifyOtp = (data) => api.post('/auth/verify-otp', data);
export const resendOtp = (data) => api.post('/auth/resend-otp', data);
export const loginUser = (data) => api.post('/auth/login', data);
export const googleLogin = (data) => api.post('/auth/google-login', data);
export const uploadIdProof = (formData) => axios.post(
    `${BASE_URL}/auth/upload-id-proof`, formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
);

// Products
export const getAllProducts = () => api.get('/products/all');
export const getProductById = (id) => api.get(`/products/${id}`);
export const searchProducts = (keyword) => api.get(`/products/search?keyword=${keyword}`);
export const getProductsByCategory = (id) => api.get(`/products/category/${id}`);
export const getProductsBySeller = (id) => api.get(`/products/seller/${id}`);
export const addProduct = (data) => api.post('/products/add', data);
export const updateProduct = (id, data) => api.put(`/products/update/${id}`, data);
export const deleteProduct = (id) => api.delete(`/products/delete/${id}`);

// Cart
export const getCart = (buyerId) => api.get(`/cart/${buyerId}`);
export const addToCart = (data) => api.post('/cart/add', data);
export const updateCartItem = (id, data) => api.put(`/cart/update/${id}`, data);
export const removeFromCart = (id) => api.delete(`/cart/remove/${id}`);
export const clearCart = (buyerId) => api.delete(`/cart/clear/${buyerId}`);

// Orders
export const placeOrder = (data) => api.post('/orders/place', data);
export const getOrdersByBuyer = (id) => api.get(`/orders/buyer/${id}`);
export const getOrderById = (id) => api.get(`/orders/${id}`);
export const getOrdersBySeller = (id) => api.get(`/orders/seller/${id}`);
export const updateOrderStatus = (id, data) => api.put(`/orders/update-status/${id}`, data);
export const cancelOrder = (id) => api.delete(`/orders/cancel/${id}`);

// Admin
export const getPendingSellers = () => api.get('/admin/pending-sellers');
export const approveSeller = (id) => api.put(`/admin/approve-seller/${id}`);
export const rejectSeller = (id) => api.put(`/admin/reject-seller/${id}`);
export const getAllUsers = () => api.get('/admin/users');
export const getAllOrders = () => api.get('/admin/orders');
export const getPlatformStats = () => api.get('/admin/stats');
export const getPendingProducts = () => api.get('/admin/pending-products');
export const approveProduct = (id) => api.put(`/admin/approve-product/${id}`);
export const rejectProduct_product = (id) => api.put(`/admin/reject-product/${id}`);
export const submitScamReport = (data) => api.post('/admin/report', data);
export const getAllReports = () => api.get('/admin/reports');
export const removeSeller = (id) => api.put(`/admin/remove-seller/${id}`);
export const banSeller = (id) => api.put(`/admin/ban-seller/${id}`);
export const unbanSeller = (id) => api.put(`/admin/unban-seller/${id}`);
export const resolveReport = (id) => api.put(`/admin/resolve-report/${id}`);

// Cashfree
export const createCashfreeOrder = (data) => api.post('/cashfree/create-order', data);
export const verifyCashfreeOrder = (orderId) => api.get(`/cashfree/verify?orderId=${orderId}`);
export const checkOtp = (data) => api.post('/auth/check-otp', data);

export default api;