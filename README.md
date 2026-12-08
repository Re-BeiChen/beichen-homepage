# 北尘的主页

[beichen.icu](https://www.beichen.icu) 的源码 —— 一个用 Vue 3 + Vite 构建的静态单页个人主页。

> My personal homepage, built with Vue 3, Vite and Tailwind CSS.

## 页面

| 路由 | 内容 |
| :-- | :-- |
| `/` | 个人简介、实时年龄与南京本地时间、关于、涉猎、致谢 |
| `/projects` | GitHub 贡献图、我的团队、开源项目 |
| `/links` | 友情链接与一键复制本站友链信息 |
| `/socials` | 社交平台（支持一键复制账号与微信二维码预览） |
| `/donate` | 感谢留言与互动入口 |

## 技术栈

| 用途 | 选型 |
| :-- | :-- |
| 框架 | Vue 3（`<script setup>` + Composition API） |
| 构建 | Vite 5 |
| 语言 | TypeScript（`npm run build` 会先执行 `vue-tsc --noEmit`） |
| 样式 | Tailwind CSS 3，`darkMode: 'class'` |
| 组件 | `radix-vue`，UI 层基于 shadcn-vue 风格封装 |
| 路由 | vue-router 4，history 模式，按路由懒加载 |
| 图标 | lucide-vue-next |

## 功能亮点

- **极简编辑风双主题**：浅色暖纸白与深色纯炭黑，默认跟随系统 `prefers-color-scheme`，手动切换后持久化至 `localStorage`。
- **本地音乐与逐字歌词**：完全自托管于 `public/music/`，支持 `.flac` / `.mp3` 播放与 AMLL / Apple Music 风格 `.ttml` 逐字歌词解析（支持逐字高亮、日语 `<ruby>` 振假名、中文翻译与点击歌词跳转），不依赖第三方接口。
- **生日限定彩蛋**：按北京时间（`Asia/Shanghai`）根据 `2009-03-14` 自动计算周岁；每年 3 月 14 日当天（或访问 `/?birthday=1` 预览）自动切换香槟金/午夜烛火生日主题、触发 Canvas 彩带礼花特效，并自动单曲循环 `public/music/hidden/` 下的隐藏生日歌。
- **丝滑入场动画**：首次进入首页时展示开场过渡动画，路由切回首页时不重复阻塞。

## 本地开发

```bash
npm install
npm run dev        # 启动本地开发服务器
npm run build      # 类型检查 + 生产构建，输出到 dist/
npm run preview    # 预览构建产物
```

添加新歌曲时，将音频文件与同名 `.ttml` 歌词放入 `public/music/`，并在 `src/data/music.ts` 中登记即可。

## 部署

纯静态站点，可部署至任意静态托管平台。以 Cloudflare Pages 为例：

| 配置项 | 值 |
| :-- | :-- |
| 构建命令 | `npm run build` |
| 输出目录 | `dist` |

[`public/_redirects`](public/_redirects) 提供 SPA 路由兜底：

```
/*    /index.html   200
```

## 项目结构

```
public/
├── images/          # 头像、友链与站点图片
└── music/           # 本地音频与 TTML 逐字歌词（含 hidden/ 生日隐藏曲目）
src/
├── assets/          # 全局样式与浅色 / 深色 / 生日主题变量
├── components/
│   ├── ui/          # 基础 UI 组件
│   ├── AppHeader.vue
│   ├── AppFooter.vue
│   ├── LocalMusicPlayer.vue
│   └── BirthdayConfetti.vue
├── composables/     # 主题、入场动画、生日状态计算
├── data/            # 友链、项目、社交平台、歌单配置
├── lib/             # 工具函数与 TTML 逐字歌词解析器
├── router/
└── views/           # 五个页面视图
```

## 开源协议

本项目源码基于 [MIT License](./LICENSE) 开源。仓库中的个人头像、图片与音乐音频资源版权归原权利人所有。
