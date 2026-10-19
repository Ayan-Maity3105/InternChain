import axiosInstance from './axiosInstance'

export const registerCompany = (data) => axiosInstance.post('/company/register', data)
export const loginUser = (credentials) => axiosInstance.post('/auth/login', credentials)
export const getCompanyProfile = () => axiosInstance.get('/company/me')
export const updateCompanyProfile = (data) => axiosInstance.patch('/company/me', data)