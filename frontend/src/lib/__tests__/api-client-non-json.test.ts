import apiClient from '@/lib/api-client'

describe('apiClient com resposta não-JSON', () => {
  const originalFetch = global.fetch

  afterEach(() => {
    global.fetch = originalFetch
  })

  it('converte página HTML de 502 do nginx em ApiError legível', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 502,
      headers: new Headers({ 'content-type': 'text/html' }),
      json: () => Promise.reject(new SyntaxError("Unexpected token '<', \"<html> <h\"... is not valid JSON")),
    }) as unknown as typeof fetch

    await expect(apiClient.get('/api/loyalty/rewards')).rejects.toMatchObject({
      success: false,
      status: 502,
      message: 'Servidor temporariamente indisponível. Tente novamente em instantes.',
    })
  })
})
