import 'dotenv/config'
import { PrismaClient } from '../generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import bcrypt from 'bcrypt'

const adapter = new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL || 'file:./dev.db',
})
const prisma = new PrismaClient({ adapter })

async function main() {
    const hash = await bcrypt.hash('password123', 12)

    // 建立一個班級（供導師與學生關聯）
    const demoClass = await prisma.class.upsert({
        where: { id: 'class-demo' },
        update: {},
        create: { id: 'class-demo', name: '示範班級' },
    })

    // 學生
    await prisma.user.upsert({
        where: { id: 'student-1' },
        update: {},
        create: {
            id: 'student-1',
            nickname: '學生小明',
            password: hash,
            role: 'STUDENT',
            classId: demoClass.id,
            unlockedItems: [],
        },
    })

    // 導師
    await prisma.user.upsert({
        where: { id: 'teacher-1' },
        update: {},
        create: {
            id: 'teacher-1',
            nickname: '王老師',
            password: hash,
            role: 'TEACHER',
            unlockedItems: [],
        },
    })

    // Admin
    await prisma.user.upsert({
        where: { id: 'admin-1' },
        update: {},
        create: {
            id: 'admin-1',
            nickname: '系統管理員',
            password: hash,
            role: 'ADMIN',
            unlockedItems: [],
        },
    })

    // 將導師關聯到班級
    await prisma.class.update({
        where: { id: demoClass.id },
        data: { teacherId: 'teacher-1' },
    })

    console.log('Seed 完成：student-1 / teacher-1 / admin-1，密碼皆為 password123')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })