import axiosInstance from './axiosInstance'

export const submitFeedback = (enrollmentId, data) => axiosInstance.post(`/feedback/${enrollmentId}`, data)
export const getFeedback = (enrollmentId) => axiosInstance.get(`/feedback/${enrollmentId}`)