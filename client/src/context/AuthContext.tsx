// client/src/context/AuthContext.tsx
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { api } from '../api/client'

type User = { id: string; nickname: string; role: string; status?: string }
type AuthContextType = {
    user: User | null
    loading: boolean
    login: (nickname: string, password: string) => Promise<void>
    logout: () => void
    refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null)
    // 初次載入時先向後端確認 localStorage 的 token 是否仍有效
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const token = localStorage.getItem('token')
        if (!token) {
            localStorage.removeItem('user')
            setLoading(false)
            return
        }

        api.get('/me')
            .then(res => {
                localStorage.setItem('user', JSON.stringify(res.data))
                setUser(res.data)
            })
            .catch(() => {
                // token 過期 / 帳號被停用 / 已被拒絕 → 視為未登入
                localStorage.removeItem('token')
                localStorage.removeItem('user')
                setUser(null)
            })
            .finally(() => setLoading(false))
    }, [])

    const login = async (nickname: string, password: string) => {
        const res = await api.post('/auth/login', { nickname, password })
        localStorage.setItem('token', res.data.token)
        localStorage.setItem('user', JSON.stringify(res.data.user))
        setUser(res.data.user)
    }

    const logout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setUser(null)
    }

    // 修改帳號資料後，重新向後端取得最新的暱稱等資訊
    const refreshUser = async () => {
        const res = await api.get('/me')
        localStorage.setItem('user', JSON.stringify(res.data))
        setUser(res.data)
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) throw new Error('useAuth must be used within AuthProvider')
    return context
}
