# zhucebuniao.github.io

基于 **Astro 5** 与原生 **TypeScript** 构建的极简深空交互实验站点，零客户端框架，自动通过 GitHub Actions 部署于 GitHub Pages。

🌐 **线上地址**：[https://zhucebuniao.github.io](https://zhucebuniao.github.io)

## ✨ 页面与体验

* **`/` · 深空 3D 魔方**
  * 实时 `<canvas>` 3×3 立体魔方，支持自动打乱与复原循环、指针拖拽惯性交互及材质光影渲染。
  * 点击魔方或复原完成后触发碎裂过渡与 Web Audio 音效，直达 `/2048/`。
* **`/2048/` · 深空 2048**
  * 支持移动端触控滑动与桌面键盘操作，提供撤销、本地存档与可切换的 **Expectimax 自动寻路 AI**。
* **`/calendar/` · 手撕老黄历**
  * 还原传统单色招贴纸挂历排版（农历、干支、节气、十二时辰吉凶、宜忌、对联、潮汐等）。
  * **拟真撕纸力学**：未撕端锚定顶边、不可逆锯齿裂口续撕、撕满即断、顶部实时残茬与卷曲纸屑累积（偶尔末端撕偏留大角）。
  * **薄纸光影与声学反馈**：静置微透底、动态折痕高光阴影、双面透墨飘落翻转，以及随撕裂速率实时变化的连续 Web Audio 撕纸声与触觉微震。

## 📁 项目结构

```text
├── .github/workflows/deploy.yml  # GitHub Pages 自动构建与部署工作流
├── public/
│   ├── .nojekyll                 # 禁用 GitHub 默认 Jekyll 构建
│   └── assets/images/            # 静态图片资源
├── src/
│   ├── layouts/
│   │   └── BaseLayout.astro      # 极简深空页面外壳
│   ├── pages/
│   │   ├── index.astro           # `/` 深空 3D 魔方首页
│   │   ├── 2048.astro            # `/2048/` 深空 2048 小游戏
│   │   └── calendar.astro        # `/calendar/` 手撕老黄历
│   ├── scripts/
│   │   ├── cube.ts               # 3D 透视魔方渲染、打乱/复原与碎裂动效
│   │   ├── game2048.ts           # 2048 引擎、触控物理与 Expectimax AI
│   │   └── calendar.ts           # 老黄历数据引擎、拟真撕纸物理与连续 Web Audio 合成
│   └── styles/
│       ├── cube.css              # 魔方页面样式
│       ├── game2048.css          # 2048 棋盘与动画样式
│       └── calendar.css          # 老黄历纸质、锯齿阴影与双面透墨样式
├── astro.config.mjs              # Astro 静态构建配置
├── package.json
└── tsconfig.json
```

## 🚀 本地开发与构建

```bash
# 安装依赖
npm install

# 启动本地开发服务器 (http://localhost:4321)
npm run dev

# 构建静态站点至 dist/
npm run build
```

## 📄 许可证

详见 [LICENSE](./LICENSE)。
