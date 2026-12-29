import { loadDemoRow } from '../../utils/algoDataLoader'
import { normalizeSteps } from '../demoData'
import type { AlgorithmModule, Actor } from '../types'
import UovMatrix from './UovMatrix.vue'
import UovFormula from '../../components/Formula.vue'
import uovData from './data.json'

const conceptsArray = Object.values(uovData.concepts).map((concept) => ({
  name: concept.name,
  description: concept.explanation,
}))

export const uovModule: AlgorithmModule = {
  id: 'uov',
  name: 'UOV',
  description: 'Unbalanced Oil and Vinegar 多变量签名',
  quizFile: 'uov_test.txt',
  matrixComponent: UovMatrix,
  formulaComponent: UovFormula,
  getSteps: () => [
    ...normalizeSteps(uovData.steps.keygen),
    ...normalizeSteps(uovData.steps.sign),
    ...normalizeSteps(uovData.steps.verify),
  ],
  getConcepts: () => conceptsArray,
  async initActors(): Promise<Actor> {
    const { kp, sg, op } = await loadDemoRow('ui_uov_demo.json')
    const aliceData = {
      pk_size: kp.pk_size || 0,
      sk_size: kp.sk_size || 0,
      sig_size: kp.sig_size || 0,
      keypair_time_us: kp.keypair_time_us || 0,
      public_key: kp.public_key || '',
      secret_key: kp.secret_key || '',
      sign_time_us: sg.sign_time_us || 0,
      message: sg.message || 'Hello, world!',
      mlen: sg.mlen || 14,
      sign_smlen: sg.sign_smlen || 0,
      signed_message: sg.signed_message || '',
      sign_secret_key: sg.sign_secret_key || '',
    }

    const bobData = {
      open_time_us: op.open_time_us || 0,
      message_out: op.message_out || 'Hello, world!',
      mlen_out: op.mlen_out || 14,
      open_smlen: op.open_smlen || 0,
      open_signed_message: op.open_signed_message || '',
      open_public_key: op.open_public_key || '',
    }

    return {
      alice: aliceData,
      bob: bobData,
    }
  },
}
