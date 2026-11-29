import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { getOverview, parsePreset } from "@/lib/queries/overview"
import { OverviewView } from "./overview-view"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Overview" }
export default async function OverviewPage({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session) redirect("/login")

    const range = (await searchParams).range
    const result = await getOverview(parsePreset(Array.isArray(range) ? range[0] : range), {
        role: session.user.role,
    })

    return <OverviewView result={result} isOwner={session.user.role === "OWNER"} />
}