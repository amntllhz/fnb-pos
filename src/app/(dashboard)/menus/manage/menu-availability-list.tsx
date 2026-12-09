'use client'

import { useState } from "react"
import { Search, X } from "lucide-react"
import { toast } from "sonner"
import NoData from "@/assets/no-data.svg"
import { DynamicBreadcrumb } from "@/components/dynamic-breadcrumb"
import { EmptyState } from "@/components/empty-state"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatRupiah } from "@/lib/format"
import {
    AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
    AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { setAllMenusAvailable, setMenuAvailability } from "@/lib/actions/menu"

type Item = { id: string; name: string; price: number; isAvailable: boolean }
type Filter = "all" | "ready" | "habis"

const FILTERS: { value: Filter; label: string }[] = [
    { value: "all", label: "Semua" },
    { value: "ready", label: "Ready" },
    { value: "habis", label: "Habis" },
]

function MenuRow({ menu }: { menu: Item }) {
    const [available, setAvailable] = useState(menu.isAvailable)
    const [pending, setPending] = useState(false)

    async function toggle(next: boolean) {
        setAvailable(next) // optimistis, dikembalikan kalau gagal
        setPending(true)
        try {
            const res = await setMenuAvailability(menu.id, next)
            if (!res.success) {
                toast.error(res.error)
                setAvailable(!next)
            }
        } catch {
            toast.error("Gagal memperbarui menu")
            setAvailable(!next)
        } finally {
            setPending(false)
        }
    }

    return (
        <li className="flex items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3">
            <div className="min-w-0">
                <p className="truncate text-xs font-medium">{menu.name}</p>
                <p className="text-[11px] tabular-nums text-neutral-400">{formatRupiah(menu.price)}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2 text-[11px] text-neutral-500">
                <span className={available ? "" : "font-medium text-prim"}>{available ? "Ready" : "Habis"}</span>
                <Switch
                    checked={available}
                    onCheckedChange={toggle}
                    disabled={pending}
                    aria-label={`Ketersediaan ${menu.name}`}
                />
            </div>
        </li>
    )
}

export function MenuAvailabilityList({ menus }: { menus: Item[] }) {
    const [q, setQ] = useState("")
    const [filter, setFilter] = useState<Filter>("all")
    const [resetting, setResetting] = useState(false)

    async function handleSetAllReady() {
        setResetting(true)
        try {
            const res = await setAllMenusAvailable()
            if (res.success)
                toast.success(`${counts.habis} Menu kembali tersedia`, {
                    description: "Ketersediaan menu telah diperbarui",
                    icon:
                        <svg className="size-4 text-green-500" width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M7.5 12L10.5 15L16.5 9M7.8 21H16.2C17.8802 21 18.7202 21 19.362 20.673C19.9265 20.3854 20.3854 19.9265 20.673 19.362C21 18.7202 21 17.8802 21 16.2V7.8C21 6.11984 21 5.27976 20.673 4.63803C20.3854 4.07354 19.9265 3.6146 19.362 3.32698C18.7202 3 17.8802 3 16.2 3H7.8C6.11984 3 5.27976 3 4.63803 3.32698C4.07354 3.6146 3.6146 4.07354 3.32698 4.63803C3 5.27976 3 6.11984 3 7.8V16.2C3 17.8802 3 18.7202 3.32698 19.362C3.6146 19.9265 4.07354 20.3854 4.63803 20.673C5.27976 21 6.11984 21 7.8 21Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                })
            else toast.error(res.error)
        } catch {
            toast.error("Gagal memperbarui menu")
        } finally {
            setResetting(false)
        }
    }

    const isSearching = q.trim().length > 0

    // ponytail: semua menu sudah dimuat di halaman ini, jadi cari dan filter cukup di client
    const counts = {
        all: menus.length,
        ready: menus.filter((m) => m.isAvailable).length,
        habis: menus.filter((m) => !m.isAvailable).length,
    }
    const keyword = q.trim().toLowerCase()
    const visible = menus.filter(
        (m) =>
            // filter "ready" cocok dengan isAvailable true, filter "habis" dengan false
            (filter === "all" || (filter === "ready") === m.isAvailable) &&
            m.name.toLowerCase().includes(keyword)
    )

    // Perilaku sama dengan /menus: mencari pindah ke "Semua", ganti tab menghapus pencarian
    function handleSearchChange(value: string) {
        setQ(value)
        if (value.trim().length > 0) setFilter("all")
    }

    function handleFilterChange(value: string) {
        setFilter(value as Filter)
        setQ("")
    }

    return (
        <div className="flex min-h-svh min-w-0 flex-col gap-4 px-6 py-4">
            <div className="flex items-center justify-start gap-4">
                <SidebarTrigger className="text-neutral-300 transition-all duration-300 ease-in-out hover:text-sidebar-accent-foreground" />
                <DynamicBreadcrumb />
            </div>

            <div className="flex flex-col space-y-1">
                <h1 className="text-xl font-extrabold">Ketersediaan Menu</h1>
                <p className="text-xs text-neutral-400">Perbarui ketersediaan menu dengan teliti</p>
            </div>

            <Tabs value={filter} onValueChange={handleFilterChange} className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                    <TabsList className="shrink-0">
                        {FILTERS.map((f) => (
                            <TabsTrigger key={f.value} value={f.value} className="text-neutral-400 data-active:font-medium data-active:text-prim px-3 font-normal text-xs transition-all duration-300 ease-in-out hover:text-sidebar-accent-foreground">
                                {f.label}
                                <span className="ml-1 tabular-nums">{counts[f.value]}</span>
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    <div className="flex flex-1 items-center justify-end gap-2">
                        {counts.habis > 0 && (
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button type="button" size="sm" className="h-8 bg-prim text-xs hover:bg-prim-dark" disabled={resetting}>

                                        {resetting ? "Memproses..." :
                                            <div className="flex gap-2 items-center">
                                                <svg className="size-3.5" width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path d="M9 11L12 14L22 4M16 3H7.8C6.11984 3 5.27976 3 4.63803 3.32698C4.07354 3.6146 3.6146 4.07354 3.32698 4.63803C3 5.27976 3 6.11984 3 7.8V16.2C3 17.8802 3 18.7202 3.32698 19.362C3.6146 19.9265 4.07354 20.3854 4.63803 20.673C5.27976 21 6.11984 21 7.8 21H16.2C17.8802 21 18.7202 21 19.362 20.673C19.9265 20.3854 20.3854 19.9265 20.673 19.362C21 18.7202 21 17.8802 21 16.2V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                                Set semua tersedia
                                            </div>
                                        }
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="flex w-full flex-col items-center justify-center">
                                    <div className="space-y-1 py-1.5">
                                        <AlertDialogTitle className="px-5 text-center text-xs font-semibold text-gray-800">
                                            Jadikan semua menu ready?
                                        </AlertDialogTitle>
                                        <AlertDialogDescription className="max-w-60 text-center text-[11px] text-gray-400">
                                            {counts.habis} menu yang sedang habis akan ditandai ready lagi.
                                        </AlertDialogDescription>
                                    </div>
                                    <div className="mt-2 flex w-full items-center justify-center gap-3">
                                        <AlertDialogCancel className="flex-1 text-xs">Batal</AlertDialogCancel>
                                        <AlertDialogAction className="flex-1 bg-prim! text-xs hover:bg-prim-dark!" onClick={handleSetAllReady}>
                                            Ya, set ready
                                        </AlertDialogAction>
                                    </div>
                                </AlertDialogContent>
                            </AlertDialog>
                        )}

                        <InputGroup className="h-8 max-w-56">
                            <InputGroupAddon align="inline-start">
                                <Search className="size-3.5 text-muted-foreground" />
                            </InputGroupAddon>
                            <InputGroupInput
                                placeholder="Cari menu..."
                                value={q}
                                onChange={(e) => handleSearchChange(e.target.value)}
                                className="text-xs placeholder:text-xs"
                            />
                            {isSearching && (
                                <InputGroupAddon align="inline-end">
                                    <InputGroupButton size="icon-xs" onClick={() => handleSearchChange("")} aria-label="Hapus pencarian">
                                        <X className="size-3" />
                                    </InputGroupButton>
                                </InputGroupAddon>
                            )}
                        </InputGroup>
                    </div>
                </div>

                {/* Satu panel untuk semua tab: isinya mengikuti filter yang aktif */}
                <TabsContent value={filter}>
                    {visible.length === 0 ? (
                        <EmptyState
                            icon={NoData}
                            label={isSearching ? `Tidak ada hasil untuk "${q}"` : filter === "habis" ? "Tidak ada menu yang habis" : "Tidak ada menu"}
                            message={isSearching ? "Coba gunakan kata kunci yang berbeda" : filter === "habis" ? "Semua menu sedang ready" : "Tambahkan menu di halaman Menu"}
                        />
                    ) : (
                        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {visible.map((menu) => (
                                // key memuat status dari server, supaya baris ikut menyesuaikan setelah data dimuat ulang
                                <MenuRow key={`${menu.id}-${menu.isAvailable}`} menu={menu} />
                            ))}
                        </ul>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    )
}