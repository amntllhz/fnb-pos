'use client'

import { useActionState, useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { DynamicBreadcrumb } from "@/components/dynamic-breadcrumb"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { useCashierCreateForm } from "./use-cashier-create-form"

type User = { id: string; name: string; email: string; role: string; createdAt: string }

const ROLE_LABELS: Record<string, string> = { OWNER: "Owner", KASIR: "Kasir" }

function CreateCashierDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
    const form = useCashierCreateForm(onOpenChange)
    const { fieldErrors, isPending } = form

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-sm">
                <DialogHeader>

                    <div className="flex items-center gap-2">
                        <svg className="text-prim size-4" width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 15.5H7.5C6.10444 15.5 5.40665 15.5 4.83886 15.6722C3.56045 16.06 2.56004 17.0605 2.17224 18.3389C2 18.9067 2 19.6044 2 21M19 21V15M16 18H22M14.5 7.5C14.5 9.98528 12.4853 12 10 12C7.51472 12 5.5 9.98528 5.5 7.5C5.5 5.01472 7.51472 3 10 3C12.4853 3 14.5 5.01472 14.5 7.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <DialogTitle className="text-sm">Tambah Kasir</DialogTitle>
                    </div>
                </DialogHeader>

                <form action={form.handleSubmit} className="space-y-3">
                    <Field>
                        <FieldLabel className="text-xs text-neutral-400" htmlFor="name">Nama</FieldLabel>
                        <Input id="name" name="name" value={form.name} onChange={(e) => form.setName(e.target.value)} placeholder="Kasir 2" maxLength={50} aria-invalid={!!fieldErrors.name} />
                        {fieldErrors.name && <FieldError className="text-[10px]">{fieldErrors.name}</FieldError>}
                    </Field>

                    <Field>
                        <FieldLabel className="text-xs text-neutral-400" htmlFor="email">Email (untuk login)</FieldLabel>
                        <Input id="email" name="email" type="email" value={form.email} onChange={(e) => form.setEmail(e.target.value)} placeholder="kasir2@email.com" aria-invalid={!!fieldErrors.email} />
                        {fieldErrors.email && <FieldError className="text-[10px]">{fieldErrors.email}</FieldError>}
                    </Field>

                    <Field>
                        <FieldLabel className="text-xs text-neutral-400" htmlFor="password">Password</FieldLabel>
                        <Input id="password" name="password" type="password" value={form.password} onChange={(e) => form.setPassword(e.target.value)} autoComplete="new-password" aria-invalid={!!fieldErrors.password} />
                        {fieldErrors.password && <FieldError className="text-[10px]">{fieldErrors.password}</FieldError>}
                    </Field>

                    <DialogFooter className="-mx-4 -mb-4 mt-2">
                        <Button type="submit" className="flex-1 bg-prim text-xs font-semibold text-white hover:bg-prim-dark" disabled={isPending}>
                            {isPending ? <><Spinner className="mr-1.5 size-3.5" />Menyimpan...</> : "Simpan"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

export function CashierList({ users }: { users: User[] }) {
    const [open, setOpen] = useState(false)

    return (
        <div className="flex min-h-svh min-w-0 flex-col gap-4 px-6 py-4">
            <div className="flex items-center justify-start gap-4">
                <SidebarTrigger className="text-neutral-300 transition-all duration-300 ease-in-out hover:text-sidebar-accent-foreground" />
                <DynamicBreadcrumb />
            </div>

            <div className="flex items-end justify-between gap-3">
                <div className="flex flex-col space-y-1">
                    <h1 className="text-xl font-extrabold">Kelola Kasir</h1>
                    <p className="text-xs text-neutral-400">Tambah akun untuk karyawan yang memproses transaksi</p>
                </div>
                <Button className="flex shrink-0 items-center gap-1.5 bg-prim pr-4 hover:bg-prim-dark" onClick={() => setOpen(true)}>
                    <Plus className="size-4" />
                    Tambah Kasir
                </Button>
            </div>

            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {users.map((u) => (
                    <li key={u.id} className="rounded-xl border bg-card pt-3 pb-2">
                        <div className="flex items-center justify-between px-3">
                            <div className="flex flex-col">
                                <p className="truncate text-xs font-semibold">{u.name}</p>
                                <p className="truncate text-[11px] text-neutral-400">{u.email}</p>
                            </div>
                            <span className="shrink-0 rounded-full border font-medium text-prim border-prim/10 bg-prim/ px-2 py-0.5 text-[10px]">
                                {ROLE_LABELS[u.role] ?? u.role}
                            </span>
                        </div>
                        <div className="mt-3 border-t border-neutral-200 pt-2 px-3">
                            <p className=" text-[10px] text-neutral-400">
                                Ditambahkan {new Date(u.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                            </p>
                        </div>
                    </li>
                ))}
            </ul>

            <CreateCashierDialog key={open ? "open" : "closed"} open={open} onOpenChange={setOpen} />
        </div>
    )
}