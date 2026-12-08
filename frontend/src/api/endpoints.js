import api from './axios';

export const authAPI = {
  login: (credentials) => api.post('/auth/login/', credentials),
  register: (data) => api.post('/auth/register/', data),
  getMe: () => api.get('/auth/me/'),
  updateProfile: (data) => api.patch('/auth/me/', data),
};

export const studentsAPI = {
  getAll: (params) => api.get('/students/', { params }),
  getById: (id) => api.get(`/students/${id}/`),
  create: (data) => api.post('/students/', data),
  update: (id, data) => api.patch(`/students/${id}/`, data),
  delete: (id) => api.delete(`/students/${id}/`),
};

export const facultyAPI = {
  getAll: (params) => api.get('/faculty/', { params }),
  getById: (id) => api.get(`/faculty/${id}/`),
  create: (data) => api.post('/faculty/', data),
  update: (id, data) => api.patch(`/faculty/${id}/`, data),
  delete: (id) => api.delete(`/faculty/${id}/`),
};

export const attendanceAPI = {
  getAll: (params) => api.get('/attendance/', { params }),
  create: (data) => api.post('/attendance/', data),
  update: (id, data) => api.patch(`/attendance/${id}/`, data),
  delete: (id) => api.delete(`/attendance/${id}/`),
  getAnalytics: (params) => api.get('/attendance/analytics/', { params }),
  markAllPresent: (data) => api.post('/attendance/mark_all_present/', data),
};

export const resultsAPI = {
  getAll: (params) => api.get('/results/', { params }),
  create: (data) => api.post('/results/', data),
  update: (id, data) => api.patch(`/results/${id}/`, data),
  delete: (id) => api.delete(`/results/${id}/`),
  getCGPA: (params) => api.get('/results/cgpa/', { params }),
};

export const feesAPI = {
  getAll: (params) => api.get('/fees/', { params }),
  create: (data) => api.post('/fees/', data),
  update: (id, data) => api.patch(`/fees/${id}/`, data),
  delete: (id) => api.delete(`/fees/${id}/`),
  generateMonthlyFees: () => api.post('/fees/generate_monthly_fees/'),
};

export const libraryAPI = {
  getBooks: (params) => api.get('/library/books/', { params }),
  createBook: (data) => api.post('/library/books/', data),
  updateBook: (id, data) => api.patch(`/library/books/${id}/`, data),
  deleteBook: (id) => api.delete(`/library/books/${id}/`),
  getBorrows: (params) => api.get('/library/borrows/', { params }),
  createBorrow: (data) => api.post('/library/borrows/', data),
  returnBook: (borrowId) => api.post(`/library/borrows/${borrowId}/return_book/`),
};

export const noticesAPI = {
  getAll: (params) => api.get('/notices/', { params }),
  create: (data) => api.post('/notices/', data),
  update: (id, data) => api.patch(`/notices/${id}/`, data),
  delete: (id) => api.delete(`/notices/${id}/`),
};

export const assignmentsAPI = {
  getAll: (params) => api.get('/assignments/', { params }),
  create: (data) => api.post('/assignments/', data),
  update: (id, data) => api.patch(`/assignments/${id}/`, data),
  delete: (id) => api.delete(`/assignments/${id}/`),
};

export const galleryAPI = {
  getAll: (params) => api.get('/gallery/', { params }),
  create: (data) => api.post('/gallery/', data),
  update: (id, data) => api.patch(`/gallery/${id}/`, data),
  delete: (id) => api.delete(`/gallery/${id}/`),
};

export const eventsAPI = {
  getAll: (params) => api.get('/events/', { params }),
  create: (data) => api.post('/events/', data),
  update: (id, data) => api.patch(`/events/${id}/`, data),
  delete: (id) => api.delete(`/events/${id}/`),
};

export const settingsAPI = {
  get: () => api.get('/settings/'),
  update: (data) => api.patch('/settings/', data),
};

export const walletAPI = {
  // Wallet
  getWallet: (params) => api.get('/wallet/wallets/', { params }),
  getWalletById: (id) => api.get(`/wallet/wallets/${id}/`),
  getStatistics: (params) => api.get('/wallet/wallets/statistics/', { params }),
  getHistory: (params) => api.get('/wallet/wallets/history/', { params }),
  createWallet: (data) => api.post('/wallet/wallets/create_wallet/', data),
  credit: (id, data) => api.post(`/wallet/wallets/${id}/credit/`, data),
  debit: (id, data) => api.post(`/wallet/wallets/${id}/debit/`, data),
  freeze: (id) => api.post(`/wallet/wallets/${id}/freeze/`),
  unfreeze: (id) => api.post(`/wallet/wallets/${id}/unfreeze/`),

  // Payments
  getPayments: (params) => api.get('/wallet/payments/', { params }),

  // Withdrawals
  getWithdrawals: (params) => api.get('/wallet/withdrawals/', { params }),
  createWithdrawal: (data) => api.post('/wallet/withdrawals/', data),
  approveWithdrawal: (id) => api.post(`/wallet/withdrawals/${id}/approve/`),
  rejectWithdrawal: (id, data) => api.post(`/wallet/withdrawals/${id}/reject/`, data),

  // Scholarships
  getScholarships: (params) => api.get('/wallet/scholarships/', { params }),
  createScholarship: (data) => api.post('/wallet/scholarships/', data),
  approveScholarship: (id) => api.post(`/wallet/scholarships/${id}/approve/`),
  rejectScholarship: (id) => api.post(`/wallet/scholarships/${id}/reject/`),

  // Notifications
  getNotifications: (params) => api.get('/wallet/notifications/', { params }),
  markNotificationRead: (id) => api.patch(`/wallet/notifications/${id}/`, { is_read: true }),
  markAllNotificationsRead: () => api.post('/wallet/notifications/mark_all_read/'),
};
