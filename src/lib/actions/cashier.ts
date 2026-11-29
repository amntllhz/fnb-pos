'use server'

import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { hashPassword } from 'better-auth/crypto'
import { auth } from '@/lib/auth'
import { Prisma } from '@/generated/prisma/client'
import { prisma } from '@/lib/prisma'
import { cashierSchema } from '@/lib/cashier-schema'

export async function createCashier(prevState: unknown, formData: FormData) {
    // 1. Cek login — cuma owner yang boleh nambah akun kasir
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session) return { error: 'Belum login', success: false }
    if (session.user.role !== 'OWNER') return { error: 'Anda tidak memiliki hak akses untuk menambah kasir', success: false }

    // 2. Validasi input — jangan percaya data dari client mentah-mentah
    const parsed = cashierSchema.safeParse({
        name: formData.get('name'),
        email: formData.get('email'),
        password: formData.get('password'),
    })
    if (!parsed.success) return { error: 'Validasi gagal. Silahkan periksa kembali inputan Anda.', success: false }
    const { name, email, password } = parsed.data

    // 3. Simpan — user sama akun login dibikin barengan biar gak ada user tanpa akun, role dipaksa KASIR
    const passwordHash = await hashPassword(password)
    try {
        await prisma.$transaction(async (tx) => {
            const user = await tx.user.create({ data: { name, email, role: 'KASIR', emailVerified: true } })
            await tx.account.create({
                data: {
                    id: crypto.randomUUID(),
                    accountId: user.id,
                    providerId: 'credential',
                    userId: user.id,
                    password: passwordHash,
                },
            })
        })
    } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
            return { error: 'Email sudah dipakai', success: false }
        }
        console.error('createCashier gagal:', e)
        return { error: 'Gagal menambah kasir. Coba lagi.', success: false }
    }

    // 4. Kasih tau Next.js: data di halaman /cashiers udah berubah, refresh cache-nya
    revalidatePath('/cashiers')

    return { error: null, success: true }
}