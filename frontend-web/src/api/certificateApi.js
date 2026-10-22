import axiosInstance from './axiosInstance'

export const issueCertificate = (enrollmentId) => axiosInstance.post(`/certificate/${enrollmentId}/issue`)
export const getCertificate = (enrollmentId) => axiosInstance.get(`/certificate/${enrollmentId}`)
export const getAllCertificates = () => axiosInstance.get('/certificate')
export const getCertificatePdf = (enrollmentId) =>
  axiosInstance.get(`/certificate/${enrollmentId}/pdf`, { responseType: 'blob' })
export const getAuditLogs = () => axiosInstance.get('/certificate/audit-logs')