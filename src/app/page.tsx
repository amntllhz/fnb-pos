import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { homePathFor } from "@/lib/home-path"

// Halaman "/" cuma pintu masuk: arahkan ke halaman utama sesuai role, atau ke login kalau belum masuk
export default async function RootPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  redirect(session ? homePathFor(session.user.role) : "/login")
}