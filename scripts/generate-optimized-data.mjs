import { readFileSync, writeFileSync } from 'node:fs'

const data = new URL('../public/data/', import.meta.url)
const names = ['kyber', 'hqc', 'dilithium', 'mayo', 'sphincs', 'uov', 'xmss', 'falcon', 'ntru']
const metrics = {
  keypair: [
    'pk_size',
    'sk_size',
    'sig_size',
    'keypair_time_us',
    'keygen_time_sec',
    'keypair_cycles',
  ],
  encapsulation: ['enc_ct_size', 'enc_time_us'],
  decapsulation: ['dec_time_us'],
  signature: ['sig_size', 'sig_time_us', 'sign_time_us', 'verify_time_us'],
  sign: ['sign_time_us', 'sign_time_sec', 'sign_cycles'],
  open: ['open_time_us', 'open_time_sec', 'verify_cycles'],
}

function select(section, fields, indexed) {
  return Object.fromEntries(
    Object.entries(section).filter(([key]) => fields.includes(key) || indexed?.test(key)),
  )
}

function summarize(row) {
  const result = { version: row.version }
  for (const [section, fields] of Object.entries(metrics)) {
    if (row[section]) result[section] = select(row[section], fields)
  }
  return result
}

function mayoDemo({ version, keypair, sign, open }) {
  // Keep indexed keys verbatim so the demo retains its seeded fallbacks.
  return {
    version,
    keypair: select(
      keypair,
      ['keypair_P1', 'keypair_P2', 'keypair_P3', 'keypair_public_key', 'keypair_secret_key'],
      /^O\[\d+\]\[\d+\]$/,
    ),
    sign: select(sign, ['message', 'sign_sig', 'sign_salt'], /^(sign_t|s)\[\d+\]$/),
    open: select(
      open,
      ['message_out', 'open_signed_message', 'open_public_key'],
      /^(O\[\d+\]\[\d+\]|(open_t|open_y|s)\[\d+\])$/,
    ),
  }
}

function write(file, value) {
  const json = JSON.stringify(value) + '\n'
  writeFileSync(new URL(file, data), json)
  console.log(file, Buffer.byteLength(json), 'bytes')
}

const summary = {}
for (const name of names) {
  const rows = JSON.parse(readFileSync(new URL(`ui_${name}_output.json`, data), 'utf8'))
  if (!Array.isArray(rows) || !rows.length) throw new Error('Missing versions for ' + name)
  summary[name] = rows.map(summarize)
  if (name === 'uov') {
    const { version, keypair, sign, open } = rows[0]
    write('ui_uov_demo.json', [{ version, keypair, sign, open }])
  }
  if (name === 'mayo') write('ui_mayo_demo.json', [mayoDemo(rows[0])])
}
write('ui_comparison_summary.json', summary)
