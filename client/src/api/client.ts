// client/src/api/client.ts
import axios from 'axios'

export const api = axios.create({
    baseURL: 'http://localhost:3001/api',
})

// 每次請求前，自動從 localStorage 拿出 token 塞進 Header
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// token 過期或被停用時，自動清除登入狀態並回到登入頁
api.interceptors.response.use(
    (res) => res,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token')
            localStorage.removeItem('user')
            if (window.location.pathname !== '/login') {
                window.location.href = '/login'
            }
        }
        return Promise.reject(error)
    }
)