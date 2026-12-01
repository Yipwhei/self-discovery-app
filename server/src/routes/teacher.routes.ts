// server/src/routes/teacher.routes.ts
import { Response, Router } from 'express'
import { prisma } from '../lib/prisma'
import { AuthRequest, requireRole } from '../middleware/auth'

const router = Router()

// 取得所有班級（任何導師都能查看）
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

// 取得所有學生（任何導師都能查看，方便分配學生到不同班級）
router.get('/students', async (_req: AuthRequest, res: Response) => {
    try {
        const students = await prisma.user.findMany({
            where: { role: 'STUDENT' },
            select: {
                id: true,
                nickname: true,
                classId: true,
                class: { select: { id: true, name: true } },
                journeys: {
                    where: { status: 'COMPLETED' },
                    orderBy: { createdAt: 'desc' },
                },
            },
            orderBy: { nickname: 'asc' },
        })
        res.json(students)
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: '取得學生列表失敗' })
    }
})

// 建立新班級（班級會歸屬於目前操作的導師）
router.post('/classes', requireRole('TEACHER'), async (req: AuthRequest, res: Response) => {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : ''
    if (!name) {
        return res.status(400).json({ message: '請提供班級名稱' })
    }

    try {
        const newClass = await prisma.class.create({
            data: {
                name,
                teacherId: req.user!.id,
            },
            select: {
                id: true,
                name: true,
                teacher: { select: { id: true, nickname: true } },
                _count: { select: { students: true } },
            },
        })
        res.status(201).json({ message: '班級建立成功', class: newClass })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: '建立班級失敗' })
    }
})

// 刪除班級（任何導師都能刪除；班上學生會自動變成未指派）
router.delete('/classes/:id', requireRole('TEACHER'), async (req: AuthRequest, res: Response) => {
    const id = req.params.id as string

    try {
        const target = await prisma.class.findUnique({
            where: { id },
            select: { id: true, name: true },
        })
        if (!target) {
            return res.status(404).json({ message: '找不到班級' })
        }

        await prisma.class.delete({ where: { id } })
        res.json({ message: `已刪除班級「${target.name}」` })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: '刪除班級失敗' })
    }
})

// 指派學生到不同班級（classId = null 表示移出班級）
router.patch('/students/:id/class', requireRole('TEACHER'), async (req: AuthRequest, res: Response) => {
    const id = req.params.id as string
    const { classId } = req.body

    if (classId !== null && typeof classId !== 'string') {
        return res.status(400).json({ message: 'classId 必須是字串或 null' })
    }

    try {
        const target = await prisma.user.findUnique({
            where: { id },
            select: { id: true, role: true },
        })
        if (!target) {
            return res.status(404).json({ message: '找不到使用者' })
        }
        if (target.role !== 'STUDENT') {
            return res.status(400).json({ message: '僅能指派學生到班級' })
        }

        if (classId) {
            const targetClass = await prisma.class.findUnique({ where: { id: classId } })
            if (!targetClass) {
                return res.status(404).json({ message: '找不到班級' })
            }
        }

        const user = await prisma.user.update({
            where: { id },
            data: { classId },
            select: { id: true, nickname: true, role: true, status: true, classId: true },
        })
        res.json({ message: classId ? '已指派班級' : '已移出班級', user })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: '指派班級失敗' })
    }
})

export default router
