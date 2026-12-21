const BR_DATE_TIME = /^(\d{2})\/(\d{2})\/(\d{4})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/

/**
 * Lê uma data vinda da API. Vários Resources do backend formatam datas como
 * "dd/mm/aaaa hh:mm:ss" (ex.: OrderResource::created_at), que `new Date()` não
 * entende; outros mandam ISO 8601. Devolve null quando não dá para ler.
 * A data brasileira é interpretada no fuso local, como o backend a formatou.
 */
export function parseApiDate(value: string | number | Date | null | undefined): Date | null {
  if (value === null || value === undefined || value === '') return null
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value

  if (typeof value === 'string') {
    const match = BR_DATE_TIME.exec(value.trim())
    if (match) {
      const [, day, month, year, hour = '0', minute = '0', second = '0'] = match
      const date = new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second))
      // Rejeita datas que o construtor "corrige" (ex.: 31/02 vira 03/03).
      if (date.getDate() !== Number(day) || date.getMonth() !== Number(month) - 1) return null
      return date
    }
  }

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}
