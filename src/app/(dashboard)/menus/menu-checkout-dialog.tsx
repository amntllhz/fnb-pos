'use client'

import { Banknote, Wallet, Building2, QrCode, type LucideIcon } from 'lucide-react'
import { NumericFormat } from 'react-number-format'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel, FieldError } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@/components/ui/input-group'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import { cn } from 'cn'
import { formatRupiah } from '@/lib/format'
import { paymentMethodLabels } from '@/lib/constants'
import { PAYMENT_METHODS, type PaymentMethod } from '@/lib/order-schema'
import { useMenuCheckout } from './use-menu-checkout'
import { MenuCheckoutSuccess } from './menu-checkout-success'
import type { CartItem } from './use-menu-cart'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const paymentIcons: Record<PaymentMethod, LucideIcon> = {
    CASH: Banknote,
    EWALLET: Wallet,
    BANK_TRANSFER: Building2,
    QRIS: QrCode,
}

type Props = {
    open: boolean
    onOpenChange: (open: boolean) => void
    items: CartItem[]
    totalPrice: number
    onSuccess: () => void
    cashiers: { id: string; name: string }[]
    defaultCashierId: string
}

export function MenuCheckoutDialog({ open, onOpenChange, items, totalPrice, onSuccess, cashiers, defaultCashierId }: Props) {
    const checkout = useMenuCheckout({ items, totalPrice, onSuccess, defaultCashierId })
    const { isSubmitting, paymentMethod, amountPaid, fieldError, receipt, customerName, customerError, cashierId } = checkout

    function handleOpenChange(next: boolean) {
        if (isSubmitting) return // jangan tutup saat transaksi sedang diproses
        if (!next) checkout.reset()
        onOpenChange(next)
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className={cn(
                'space-y-1 transition-all duration-200',
                receipt ? 'lg:max-w-sm' : 'lg:max-w-2xl'
            )}>
                {receipt ? null : (
                    <DialogHeader>
                        <div className="flex items-center gap-2">
                            <svg className='size-4.5 text-prim' width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M22 10H2M11 14H6M2 8.2L2 15.8C2 16.9201 2 17.4802 2.21799 17.908C2.40973 18.2843 2.71569 18.5903 3.09202 18.782C3.51984 19 4.07989 19 5.2 19L18.8 19C19.9201 19 20.4802 19 20.908 18.782C21.2843 18.5903 21.5903 18.2843 21.782 17.908C22 17.4802 22 16.9201 22 15.8V8.2C22 7.0799 22 6.51984 21.782 6.09202C21.5903 5.7157 21.2843 5.40974 20.908 5.21799C20.4802 5 19.9201 5 18.8 5L5.2 5C4.0799 5 3.51984 5 3.09202 5.21799C2.7157 5.40973 2.40973 5.71569 2.21799 6.09202C2 6.51984 2 7.07989 2 8.2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <DialogTitle>Proses Pembayaran</DialogTitle>
                        </div>
                    </DialogHeader>
                )}

                {open && (receipt ? (
                    <MenuCheckoutSuccess receipt={receipt} onDone={() => handleOpenChange(false)} />
                ) : (
                    <>
                        <div className='grid lg:grid-cols-2 gap-4'>

                            {/* Order Summary */}
                            <div className="rounded-lg bg-muted/50 space-y-2">
                                <p className="text-xs font-medium text-neutral-400">Ringkasan Pesanan</p>
                                <div className="space-y-1 overflow-y-auto pr-2">
                                    {items.map((item) => (
                                        <div key={item.id} className="flex items-center justify-between text-xs">
                                            <span className="text-foreground truncate max-w-[60%]">
                                                {item.name}
                                                <span className="text-muted-foreground ml-1">×{item.qty}</span>
                                            </span>
                                            <span className="font-medium tabular-nums shrink-0">
                                                {formatRupiah(item.price * item.qty)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                                <Separator />
                                <div className="flex items-center justify-between bg-neutral-50 ring ring-neutral-200 ring-inset rounded-md py-1.5 px-2">
                                    <span className="text-xs text-muted-foreground">Total</span>
                                    <span className="text-sm text-prim font-bold">{formatRupiah(totalPrice)}</span>
                                </div>
                            </div>

                            <div className='flex flex-col space-y-4'>
                                {/* Nama customer: wajib */}
                                <Field>
                                    <FieldLabel className="text-xs text-neutral-400" htmlFor="customer-name">Nama Customer</FieldLabel>
                                    <InputGroup>
                                        <InputGroupInput
                                            id="customer-name"
                                            value={customerName}
                                            onChange={(e) => checkout.changeCustomerName(e.target.value)}
                                            placeholder="Nama pemesan"
                                            maxLength={50}
                                            aria-invalid={!!customerError}
                                            className="text-xs"
                                        />
                                    </InputGroup>
                                    {customerError && <FieldError className="text-[10px]">{customerError}</FieldError>}
                                </Field>

                                {/* Kasir yang bertugas */}
                                <Field>
                                    <FieldLabel className="text-xs text-neutral-400">Kasir</FieldLabel>
                                    <Select value={cashierId} onValueChange={checkout.changeCashierId}>
                                        <SelectTrigger size="sm" className="w-full text-xs">
                                            <SelectValue placeholder="Pilih kasir" />
                                        </SelectTrigger>
                                        <SelectContent position='popper' className='p-1'>
                                            {cashiers.map((c) => (
                                                <SelectItem key={c.id} value={c.id} className="text-xs">{c.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </Field>

                                {/* Metode pembayaran */}
                                <Field>
                                    <FieldLabel className="text-xs text-neutral-400">Metode Pembayaran</FieldLabel>
                                    <div className="grid grid-cols-4 gap-1.5">
                                        {PAYMENT_METHODS.map((method) => {
                                            const Icon = paymentIcons[method]
                                            return (
                                                <button
                                                    key={method}
                                                    type="button"
                                                    onClick={() => checkout.selectPaymentMethod(method)}
                                                    aria-pressed={paymentMethod === method}
                                                    className={cn(
                                                        'flex flex-col items-center gap-1 rounded-lg border p-2.5 text-[10px] font-medium transition-all duration-150',
                                                        paymentMethod === method
                                                            ? 'border-prim bg-prim/5 text-prim'
                                                            : 'border-border text-muted-foreground hover:border-prim/40 hover:text-foreground'
                                                    )}
                                                >
                                                    <Icon className="size-4" />
                                                    {paymentMethodLabels[method]}
                                                </button>
                                            )
                                        })}
                                    </div>
                                </Field>

                                {/* Cash Amount Input: hanya untuk CASH */}
                                {paymentMethod === 'CASH' && (
                                    <Field>
                                        <FieldLabel className="text-xs text-neutral-400" htmlFor="amount-paid">
                                            Uang Diterima
                                        </FieldLabel>
                                        <InputGroup>
                                            <InputGroupAddon>
                                                <InputGroupText className="text-neutral-400">Rp</InputGroupText>
                                            </InputGroupAddon>
                                            <NumericFormat
                                                customInput={InputGroupInput}
                                                id="amount-paid"
                                                thousandSeparator="."
                                                decimalSeparator=","
                                                allowNegative={false}
                                                value={amountPaid}
                                                onValueChange={(values) => checkout.changeAmountPaid(values.floatValue)}
                                                placeholder="0"
                                                aria-invalid={!!fieldError}
                                                className="text-xs"
                                            />
                                        </InputGroup>

                                        <div className="flex flex-wrap gap-1.5">
                                            {[totalPrice, ...[10000, 20000, 50000, 100000].filter((n) => n > totalPrice)].map((amount, i) => (
                                                <Button
                                                    key={amount}
                                                    type="button"
                                                    variant="outline"
                                                    size="xs"
                                                    className="text-[10px]"
                                                    onClick={() => checkout.changeAmountPaid(amount)}
                                                >
                                                    {i === 0 ? 'Uang Pas' : formatRupiah(amount)}
                                                </Button>
                                            ))}
                                        </div>

                                        {fieldError && <FieldError className="text-[10px]">{fieldError}</FieldError>}
                                        {amountPaid !== undefined && amountPaid >= totalPrice && (
                                            <p className="text-[10px] text-muted-foreground">
                                                Kembalian:{' '}
                                                <span className="font-semibold text-green-600">
                                                    {formatRupiah(amountPaid - totalPrice)}
                                                </span>
                                            </p>
                                        )}
                                    </Field>
                                )}

                            </div>

                        </div>
                        <DialogFooter className="-mx-4 -mb-4 mt-2">
                            <Button
                                type="button"
                                className="flex-1 bg-prim hover:bg-prim-dark text-white text-xs font-semibold"
                                disabled={isSubmitting || items.length === 0}
                                onClick={checkout.handleSubmit}
                            >
                                {isSubmitting ? (
                                    <>
                                        <Spinner className="mr-1.5 size-3.5" />
                                        Memproses...
                                    </>
                                ) : (
                                    "Proses Transaksi"
                                )}
                            </Button>
                        </DialogFooter>
                    </>
                ))}
            </DialogContent>
        </Dialog>
    )
}