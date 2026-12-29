const requests = new Map<string, Promise<unknown>>()

export function fetchJsonCached<T>(url: string): Promise<T> {
  const cached = requests.get(url)
  if (cached) return cached as Promise<T>

  const request = fetch(url)
    .then((response) => {
      if (!response.ok) throw new Error(`${url}: HTTP ${response.status} ${response.statusText}`)
      return response.json() as Promise<T>
    })
    .catch((error) => {
      requests.delete(url)
      throw error
    })
  requests.set(url, request)
  return request
}

type Section = Record<string, unknown>
type DemoRow = { keypair: Section; sign?: Section; open?: Section; encapsulation?: Section }

export async function loadDemoRow(file: string) {
  const rows = await fetchJsonCached<DemoRow[]>(`${import.meta.env.BASE_URL}data/${file}`)
  const row = rows[0]
  return {
    kp: row?.keypair ?? {},
    sg: row?.sign ?? {},
    op: row?.open ?? {},
    encaps: row?.encapsulation ?? {},
  }
}
