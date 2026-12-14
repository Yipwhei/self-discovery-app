import 'dotenv/config'
import express, { Request, Response } from 'express'
import cors from 'cors'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { UserStatus } from '../generated/prisma/client'
import { prisma } from './lib/prisma'
import { authenticate, AuthRequest, requireRole } from './middleware/auth'
import journeyRoutes from './routes/journey.routes'
import teacherRoutes from './routes/teacher.routes'
import adminRoutes from './routes/admin.routes'
import authRoutes from './routes/auth.routes'

const app = express()
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'

app.use(cors())
app.use(express.json())

// --- 登入 API ---
app.post('/api/auth/login', async (req: Request, res: Response) => {
    const { nickname, password } = req.body
    if (!nickname || !password) {
        return res.status(400).json({ message: '請提供 nickname 與 password' })
    }

    // 只取登入需要的欄位，避免讀取 Json 欄位（unlockedItems）時因舊資料格式錯誤而整段失敗
    const user = await prisma.user.findUnique({
        where: { nickname },
        select: { id: true, nickname: true, password: true, role: true, status: true },
    })
    if (!user) {
        return res.status(401).json({ message: '帳號或密碼錯誤' })
    }

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) {
        return res.status(401).json({ message: '帳號或密碼錯誤' })
    }

    // ── 狀態檢查（放在密碼驗證成功之後，避免洩漏帳號是否存在）──
    if (user.status === UserStatus.PENDING) {
        return res.status(403).json({ message: '帳號待管理員審批，請稍後再試' })
    }
    if (user.status === UserStatus.REJECTED) {
        return res.status(403).json({ message: '帳號已被拒絕，請聯繫管理員' })
    }
    if (user.status !== UserStatus.ACTIVE) {
        return res.status(403).json({ message: '帳號狀態異常，請聯繫管理員' })
    }

    const token = jwt.sign(
        { id: user.id, role: user.role },
        JWT_SECRET,
        { expiresIn: '1d' }
    )

    res.json({
        token,
        user: { id: user.id, nickname: user.nickname, role: user.role },
    })
})

// --- 目前登入者資訊（也讓前端驗證 localStorage 內的 token 是否仍有效）---
app.get('/api/me', authenticate, async (req: AuthRequest, res: Response) => {
    const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        select: {
            id: true, nickname: true, role: true, status: true, classId: true,
            stars: true, unlockedItems: true, equippedAvatar: true, equippedBadge: true // 🌟 新增
        },
    })
    res.json(user)
})

// 2. 🌟 新增：購買裝飾品 API
app.post('/api/users/buy', authenticate, async (req: AuthRequest, res: Response) => {
    const { itemId, price } = req.body
    if (!itemId || typeof price !== 'number') {
        return res.status(400).json({ message: '參數錯誤' })
    }

    try {
        const user = await prisma.user.findUnique({ where: { id: req.user!.id } })
        if (!user) return res.status(404).json({ message: '找不到使用者' })
        if (user.stars < price) return res.status(400).json({ message: '星星不足' })

        const items = (user.unlockedItems as string[]) || []
        if (items.includes(itemId)) return res.status(400).json({ message: '已擁有此物品' })

        const updated = await prisma.user.update({
            where: { id: user.id },
            data: {
                stars: { decrement: price },
                unlockedItems: [...items, itemId]
            },
            select: { stars: true, unlockedItems: true }
        })
        res.json({ message: '購買成功', user: updated })
    } catch (error) {
        res.status(500).json({ message: '購買失敗' })
    }
})

// 3. 🌟 新增：裝備裝飾品 API
app.post('/api/users/equip', authenticate, async (req: AuthRequest, res: Response) => {
    const { type, itemId } = req.body // type: 'avatar' | 'badge'
    if (!['avatar', 'badge'].includes(type) || !itemId) {
        return res.status(400).json({ message: '參數錯誤' })
    }

    try {
        const data = type === 'avatar' ? { equippedAvatar: itemId } : { equippedBadge: itemId }
        const updated = await prisma.user.update({
            where: { id: req.user!.id },
            data,
            select: { equippedAvatar: true, equippedBadge: true }
        })
        res.json({ message: '裝備成功', user: updated })
    } catch (error) {
        res.status(500).json({ message: '裝備失敗' })
    }
})

// --- 修改自己的帳號資料（暱稱 / 密碼）---
app.patch('/api/me', authenticate, async (req: AuthRequest, res: Response) => {
    const { nickname, password, currentPassword } = req.body ?? {}

    if (nickname === undefined && password === undefined) {
        return res.status(400).json({ message: '請提供要修改的暱稱或密碼' })
    }

    const data: { nickname?: string; password?: string } = {}

    try {
        if (nickname !== undefined) {
            const trimmed = String(nickname).trim()
            if (!trimmed) {
                return res.status(400).json({ message: '暱稱不可為空' })
            }
            if (trimmed.length > 30) {
                return res.status(400).json({ message: '暱稱最多 30 個字元' })
            }

            const exists = await prisma.user.findUnique({ where: { nickname: trimmed } })
            if (exists && exists.id !== req.user!.id) {
                return res.status(409).json({ message: '此暱稱已被使用' })
            }
            data.nickname = trimmed
        }

        // password 為空字串代表「不修改密碼」
        if (password !== undefined && password !== '') {
            if (typeof password !== 'string' || password.length < 6) {
                return res.status(400).json({ message: '新密碼至少 6 個字元' })
            }
            if (!currentPassword) {
                return res.status(400).json({ message: '請輸入目前密碼' })
            }

            const me = await prisma.user.findUnique({
                where: { id: req.user!.id },
                select: { password: true },
            })
            if (!me) {
                return res.status(404).json({ message: '找不到使用者' })
            }

            const valid = await bcrypt.compare(String(currentPassword), me.password)
            if (!valid) {
                return res.status(400).json({ message: '目前密碼不正確' })
            }

            data.password = await bcrypt.hash(password, 10)
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({ message: '沒有需要更新的資料' })
        }

        const updated = await prisma.user.update({
            where: { id: req.user!.id },
            data,
            select: { id: true, nickname: true, role: true, status: true, classId: true },
        })

        res.json({ message: '帳號資料已更新', user: updated })
    } catch (error: any) {
        if (error?.code === 'P2002') {
            return res.status(409).json({ message: '此暱稱已被使用' })
        }
        console.error(error)
        res.status(500).json({ message: '更新帳號資料失敗' })
    }
})

const PORT = 3001
app.use('/api/auth', authRoutes)
app.use('/api/journeys', authenticate, journeyRoutes)
app.use('/api/teacher', authenticate, requireRole('TEACHER', 'ADMIN'), teacherRoutes)
app.use('/api/admin', authenticate, requireRole('ADMIN'), adminRoutes)
app.listen(PORT, () => console.log(`Server: http://localhost:${PORT}`))
