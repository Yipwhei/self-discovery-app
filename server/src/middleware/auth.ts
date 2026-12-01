// server/src/middleware/auth.ts
import { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { Role, UserStatus } from '../../generated/prisma/client'
import { prisma } from '../lib/prisma'

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'

export interface AuthRequest extends Request {
    user?: { id: string; role: Role }
}

// 驗證 JWT，並向資料庫確認帳號仍然存在且為 ACTIVE。
// 這樣管理員把帳號改成 PENDING / REJECTED / INACTIVE 後，舊 token 會立刻失效。
export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const header = req.headers.authorization
    if (!header?.startsWith('Bearer ')) {
        return res.status(401).json({ message: '未提供 token' })
    }

    let payload: { id: string; role: Role }
    try {
        payload = jwt.verify(header.slice(7), JWT_SECRET) as { id: string; role: Role }
    } catch {
        return res.status(401).json({ message: 'token 無效或過期' })
    }

    try {
        const user = await prisma.user.findUnique({
            where: { id: payload.id },
            select: { id: true, role: true, status: true },
        })
        if (!user) {
            return res.status(401).json({ message: '使用者不存在，請重新登入' })
        }
        if (user.status !== UserStatus.ACTIVE) {
            return res.status(403).json({ message: '帳號尚未啟用或已被停用' })
        }
        req.user = { id: user.id, role: user.role }
        next()
    } catch {
        return res.status(500).json({ message: '驗證身分失敗' })
    }
}

export const requireRole = (...roles: Role[]) => (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({ message: '權限不足' })
    }
    next()
}
