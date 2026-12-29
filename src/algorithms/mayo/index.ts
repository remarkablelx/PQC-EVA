import { loadDemoRow } from '../../utils/algoDataLoader'
import { normalizeSteps, extractData } from '../demoData'
import type { AlgorithmModule, Actor } from '../types'
import { generateData } from '../utils'
import MayoMatrix from './MayoMatrix.vue'
import MayoFormula from '../../components/Formula.vue'
import mayoData from './data.json'

const conceptsArray = Object.values(mayoData.concepts).map((concept) => ({
  name: concept.name,
  description: concept.explanation,
}))

export const mayoModule: AlgorithmModule = {
  id: 'mayo',
  name: 'Mayo',
  description: '基于多变量多项式的后量子数字签名算法',
  quizFile: 'mayo_test.txt',
  matrixComponent: MayoMatrix,
  formulaComponent: MayoFormula,
  getSteps: () => [
    ...normalizeSteps(mayoData.steps.keygen),
    ...normalizeSteps(mayoData.steps.sign),
    ...normalizeSteps(mayoData.steps.verify),
  ],
  getConcepts: () => conceptsArray,
  async initActors(seed: number): Promise<Actor> {
    const { kp, sg, op } = await loadDemoRow('ui_mayo_demo.json')
    const aliceData = {
      O: extractData(kp, 'O', 84, 18) || generateData(84, 18, 'uniform', seed),
      P1: kp.keypair_P1 || '',
      P2: kp.keypair_P2 || '',
      P3: kp.keypair_P3 || '',
      publicKey: kp.keypair_public_key || '',
      secretKey: kp.keypair_secret_key || '',
      message: sg.message || 'Hello, world!',
      sign_t: extractData(sg, 'sign_t', 64) || generateData(64, 1, 'uniform', seed + 4),
      s: extractData(sg, 's', 9) || generateData(9, 64, 'uniform', seed + 5),
      sign_sig: sg.sign_sig || '',
      sign_salt: sg.sign_salt || '',
    }

    const bobData = {
      O: extractData(op, 'O', 84, 18) || generateData(84, 18, 'uniform', seed),
      message_out: op.message_out || 'Hello, world!',
      open_signed_message: op.open_signed_message || '',
      open_public_key: op.open_public_key || '',
      open_t: extractData(op, 'open_t', 64) || generateData(64, 1, 'uniform', seed + 4),
      open_y: extractData(op, 'open_y', 64) || generateData(64, 1, 'uniform', seed + 5),
      s: extractData(op, 's', 9) || generateData(9, 64, 'uniform', seed + 6),
    }

    return {
      alice: aliceData,
      bob: bobData,
    }
  },
}
