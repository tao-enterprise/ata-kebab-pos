/**
 * api/client.js — All API calls for ATA Kebab POS
 * Mirrors the original api{} object from main.js.
 * Axios interceptor injects Authorization header automatically.
 */
import axios from 'axios'

export const KHR_RATE = 4100
export const usdToKhr = (usd) => Math.round(parseFloat(usd) * KHR_RATE)
export const khrToUsd = (khr) => (parseFloat(khr) / KHR_RATE).toFixed(2)

const BASE_URL = import.meta.env.VITE_API_URL || ''

const http = axios.create({ baseURL: BASE_URL })

// Inject JWT token on every request
http.interceptors.request.use((config) => {
  const token = localStorage.getItem('ata_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Throw error message from server
http.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const msg = err.response?.data?.description || err.response?.data?.error || err.message
    return Promise.reject(new Error(msg))
  }
)

// ── Auth ──────────────────────────────────────────────────────────────────────
export const api = {
  login: (username, password) =>
    http.post('/api/login', { username, password }),

  getBranches: () => http.get('/api/branches'),
  getKhrRate:  () => http.get('/api/khr_rate'),

  // ── Products ────────────────────────────────────────────────────────────────
  fetchProducts:   ()           => http.get('/api/products'),
  addProduct:      (data)       => http.post('/api/products', data),
  updateProduct:   (id, data)   => http.put(`/api/products/${id}`, data),
  deleteProduct:   (id)         => http.delete(`/api/products/${id}`),
  uploadProductImage: (id, formData) =>
    http.post(`/api/products/${id}/upload_image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  adjustStock: (productId, newStock) =>
    http.post('/api/stock/adjust', { productId, newStock }),

  // ── Checkout ────────────────────────────────────────────────────────────────
  checkout: (data) => http.post('/api/checkout', data),

  // ── Tabs ────────────────────────────────────────────────────────────────────
  fetchTabs:  ()           => http.get('/api/tabs'),
  saveTab:    (data)       => http.post('/api/tabs', data),
  updateTab:  (id, data)   => http.put(`/api/tabs/${id}`, data),
  deleteTab:  (id)         => http.delete(`/api/tabs/${id}`),

  // ── Users ───────────────────────────────────────────────────────────────────
  fetchUsers:       ()           => http.get('/api/users'),
  addUser:          (data)       => http.post('/api/users', data),
  deleteUser:       (username)   => http.delete(`/api/users/${username}`),
  fetchUserProfile: (username)   => http.get(`/api/users/${username}/profile`),

  // ── Reports ─────────────────────────────────────────────────────────────────
  fetchReport:         (date)         => http.get(`/api/sales_report/${date}`),
  fetchMonthlySummary: (month)        => http.get(`/api/monthly_summary/${month}`),
  fetchBranchReport:   (date)         => http.get(`/api/sales_report/by_branch/${date}`),
  fetchDailyPnl:       (date, branch) => http.get(`/api/daily_pnl/${date}/${branch}`),

  // ── Purchases ───────────────────────────────────────────────────────────────
  fetchCatalogue:       ()              => http.get('/api/purchases/catalogue'),
  addCatalogueItem:     (data)          => http.post('/api/purchases/catalogue', data),
  updateCatalogueItem:  (id, data)      => http.put(`/api/purchases/catalogue/${id}`, data),
  deleteCatalogueItem:  (id)            => http.delete(`/api/purchases/catalogue/${id}`),
  fetchDayPurchases:    (date, branch)  => http.get(`/api/purchases/${date}/${branch}`),
  addPurchaseEntry:     (date, branch, data) => http.post(`/api/purchases/${date}/${branch}/entry`, data),
  updatePurchaseEntry:  (date, branch, eid, data) => http.put(`/api/purchases/${date}/${branch}/entry/${eid}`, data),
  deletePurchaseEntry:  (date, branch, eid) => http.delete(`/api/purchases/${date}/${branch}/entry/${eid}`),
  closePurchaseDay:     (date, branch)  => http.post(`/api/purchases/${date}/${branch}/close`),
  reopenPurchaseDay:    (date, branch)  => http.post(`/api/purchases/${date}/${branch}/reopen`),
  fetchMonthlyPurchases:(month, branch) => http.get(`/api/purchases/monthly/${month}/${branch}`),
  exportPurchasesCSV:   (date, branch)  => `${BASE_URL}/api/purchases/export/${date}/${branch}`,

  // ── Theme ───────────────────────────────────────────────────────────────────
  fetchTheme: ()     => http.get('/api/theme'),
  setTheme:   (data) => http.post('/api/theme', data),

  // ── Notifications ────────────────────────────────────────────────────────────
  fetchNotifications:   ()    => http.get('/api/notifications'),
  dismissNotification:  (id)  => http.delete(`/api/notifications/dismiss/${id}`),

  // ── Printing (GAP-04) ────────────────────────────────────────────────────────
  listPrinters:    ()     => http.get('/api/printers'),
  setPrinterConfig:(data) => http.post('/api/printer/config', data),
  printReceipt:    (data) => http.post('/api/print_receipt', data),

  // ── AI Assistant ─────────────────────────────────────────────────────────────
  aiDailySummary: (branchId) =>
    http.get('/api/ai/daily_summary', { params: { branch_id: branchId } }),
  // ai.query uses EventSource (SSE), not axios — see AIAssistant.jsx
}

export default api
