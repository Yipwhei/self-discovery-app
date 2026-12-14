import { Router, Request, Response } from 'express'
import bcrypt from 'bcrypt'
import { Role, UserStatus } from '../../generated/prisma/client'
import { prisma } from '../lib/prisma'
import { authenticate, AuthRequest, requireRole } from '../middleware/auth'

const router = Router()

// 1. 公開註冊（學生 / 老師）
router.post('/register', async (req: Request, res: Response) => {
    const { nickname, password, role } = req.body

    if (!nickname || !password) {
        return res.status(400).json({ message: '暱稱與密碼為必填' })
    }
    if (!['STUDENT', 'TEACHER'].includes(role)) {
        return res.status(400).json({ message: '僅可註冊學生或導師帳號' })
    }
    if (password.length < 6) {
        return res.status(400).json({ message: '密碼至少 6 個字元' })
    }

    try {
        const exists = await prisma.user.findUnique({ where: { nickname } })
        if (exists) return res.status(409).json({ message: '此暱稱已被使用' })

        const hashed = await bcrypt.hash(password, 10)

        const user = await prisma.user.create({
            data: {
                nickname,
                password: hashed,
                role: role as Role,
                // 老師需審批，學生立即可用
                status: role === 'TEACHER' ? UserStatus.PENDING : UserStatus.ACTIVE,
                unlockedItems: [],
            },
            select: { id: true, nickname: true, role: true, status: true },
        })

        res.status(201).json({
            message:
                role === 'TEACHER'
                    ? '註冊成功，請等待管理員審批後即可登入'
                    : '註冊成功，請登入',
            user,
        })
    } catch (error: any) {
        // 併發註冊時仍可能撞 unique 約束
        if (error?.code === 'P2002') {
            return res.status(409).json({ message: '此暱稱已被使用' })
        }
        console.error(error)
        res.status(500).json({ message: '註冊失敗' })
    }
})

// 2. Admin 建立任意帳號（含 ADMIN）— 必須先登入且為 ADMIN
router.post(
    '/admin-create',
    authenticate,
    requireRole('ADMIN'),
    async (req: AuthRequest, res: Response) => {
        const { nickname, password, role } = req.body
        if (!nickname || !password) {
            return res.status(400).json({ message: '暱稱與密碼為必填' })
        }
        if (!['STUDENT', 'TEACHER', 'ADMIN'].includes(role)) {
            return res.status(400).json({ message: '無效的角色' })
        }

        try {
            const exists = await prisma.user.findUnique({ where: { nickname } })
            if (exists) return res.status(409).json({ message: '此暱稱已被使用' })

            const hashed = await bcrypt.hash(password, 10)
            const user = await prisma.user.create({
                data: {
                    nickname,
                    password: hashed,
                    role: role as Role,
                    status: UserStatus.ACTIVE, // Admin 建立的一律直接啟用
                    unlockedItems: [],
                },
                select: { id: true, nickname: true, role: true, status: true },
            })

            res.status(201).json({ message: '帳號建立成功', user })
        } catch (error: any) {
            if (error?.code === 'P2002') {
                return res.status(409).json({ message: '此暱稱已被使用' })
            }
            console.error(error)
            res.status(500).json({ message: '建立帳號失敗' })
        }
    }
)

export default router
