import axiosInstance from './axiosInstance'

export const getInterns = () => axiosInstance.get('/intern')
export const getIntern = (id) => axiosInstance.get(`/intern/${id}`)
export const createIntern = (data) => axiosInstance.post('/intern/create', data) // { name, email }
export const getInternEnrollments = (internId) => axiosInstance.get(`/intern/${internId}/enrollments`)