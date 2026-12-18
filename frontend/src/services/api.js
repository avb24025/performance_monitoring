import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token from localStorage automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cpl_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('cpl_token')
      localStorage.removeItem('cpl_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const login = (email, password) =>
  api.post('/api/auth/login', { email, password })

// Employees
export const getEmployees = () => api.get('/api/employees')
export const getMyReviews = () => api.get('/api/employees/me/reviews')

// Reviews
export const createReview = (data) => api.post('/api/reviews', data)
export const getReviews = (employeeId) =>
  api.get('/api/reviews', { params: employeeId ? { employee_id: employeeId } : {} })
export const improveComment = (data) => api.post('/api/reviews/improve-comment', data)

// Dashboard
export const getManagerDashboard = () => api.get('/api/dashboard/manager')
export const getEmployeeDashboard = () => api.get('/api/dashboard/employee')

export default api
