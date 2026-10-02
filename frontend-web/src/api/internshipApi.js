import axiosInstance from './axiosInstance'

export const getInternships = () => axiosInstance.get('/internship')
export const getInternship = (id) => axiosInstance.get(`/internship/${id}`)
export const createInternship = (data) => axiosInstance.post('/internship/create', data)
export const updateInternshipStatus = (id, status) => axiosInstance.patch(`/internship/${id}/status`, { status })
export const getInternshipEnrollments = (id) => axiosInstance.get(`/internship/${id}/enrollments`)