import { startTransition, useActionState, useEffect, useState } from "react"
import { createCashier } from "@/lib/actions/cashier"
import { toast } from "sonner"

type FieldErrors = { name?: string; email?: string; password?: string }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function useCashierCreateForm(onOpenChange: (open: boolean) => void) {
    const [state, formAction, isPending] = useActionState(createCashier, { error: null, success: false })
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
    // dikontrol lewat state biar isi form gak kehapus waktu server nolak (misal email sudah dipakai)
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")

    useEffect(() => {
        if (state.success) {
            toast.success("Berhasil menambahkan", {
                description: "Kasir baru telah ditambahkan ke daftar",
                icon:
                    <svg className="size-4 text-green-500" width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" >
                        <path d="M7.5 12L10.5 15L16.5 9M7.8 21H16.2C17.8802 21 18.7202 21 19.362 20.673C19.9265 20.3854 20.3854 19.9265 20.673 19.362C21 18.7202 21 17.8802 21 16.2V7.8C21 6.11984 21 5.27976 20.673 4.63803C20.3854 4.07354 19.9265 3.6146 19.362 3.32698C18.7202 3 17.8802 3 16.2 3H7.8C6.11984 3 5.27976 3 4.63803 3.32698C4.07354 3.6146 3.6146 4.07354 3.32698 4.63803C3 5.27976 3 6.11984 3 7.8V16.2C3 17.8802 3 18.7202 3.32698 19.362C3.6146 19.9265 4.07354 20.3854 4.63803 20.673C5.27976 21 6.11984 21 7.8 21Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>

            })
            onOpenChange(false)
        }
    }, [state.success, onOpenChange])

    // error dari server (login, hak akses, email dobel, dll) ditampilin lewat toast
    useEffect(() => {
        if (state.error) toast.error(state.error)
    }, [state])

    function handleSubmit(formData: FormData) {
        const errors: FieldErrors = {}
        if (!name.trim()) errors.name = 'Nama wajib diisi'
        if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Email tidak valid'
        if (password.length < 8) errors.password = 'Password minimal 8 karakter'
        setFieldErrors(errors)
        if (Object.keys(errors).length > 0) return

        startTransition(() => {
            formAction(formData)
        })
    }

    return {
        handleSubmit, fieldErrors, isPending, state,
        name, setName, email, setEmail, password, setPassword,
    }
}