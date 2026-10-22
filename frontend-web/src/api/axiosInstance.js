import axios from 'axios'

const axiosInstance = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' }
})

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const hadToken = !!localStorage.getItem('token')
    if (error.response?.status === 401 && hadToken) {
      localStorage.removeItem('token')
      localStorage.removeItem('company')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default axiosInstance