import axiosInstance from './axiosInstance'

export const createEnrollment = (data) => axiosInstance.post('/enrollment', data) // { internId, internshipId }
export const updateEnrollmentStatus = (id, status) => axiosInstance.patch(`/enrollment/${id}/status`, { status })
export const getEnrollment = (id) => axiosInstance.get(`/enrollment/${id}`)
export const getCompletedEnrollments = () => axiosInstance.get('/enrollment/completed')