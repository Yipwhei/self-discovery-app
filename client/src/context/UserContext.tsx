// src/context/UserContext.tsx
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { api } from '../api/client'
import { useAuth } from './AuthContext' // 🌟 1. 引入 useAuth

type UserContextType = {
    stars: number
    unlockedItems: string[]
    equippedAvatar: string | null
    equippedBadge: string | null
    addStars: (amount: number) => void
    buyItem: (itemId: string, price: number) => Promise<void>
    equipItem: (type: 'avatar' | 'badge', itemId: string) => Promise<void>
    refreshProfile: () => Promise<void>
}

const UserContext = createContext<UserContextType | null>(null)

export const UserProvider = ({ children }: { children: ReactNode }) => {
    // 🌟 2. 取得登入狀態
    const { user } = useAuth()

    const [stars, setStars] = useState(0)
    const [unlockedItems, setUnlockedItems] = useState<string[]>([])
    const [equippedAvatar, setEquippedAvatar] = useState<string | null>(null)
    const [equippedBadge, setEquippedBadge] = useState<string | null>(null)

    const refreshProfile = async () => {
        if (!user) return // 沒登入就不抓
        try {
            // 🌟 3. 修正路徑：後端是 /me
            const res = await api.get('/me')
            setStars(res.data.stars || 0)
            setUnlockedItems(res.data.unlockedItems || [])
            setEquippedAvatar(res.data.equippedAvatar || null)
            setEquippedBadge(res.data.equippedBadge || null)
        } catch (err) {
            console.error('取得使用者資料失敗', err)
        }
    }

    // 🌟 4. 監聽 user 狀態，登入後立刻抓取，登出後清空
    useEffect(() => {
        if (user) {
            refreshProfile()
        } else {
            setStars(0)
            setUnlockedItems([])
            setEquippedAvatar(null)
            setEquippedBadge(null)
        }
    }, [user])

    const addStars = (amount: number) => setStars(prev => prev + amount)

    const buyItem = async (itemId: string, price: number) => {
        if (stars < price) throw new Error('星星不足')
        const res = await api.post('/users/buy', { itemId, price })
        // 直接使用後端回傳的正確資料更新前端
        setStars(res.data.user.stars)
        setUnlockedItems(res.data.user.unlockedItems)
    }

    const equipItem = async (type: 'avatar' | 'badge', itemId: string) => {
        const res = await api.post('/users/equip', { type, itemId })
        setEquippedAvatar(res.data.user.equippedAvatar)
        setEquippedBadge(res.data.user.equippedBadge)
    }

    return (
        <UserContext.Provider value={{ stars, unlockedItems, equippedAvatar, equippedBadge, addStars, buyItem, equipItem, refreshProfile }}>
            {children}
        </UserContext.Provider>
    )
}

export const useUser = () => {
    const context = useContext(UserContext)
    if (!context) throw new Error('useUser 必須在 UserProvider 內使用')
    return context
}