'use server'

import { z } from 'zod'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { mkdir, writeFile, unlink } from 'fs/promises'
import path from 'path'

const menuSchema = z.object({
    name: z.string().min(1),
    price: z.coerce.number().int().positive(),
    category: z.array(z.enum(['PEDAS', 'GURIH', 'MANIS', 'SEGAR'])).min(1, "Kategori wajib dipilih")
})

async function saveImage(file: File): Promise<string> {
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const uploadDir = path.join(process.cwd(), 'public', 'uploads')
    await mkdir(uploadDir, { recursive: true }) // bikin folder kalo belum ada
    const filename = `${Date.now()}-${file.name}`
    await writeFile(path.join(uploadDir, filename), buffer)
    return `/uploads/${filename}` // ini yang disimpen ke DB
}

export async function createMenu(prevState: unknown, formData: FormData) {
    // 1. Cek login — ini yang bikin action aman, gak asal siapa aja bisa nembak endpoint ini
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session) return { error: 'Belum login', success: false }
    if (session.user.role !== 'OWNER') return { error: 'Anda tidak memiliki hak akses untuk menambah produk', success: false }

    // 2. Validasi input — jangan percaya data dari client mentah-mentah
    const parsed = menuSchema.safeParse({
        name: formData.get('name'),
        price: formData.get('price'),
        category: formData.getAll('category')
    })
    if (!parsed.success) return { error: 'Validasi gagal. Silahkan periksa kembali inputan Anda.', success: false }

    // 3. Simpan
    const imageFile = formData.get('image') as File

    if (!imageFile || imageFile.size === 0) {
        return { error: 'Gambar menu wajib diunggah!', success: false }
    }

    const imageUrl = await saveImage(imageFile)

    await prisma.menu.create({ data: { ...parsed.data, imageUrl } })

    // 4. Kasih tau Next.js: data di halaman /products udah berubah, refresh cache-nya
    revalidatePath('/menus')

    return { error: null, success: true }
}

export async function updateMenu(prevState: unknown, formData: FormData) {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session) return { error: 'Belum login', success: false }
    if (session.user.role !== 'OWNER') return { error: 'Anda tidak memiliki hak akses untuk mengedit produk', success: false }

    const id = formData.get('id') as string
    const parsed = menuSchema.safeParse({
        name: formData.get('name'),
        price: formData.get('price'),
        category: formData.getAll('category')
    })
    if (!parsed.success) return { error: 'Nama atau harga gak valid', success: false }

    const data: Record<string, unknown> = { ...parsed.data }
    const imageFile = formData.get('image') as File
    if (imageFile && imageFile.size > 0) {
        // Hapus gambar lama sebelum simpan yang baru
        const existing = await prisma.menu.findUnique({ where: { id }, select: { imageUrl: true } })
        await deleteImageFile(existing?.imageUrl ?? null)
        data.imageUrl = await saveImage(imageFile)
    }

    await prisma.menu.update({
        where: { id },
        data: data,
    })

    revalidatePath('/menus')
    return { error: null, success: true }
}

async function deleteImageFile(imageUrl: string | null) {
    if (!imageUrl) return // gak ada gambar, gak ada yang perlu dihapus
    const filePath = path.join(process.cwd(), 'public', imageUrl)
    try {
        await unlink(filePath)
    } catch (err) {
        // Gagal hapus file (misal file emang udah gak ada) BUKAN alasan buat gagalin
        // keseluruhan proses delete menu — data di DB tetep harus kehapus
        console.error('Gagal hapus file gambar:', err)
    }
}

export async function deleteMenu(id: string) {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session) throw new Error('Belum login')
    if (session.user.role !== 'OWNER') throw new Error('Cuma owner yang bisa hapus produk')

    const orderCount = await prisma.orderItem.count({ where: { menuId: id } })

    if (orderCount > 0) {
        await prisma.menu.update({ where: { id }, data: { isActive: false } })
        revalidatePath('/menus')
        return { mode: 'archived' as const }
    }

    const menu = await prisma.menu.delete({ where: { id } })
    await deleteImageFile(menu.imageUrl)

    revalidatePath('/menus')
    return { mode: 'deleted' as const }
}

// Tempel di bawah deleteMenu di src/lib/actions/menu.ts (import yang dibutuhkan sudah ada di file itu)

export async function setMenuAvailability(menuId: unknown, isAvailable: unknown) {
    // Owner dan kasir sama-sama boleh mengubah ketersediaan, CRUD menu tetap khusus owner
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session) return { success: false as const, error: 'Belum login' }

    if (typeof menuId !== 'string' || typeof isAvailable !== 'boolean') {
        return { success: false as const, error: 'Data tidak valid' }
    }

    // Menu yang diarsip (isActive false) tidak perlu diatur ketersediaannya
    const { count } = await prisma.menu.updateMany({
        where: { id: menuId, isActive: true },
        data: { isAvailable },
    })
    if (count === 0) return { success: false as const, error: 'Menu tidak ditemukan' }

    revalidatePath('/menus')
    revalidatePath('/menus/manage')
    return { success: true as const, error: null }
}

export async function setAllMenusAvailable() {
    // 1. Cek login — owner sama kasir sama-sama boleh, kayak toggle satuan
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session) return { error: 'Belum login', success: false }

    // 2. Update — cuma menu aktif yang lagi habis, menu arsip dibiarin
    await prisma.menu.updateMany({
        where: { isActive: true, isAvailable: false },
        data: { isAvailable: true },
    })

    // 3. Kasih tau Next.js: data di halaman menu udah berubah, refresh cache-nya
    revalidatePath('/menus')
    revalidatePath('/menus/manage')

    return { error: null, success: true }
}