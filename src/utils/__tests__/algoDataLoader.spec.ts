import { afterEach, expect, it, vi } from 'vitest'
import { fetchJsonCached } from '../algoDataLoader'

afterEach(() => vi.unstubAllGlobals())

it('shares in-flight requests and reuses parsed JSON by URL', async () => {
  const fetch = vi.fn(async () => Response.json({ version: 'v1' }))
  vi.stubGlobal('fetch', fetch)
  const first = fetchJsonCached('/first')
  expect(fetchJsonCached('/first')).toBe(first)
  const result = await first
  expect(result).toEqual({ version: 'v1' })
  expect(await fetchJsonCached('/first')).toBe(result)
  expect(fetch).toHaveBeenCalledTimes(1)
  await fetchJsonCached('/second')
  expect(fetch).toHaveBeenCalledTimes(2)
})

it.each([
  ['http', async () => new Response('{}', { status: 503 }), /503/],
  ['parse', async () => new Response('{'), SyntaxError],
  ['network', () => Promise.reject(new Error('offline')), /offline/],
] as const)('evicts failed %s requests', async (url, failure, error) => {
  const fetch = vi
    .fn()
    .mockImplementationOnce(failure)
    .mockResolvedValueOnce(Response.json([1]))
  vi.stubGlobal('fetch', fetch)
  await expect(fetchJsonCached(url)).rejects.toThrow(error)
  await expect(fetchJsonCached(url)).resolves.toEqual([1])
  expect(fetch).toHaveBeenCalledTimes(2)
})
