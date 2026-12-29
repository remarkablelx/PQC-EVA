import { loadDemoRow } from '../../utils/algoDataLoader'
import { normalizeSteps, extractData } from '../demoData'
import type { AlgorithmModule, Actor } from '../types'
import { generateData } from '../utils'
import HQCMatrix from './HQCMatrix.vue'
import HQCFormula from '../../components/Formula.vue'
import hqcData from './data.json'

const conceptsArray = Object.values(hqcData.concepts).map((concept) => ({
  name: concept.name,
  description: concept.explanation,
}))

const PARAM_N1 = 46
const PARAM_N2 = 384

export const hqcModule: AlgorithmModule = {
  id: 'hqc',
  name: 'HQC',
  description: '基于纠错码的密钥封装机制，抗量子计算攻击。',
  quizFile: 'hqc_test.txt',
  matrixComponent: HQCMatrix,
  formulaComponent: HQCFormula,
  getSteps: () => [
    ...normalizeSteps(hqcData.steps.keygen),
    ...normalizeSteps(hqcData.steps.encaps),
    ...normalizeSteps(hqcData.steps.decaps),
  ],
  getConcepts: () => conceptsArray,
  async initActors(seed: number): Promise<Actor> {
    const { kp } = await loadDemoRow('ui_hqc_output.json')
    const aliceData = {
      seed: generateData(1, 1, 'uniform', seed),
      x: generateData(PARAM_N1, 1, 'noise', seed),
      y: generateData(PARAM_N1, 1, 'noise', seed + 1),
      e: generateData(PARAM_N1, 1, 'noise', seed + 2),
      G: generateData(PARAM_N2, PARAM_N1, 'uniform', seed),
      h: extractData(kp, 'public_key', PARAM_N1),
      m_prime: generateData(64, 1, 'msg', seed),
    }

    const bobData = {
      m: generateData(64, 1, 'msg', seed),
      v: generateData(PARAM_N1, 1, 'noise', seed + 3),
      e1: generateData(PARAM_N1, 1, 'noise', seed + 4),
      e2: generateData(PARAM_N1, 1, 'noise', seed + 5),
      u: generateData(PARAM_N2, 1, 'uniform', seed),
    }

    return {
      alice: aliceData,
      bob: bobData,
    }
  },
}
