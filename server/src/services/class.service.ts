// server/src/services/class.service.ts
import { prisma } from '../lib/prisma'

/**
 * 確保導師有一個可管理的班級。
 * 新導師註冊並核准後，系統會自動建立「<暱稱> 的班級」，
 * 讓導師後台可以立即使用；已存在班級則直接回傳。
 */
export async function ensureTeacherClass(userId: string) {
    const existing = await prisma.class.findFirst({
        where: { teacherId: userId },
    })
    if (existing) return existing

    const teacher = await prisma.user.findUnique({
        where: { id: userId },
        select: { nickname: true, role: true },
    })
    if (!teacher || teacher.role !== 'TEACHER') return null

    return prisma.class.create({
        data: {
            name: `${teacher.nickname} 的班級`,
            teacherId: userId,
        },
    })
}
