import axiosInstance from './axiosInstance'

export const generateReport = (enrollmentId) => axiosInstance.post(`/reports/${enrollmentId}/generate`)
export const getReport = (enrollmentId) => axiosInstance.get(`/reports/${enrollmentId}`)
export const getAllReports = () => axiosInstance.get('/reports')
export const getReportPdf = (enrollmentId) =>
  axiosInstance.get(`/reports/${enrollmentId}/pdf`, { responseType: 'blob' })