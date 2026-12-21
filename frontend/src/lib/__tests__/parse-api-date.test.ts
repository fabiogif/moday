import { parseApiDate } from '../parse-api-date'

describe('parseApiDate', () => {
  it('lê o formato brasileiro que o OrderResource devolve', () => {
    const date = parseApiDate('18/12/2026 11:05:30')
    expect(date).not.toBeNull()
    expect([date!.getFullYear(), date!.getMonth(), date!.getDate()]).toEqual([2026, 11, 18])
    expect([date!.getHours(), date!.getMinutes(), date!.getSeconds()]).toEqual([11, 5, 30])
  })

  it('lê data brasileira sem segundos ou sem horário', () => {
    expect(parseApiDate('01/02/2026 09:30')?.getMinutes()).toBe(30)
    expect(parseApiDate('01/02/2026')?.getMonth()).toBe(1)
  })

  it('continua lendo ISO 8601', () => {
    expect(parseApiDate('2026-12-18T14:00:00.000000Z')?.toISOString()).toBe('2026-12-18T14:00:00.000Z')
  })

  it('devolve null para valor vazio ou inválido', () => {
    expect(parseApiDate(null)).toBeNull()
    expect(parseApiDate('')).toBeNull()
    expect(parseApiDate('não é data')).toBeNull()
    expect(parseApiDate('31/02/2026 10:00:00')).toBeNull()
  })
})

describe('por que o parser existe', () => {
  it('new Date() não entende o formato que o OrderResource devolve (PDV mostrava "Invalid Date")', () => {
    expect(Number.isNaN(new Date('18/12/2026 11:05:30').getTime())).toBe(true)
    expect(parseApiDate('18/12/2026 11:05:30')).not.toBeNull()
  })
})
