import axiosInstance from './axiosInstance'

export const getTasks = () => axiosInstance.get('/task')
export const createTask = (data) => axiosInstance.post('/task', data) // { enrollmentId, title, description, dueDate }
export const updateTaskStatus = (id, status) => axiosInstance.patch(`/task/${id}/status`, { status })
export const reviewTask = (id, data) => axiosInstance.patch(`/task/${id}/review`, data) // { rating, reviewNote }
export const getTaskSummary = (enrollmentId) => axiosInstance.get(`/task/summary?enrollmentId=${enrollmentId}`)