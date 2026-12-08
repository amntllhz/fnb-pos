/** Halaman utama tiap role: kasir langsung ke POS, owner ke ringkasan. */
export const homePathFor = (role?: string | null) => (role === "KASIR" ? "/menus" : "/overview")