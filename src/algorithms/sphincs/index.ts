import { loadDemoRow } from '../../utils/algoDataLoader'
import { normalizeSteps } from '../demoData'
import type { AlgorithmModule, Actor } from '../types'
import SphincsMatrix from './SphincsMatrix.vue'
import SphincsFormula from '../../components/Formula.vue'
import sphincsData from './data.json'

const conceptsArray = Object.values(sphincsData.concepts).map((concept) => ({
  name: concept.name,
  description: concept.explanation,
}))

export const sphincsModule: AlgorithmModule = {
  id: 'sphincs',
  name: 'SPHINCS+',
  description: '无状态哈希签名方案',
  quizFile: 'sphincs_test.txt',
  matrixComponent: SphincsMatrix,
  formulaComponent: SphincsFormula,
  getSteps: () => [
    ...normalizeSteps(sphincsData.steps.keygen),
    ...normalizeSteps(sphincsData.steps.sign),
    ...normalizeSteps(sphincsData.steps.verify),
  ],
  getConcepts: () => conceptsArray,
  async initActors(): Promise<Actor> {
    const { kp, sg, op } = await loadDemoRow('ui_sphincs_output.json')
    const aliceData = {
      n: kp.n || 16,
      h: kp.h || 66,
      d: kp.d || 22,
      fors_height: kp.fors_height || 6,
      fors_trees: kp.fors_trees || 33,
      w: kp.w || 16,
      keypair_cycles: kp.keypair_cycles || 0,
      sig_size: kp.sig_size || 0,
      pk_size: kp.pk_size || 0,
      sk_size: kp.sk_size || 0,
      public_key: kp.public_key || '',
      secret_key: kp.secret_key || '',
      wots_pk: kp.wots_pk || '',
      wots_pk_size: kp.wots_pk_size || 0,
      sign_cycles: sg.sign_cycles || 0,
      message: sg.message || 'Hello, world!',
      mlen: sg.mlen || 13,
      signed_message: sg.signed_message || '',
      sign_smlen: sg.sign_smlen || 0,
      sign_secret_key: sg.sign_secret_key || '',
    }

    const bobData = {
      verify_cycles: op.verify_cycles || 0,
      message_out: op.message_out || 'Hello, world!',
      mlen_out: op.mlen_out || 13,
      open_signed_message: op.open_signed_message || '',
      open_smlen: op.open_smlen || 0,
      open_public_key: op.open_public_key || '',
      result: op.result || 'success',
    }

    return {
      alice: aliceData,
      bob: bobData,
    }
  },
}
