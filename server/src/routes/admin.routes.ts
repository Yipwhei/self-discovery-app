// server/src/routes/admin.routes.ts
import { Response, Router } from 'express'
import { Role, UserStatus } from '../../generated/prisma/client'
import { prisma } from '../lib/prisma'
import { AuthRequest } from '../middleware/auth'
import { ensureTeacherClass } from '../services/class.service'

const router = Router()

// 1. 取得所有使用者列表
router.get('/users', async (_req: AuthRequest, res: Response) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                nickname: true,
                role: true,
                status: true,
                classId: true,
                class: { select: { name: true } },
                _count: { select: { journeys: true } }, // 順便統計他們做了幾次測驗
            },
            orderBy: { createdAt: 'desc' },
        })
        res.json(users)
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: '取得使用者列表失敗' })
    }
})

// 2. 更新使用者角色
router.patch('/users/:id/role', async (req: AuthRequest, res: Response) => {
    const { id } = req.params
    const { role } = req.body

    // 確保傳入的 role 是合法的 Enum 值
    if (!['STUDENT', 'TEACHER', 'ADMIN'].includes(role)) {
        return res.status(400).json({ message: '無效的角色' })
    }

    // 防止 Admin 把自己降級
    if (req.user!.id === id && role !== 'ADMIN') {
        return res.status(400).json({ message: '你不能修改自己的管理員權限' })
    }

    try {
        const updatedUser = await prisma.user.update({
            where: { id },
            data: { role: role as Role },
            select: { id: true, nickname: true, role: true, status: true },
        })
        res.json({ message: '角色更新成功', user: updatedUser })
    } catch (error: any) {
        if (error?.code === 'P2025') {
            return res.status(404).json({ message: '找不到使用者' })
        }
        console.error(error)
        res.status(500).json({ message: '更新角色失敗' })
    }
})

// 3. 取得待審批的老師帳號
router.get('/pending-teachers', async (_req: AuthRequest, res: Response) => {
    try {
        const teachers = await prisma.user.findMany({
            where: { role: 'TEACHER', status: UserStatus.PENDING },
            select: { id: true, nickname: true, createdAt: true },
            orderBy: { createdAt: 'asc' },
        })
        res.json(teachers)
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: '取得待審批名單失敗' })
    }
})

// 4. 審批老師帳號（核准 / 拒絕）
router.patch('/users/:id/approve', async (req: AuthRequest, res: Response) => {
    const { id } = req.params
    const { approve } = req.body // true = 核准, false = 拒絕

    if (typeof approve !== 'boolean') {
        return res.status(400).json({ message: '請提供 approve 布林值' })
    }
    if (req.user!.id === id) {
        return res.status(400).json({ message: '你不能審批自己的帳號' })
    }

    try {
        const target = await prisma.user.findUnique({
            where: { id },
            select: { id: true, role: true, status: true },
        })
        if (!target) {
            return res.status(404).json({ message: '找不到使用者' })
        }
        if (target.role !== 'TEACHER') {
            return res.status(400).json({ message: '僅能審批導師帳號' })
        }

        const user = await prisma.user.update({
            where: { id },
            data: {
                status: approve ? UserStatus.ACTIVE : UserStatus.REJECTED,
                // 核准後才把導師放進 role 對應流程；拒絕則維持 TEACHER 但無法登入
            },
            select: { id: true, nickname: true, role: true, status: true },
        })

        // 核准時就建立導師的班級，讓導師後台立即可用
        if (approve) {
            await ensureTeacherClass(user.id)
        }

        res.json({ message: approve ? '已核准' : '已拒絕', user })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: '審批失敗' })
    }
})

// 5. 刪除使用者帳號（學生 / 導師）
router.delete('/users/:id', async (req: AuthRequest, res: Response) => {
    const id = req.params.id as string

    if (id === req.user!.id) {
        return res.status(400).json({ message: '你不能刪除自己的帳號' })
    }

    try {
        const target = await prisma.user.findUnique({
            where: { id },
            select: { id: true, nickname: true, role: true },
        })
        if (!target) {
            return res.status(404).json({ message: '找不到使用者' })
        }
        if (target.role === 'ADMIN') {
            return res.status(400).json({ message: '不能刪除管理員帳號' })
        }

        // 先清掉該使用者的旅程紀錄，並解除導師與班級的關聯，再刪除帳號
        await prisma.$transaction([
            prisma.journey.deleteMany({ where: { userId: id } }),
            prisma.class.updateMany({ where: { teacherId: id }, data: { teacherId: null } }),
            prisma.user.delete({ where: { id } }),
        ])

        res.json({ message: `已刪除帳號「${target.nickname}」` })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: '刪除帳號失敗' })
    }
})

// 6. 取得所有班級（供管理員查看；學生班級指派由導師後台負責）
router.get('/classes', async (_req: AuthRequest, res: Response) => {
    try {
        const classes = await prisma.class.findMany({
            select: {
                id: true,
                name: true,
                teacher: { select: { id: true, nickname: true } },
                _count: { select: { students: true } },
            },
            orderBy: { name: 'asc' },
        })
        res.json(classes)
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: '取得班級列表失敗' })
    }
})

export default router
