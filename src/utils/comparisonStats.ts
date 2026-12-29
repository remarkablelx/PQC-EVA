import type { AlgoStat, AlgoVersion } from '../data/algoStats'

type Size = number | string
interface RawVersion {
  version: string
  keypair: {
    pk_size: Size
    sk_size: Size
    sig_size?: Size
    keypair_time_us?: number
    keygen_time_sec?: number
    keypair_cycles?: number
  }
  encapsulation?: { enc_ct_size?: Size; enc_time_us?: number }
  decapsulation?: { dec_time_us?: number }
  signature?: {
    sig_size?: Size
    sig_time_us?: number
    sign_time_us?: number
    verify_time_us?: number
  }
  sign?: { sign_time_us?: number; sign_time_sec?: number; sign_cycles?: number }
  open?: { open_time_us?: number; open_time_sec?: number; verify_cycles?: number }
}

export type ComparisonSummary = Record<string, RawVersion[]>

function size(value: Size) {
  return typeof value === 'number' ? value : parseInt(value.replace(/B/g, '')) || 0
}

function time(us?: number, seconds?: number, cycles?: number) {
  if (us !== undefined) return typeof us === 'number' ? us : 0
  if (seconds !== undefined) return typeof seconds === 'number' ? seconds * 1e6 : 0
  return typeof cycles === 'number' ? cycles * 1e-3 : 0
}

function metrics(row: RawVersion) {
  const { keypair, encapsulation, decapsulation, signature, sign, open } = row
  return {
    publicKeySize: size(keypair.pk_size),
    secretKeySize: size(keypair.sk_size),
    productSize: size(encapsulation?.enc_ct_size || keypair.sig_size || signature?.sig_size || 0),
    keyGenTime: time(keypair.keypair_time_us, keypair.keygen_time_sec, keypair.keypair_cycles),
    signEncapTime: time(
      encapsulation?.enc_time_us ??
        signature?.sig_time_us ??
        signature?.sign_time_us ??
        sign?.sign_time_us,
      sign?.sign_time_sec,
      sign?.sign_cycles,
    ),
    verifyDecapTime: time(
      decapsulation?.dec_time_us ?? signature?.verify_time_us ?? open?.open_time_us,
      open?.open_time_sec,
      open?.verify_cycles,
    ),
  }
}

export function comparisonStats(summary: ComparisonSummary): AlgoStat[] {
  const groups = Object.entries(summary).map(([name, rows]) => ({
    name,
    versions: rows.map((row) => ({ version: row.version, values: metrics(row) })),
  }))
  const all = groups.flatMap((group) => group.versions)
  type Metric = keyof AlgoVersion['rawData']
  const maximum = (key: Metric) => Math.max(0, ...all.map((row) => row.values[key]))
  const maxima = {
    publicKeySize: maximum('publicKeySize'),
    secretKeySize: maximum('secretKeySize'),
    productSize: maximum('productSize'),
    keyGenTime: maximum('keyGenTime'),
    signEncapTime: maximum('signEncapTime'),
    verifyDecapTime: maximum('verifyDecapTime'),
  }

  return groups.map(({ name, versions }) => ({
    name,
    fullName: name.charAt(0).toUpperCase() + name.slice(1),
    type: ['kyber', 'hqc', 'ntru'].includes(name) ? 'encryption' : 'signature',
    defaultVersion: versions[1]?.version || versions[0]?.version || '',
    versions: versions.map(({ version, values }) => {
      // Normalize before converting microseconds to display units.
      function score(key: Metric) {
        const max = maxima[key]
        if (max <= 0) return 0.5
        return Math.max(0.01, Math.min(0.99, 1 - Math.log1p(values[key]) / Math.log1p(max)))
      }
      return {
        version,
        stats: {
          publicKeySize: score('publicKeySize'),
          secretKeySize: score('secretKeySize'),
          productSize: score('productSize'),
          signEncapSpeed: score('signEncapTime'),
          verifyDecapSpeed: score('verifyDecapTime'),
          keyGenSpeed: score('keyGenTime'),
        },
        rawData: {
          ...values,
          keyGenTime: values.keyGenTime / 1000,
          signEncapTime: values.signEncapTime / 1000,
          verifyDecapTime: values.verifyDecapTime / 1000,
        },
      }
    }),
  }))
}
