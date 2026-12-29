import { loadDemoRow } from '../../utils/algoDataLoader'
import { normalizeSteps } from '../demoData'
import type { AlgorithmModule, Actor } from '../types'
import XmssMatrix from './XmssMatrix.vue'
import XmssFormula from '../../components/Formula.vue'
import xmssData from './data.json'

const conceptsArray = Object.values(xmssData.concepts).map((concept) => ({
  name: concept.name,
  description: concept.explanation,
}))

export const xmssModule: AlgorithmModule = {
  id: 'xmss',
  name: 'XMSS (Stateful)',
  description: '扩展Merkle签名方案 (RFC 8391)',
  quizFile: 'xmss_test.txt',
  matrixComponent: XmssMatrix,
  formulaComponent: XmssFormula,
  getSteps: () => [
    ...normalizeSteps(xmssData.steps.keygen),
    ...normalizeSteps(xmssData.steps.sign),
    ...normalizeSteps(xmssData.steps.verify),
  ],
  getConcepts: () => conceptsArray,
  async initActors(): Promise<Actor> {
    const { kp, sg, op } = await loadDemoRow('ui_xmss_output.json')
    const aliceData = {
      pk_size: kp.pk_size || 0,
      sk_size: kp.sk_size || 0,
      keygen_time_sec: kp.keygen_time_sec || 0,
      public_key: kp.public_key || '',
      secret_key: kp.secret_key || '',
      sig_size: kp.sig_size || 0,
      sign_time_sec: sg.sign_time_sec || 0,
      message: sg.message || 'Hello, world!',
      mlen: sg.mlen || 13,
      sign_smlen: sg.sign_smlen || 0,
      signed_message: sg.signed_message || '',
      sign_secret_key: sg.sign_secret_key || '',
    }

    const bobData = {
      open_time_sec: op.open_time_sec || 0,
      message_out: op.message_out || 'Hello, world!',
      mlen_out: op.mlen_out || 13,
      open_smlen: op.open_smlen || 0,
      open_signed_message: op.open_signed_message || '',
      open_public_key: op.open_public_key || '',
      result: op.result || '验签成功',
    }

    return {
      alice: aliceData,
      bob: bobData,
    }
  },
}
