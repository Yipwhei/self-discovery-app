import 'dotenv/config'
import { PrismaClient } from '../../generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

// Prisma 7 需要 driver adapter，且整個 process 應共用同一個 PrismaClient 實例。
const adapter = new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL || 'file:./dev.db',
})

export const prisma = new PrismaClient({ adapter })
