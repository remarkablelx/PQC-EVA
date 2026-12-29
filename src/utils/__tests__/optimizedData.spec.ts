import { readFileSync, statSync } from 'node:fs'
import { afterEach, expect, it, vi } from 'vitest'
import { comparisonStats, type ComparisonSummary } from '../comparisonStats'

const names = ['kyber', 'hqc', 'dilithium', 'mayo', 'sphincs', 'uov', 'xmss', 'falcon', 'ntru']
const file = (key: string) => `public/data/ui_${key}.json`
const read = (key: string) => JSON.parse(readFileSync(file(key), 'utf8'))
const size = (key: string) => statSync(file(key)).size

afterEach(() => vi.unstubAllGlobals())

it('preserves every version, default, raw metric and globally normalized score', () => {
  const original: ComparisonSummary = Object.fromEntries(
    names.map((name) => [name, read(name + '_output')]),
  )
  const summary: ComparisonSummary = read('comparison_summary')
  expect(size('comparison_summary')).toBeLessThan(10_000)
  expect(Object.keys(summary)).toEqual(names)
  const expected = comparisonStats(original)
  const actual = comparisonStats(summary)
  for (const [index, group] of expected.entries()) {
    expect(actual[index]?.name).toBe(group.name)
    expect(actual[index]?.defaultVersion).toBe(group.defaultVersion)
    expect(actual[index]?.type).toBe(group.type)
    expect(actual[index]?.versions).toHaveLength(group.versions.length)
    group.versions.forEach((row, i) => {
      expect(actual[index]?.versions[i], group.name + ' ' + row.version).toStrictEqual(row)
    })
  }
})

it.each(['uov', 'mayo'])(
  'keeps all %s actor inputs with a single smaller version',
  async (name) => {
    const raw = read(name + '_output')
    const demo = read(name + '_demo')
    expect(demo).toHaveLength(1)
    expect(demo[0].version).toBe(raw[0].version)
    expect(size(name + '_demo')).toBeLessThan(size(name + '_output') / 10)
    for (const section of ['keypair', 'sign', 'open']) {
      expect(raw[0][section]).toMatchObject(demo[0][section])
    }

    async function init(rows: unknown[]) {
      vi.resetModules()
      const fetch = vi.fn(async () => Response.json(rows))
      vi.stubGlobal('fetch', fetch)
      const module =
        name === 'uov'
          ? (await import('../../algorithms/uov')).uovModule
          : (await import('../../algorithms/mayo')).mayoModule
      const actor = await module.initActors(42)
      expect(fetch).toHaveBeenCalledWith(
        import.meta.env.BASE_URL + 'data/ui_' + name + '_demo.json',
      )
      expect(fetch).toHaveBeenCalledTimes(1)
      return actor
    }

    expect(await init(demo)).toStrictEqual(await init([raw[0]]))
  },
)

it('defers actor requests until the matrix view needs them', async () => {
  const { createPinia, setActivePinia } = await import('pinia')
  const { useAlgoStore } = await import('../../stores/algorithmStore')
  setActivePinia(createPinia())
  const fetch = vi.fn(async () => Response.json(read('kyber_output')))
  vi.stubGlobal('fetch', fetch)
  const store = useAlgoStore()
  store.currentAlgo = 'uov'
  store.currentAlgo = 'kyber'
  await new Promise(resolve => setTimeout(resolve, 0))
  expect(fetch).not.toHaveBeenCalled()
  await store.ensureDemo()
  expect(fetch).toHaveBeenCalledTimes(1)
  expect(store.loadError).toBeNull()
  store.nextStep()
  await store.ensureDemo()
  expect(store.currentStepIndex).toBe(1)
})
