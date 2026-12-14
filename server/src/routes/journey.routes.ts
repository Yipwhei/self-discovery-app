// server/src/routes/journey.routes.ts
import { Router, Request, Response } from 'express'
import { Role } from '../../generated/prisma/client'
import { prisma } from '../lib/prisma'
import { generateReport } from '../services/report.service'

const router = Router()

// 擴充 Request 型別
interface AuthRequest extends Request {
    user?: { id: string; role: Role }
}

// 1. 建立新旅程
router.post('/', async (req: AuthRequest, res: Response) => {
    try {
        const journey = await prisma.journey.create({
            data: {
                userId: req.user!.id,
                results: {},
            },
        })
        res.json({ journeyId: journey.id, status: journey.status })
    } catch (error) {
        res.status(500).json({ message: '建立旅程失敗' })
    }
})

// 2. 提交遊戲結果
router.post('/:id/result', async (req: AuthRequest, res: Response) => {
    // 🌟 修正：強制轉型為 string，解決 Type 'string | string[]' 錯誤
    const id = req.params.id as string
    const { gameType, data } = req.body

    try {
        const journey = await prisma.journey.findUnique({
            where: { id, userId: req.user!.id },
        })

        if (!journey) return res.status(404).json({ message: '找不到旅程' })

        // 將新結果合併到現有的 results JSON 中
        const currentResults = (journey.results as Record<string, any>) || {}
        const updatedResults = { ...currentResults, [gameType]: data }

        const updated = await prisma.journey.update({
            where: { id },
            data: { results: updatedResults },
        })

        res.json({ message: '結果已儲存', results: updated.results })
    } catch (error) {
        res.status(500).json({ message: '儲存結果失敗' })
    }
})

// 3. 生成報告（並發放星星）
router.post('/:id/complete', async (req: AuthRequest, res: Response) => {
    // 🌟 修正：強制轉型為 string
    const id = req.params.id as string

    try {
        const journey = await prisma.journey.findUnique({
            where: { id, userId: req.user!.id },
        })

        if (!journey) return res.status(404).json({ message: '找不到旅程' })

        // 呼叫 Service 生成報告
        const reportData = generateReport(journey.results as any)

        // 更新旅程狀態為已完成，並存入報告
        const completedJourney = await prisma.journey.update({
            where: { id },
            data: {
                status: 'COMPLETED',
                report: reportData,
            },
        })

        // 🌟 新增：完成測驗獎勵 2 顆星 (放在同一個 try 區塊內)
        await prisma.user.update({
            where: { id: req.user!.id },
            data: { stars: { increment: 2 } }
        })

        // 🌟 只有最後回傳一次 response
        res.json({
            message: '報告生成成功',
            report: completedJourney.report,
            earnedStars: 2
        })
    } catch (error) {
        console.error('生成報告失敗:', error)
        res.status(500).json({ message: '生成報告失敗' })
    }
})

// 4. 取得歷史紀錄
router.get('/history', async (req: AuthRequest, res: Response) => {
    const journeys = await prisma.journey.findMany({
        where: { userId: req.user!.id, status: 'COMPLETED' },
        orderBy: { createdAt: 'desc' },
    })
    res.json(journeys)
})

// 5. 取得單一旅程詳情
router.get('/:id', async (req: AuthRequest, res: Response) => {
    // 🌟 修正：強制轉型為 string
    const id = req.params.id as string

    const journey = await prisma.journey.findFirst({
        where: { id, userId: req.user!.id },
    })
    if (!journey) return res.status(404).json({ message: '找不到旅程' })
    res.json(journey)
})

export default router