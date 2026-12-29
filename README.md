# PQC-EVA

**Post-Quantum Cryptography Exploratory Visualization Analysis**

交互式后量子计算密码可视分析系统。纯前端 SPA，无需后端服务。

## 覆盖算法

| 类别 | 算法 |
|---|---|
| 格密码 | Kyber (ML-KEM), Dilithium (ML-DSA), Falcon, NTRU |
| 多变量密码 | UOV, Mayo |
| 编码密码 | HQC |
| 安全哈希 | XMSS, SPHINCS+ |

## 功能模块

- **Matrix 可视化** — 基于 D3.js 的算法步骤矩阵动画展示
- **算法对比** — ECharts 雷达图多算法/多维度对比
- **交互式演示** — 逐步演示算法各阶段的密钥/密文数据流
- **真实数据** — 各算法实际运行参数与性能数据
- **推荐向导** — 根据安全需求自动推荐算法
- **知识测验** — 内置算法知识问答

## 技术栈

Vue 3, TypeScript, Vite, Pinia, Vue Router, D3.js, ECharts, GSAP, Tailwind CSS, KaTeX

## 快速开始

使用 Node.js 20.19+（20.x）或 22.12 及以上版本。建议使用与部署工作流一致的 Node.js 22 最新补丁版本。在仓库根目录执行以下命令。

```sh
npm ci --no-audit --no-fund
npm run dev
```

打开终端给出的 `/PQC-EVA/` 地址。仓库已包含派生数据，首次运行无需额外生成。

## 验证与构建

```sh
npm test
npm run type-check
npm run build
npm run preview
```

`npm run build` 并行执行类型检查和 Vite 构建，输出到 `dist/`。`npm run lint` 会自动修复文件，只检查时可使用 `npx eslint src/utils scripts/generate-optimized-data.mjs`。

## 数据更新

原始数据保存在 `public/data/ui_*_output.json`。更新原始文件或演示字段后，在提交前运行以下命令，并将三个生成文件与源数据一起提交。

```sh
node scripts/generate-optimized-data.mjs
npm test
```

生成脚本仅使用 Node.js 内置模块，按原始版本顺序写入 `public/data/`。

| 文件 | 用途 |
|---|---|
| `ui_comparison_summary.json` | 对比页一次读取九个算法的尺寸和耗时，按全部版本的最大值计算雷达分数 |
| `ui_uov_demo.json`、`ui_mayo_demo.json` | 演示页只加载第一组参数所需的字段 |

真实数据页按所选算法加载原始文件，保留全部版本。相同 URL 的并发请求共享一个 Promise，成功后在当前页面会话内复用，失败后可重试。更新本地数据后可刷新页面清空内存缓存。

## GitHub Pages 部署

在仓库 **Settings → Pages → Build and deployment** 中将 Source 设置为 **GitHub Actions**。推送到 `main` 后，[deploy.yml](.github/workflows/deploy.yml) 使用 Node.js 22 执行 `npm ci` 和 `npm run build`，上传并部署 `dist/`。可在 Actions 中查看部署状态和站点链接。

当前 Vite `base` 为 `/PQC-EVA/`。若部署到其他仓库名或自定义根域名，请同步调整 [vite.config.ts](vite.config.ts) 的 `base`。工作流直接使用已提交的数据文件，无需提交 `node_modules/` 或 `dist/`。

## 许可证

[MIT](LICENSE) © 2026 remarkablelx
