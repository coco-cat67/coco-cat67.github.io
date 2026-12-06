# 外贸工作台

一个用 Hexo 搭建的个人站点，除了博客，还挂了一个纯前端的外贸业务工作台。

- 博客首页：`/`
- 业务工作台：`/dashboard/`
- 归档：`/archives`

## 工作台是什么

把外贸业务员日常的四件事放在同一个页面里跟进：

| 模块 | 用途 |
| --- | --- |
| 工作概览 | KPI、交期预警、订单状态分布、船期动态、待处理售后 |
| 订单管理 | 客户 / 产品 / 数量 / 金额 / 交期，增删改查与筛选 |
| 交期跟进 | 自动计算「工厂确认交期」与「客户约定交期」的差异，逾期与临期高亮 |
| 物流发货 | 货代、订舱号、提单号、船名航次、ETD / ETA |
| 售后处理 | 工单化记录客户投诉、优先级与处理进展 |

数据只保存在浏览器 localStorage，不上传服务器。工作台内提供「导出备份 / 导入数据」。

## 本地开发

```bash
npm install
npx hexo server
```

打开 http://localhost:4000 预览。

## 构建与发布

```bash
npx hexo clean && npx hexo generate
npx hexo deploy
```

生成结果会被推送到 `gh-pages` 分支，由 GitHub Pages 提供访问。

## 目录说明

```
source/
  _posts/            博客文章（Markdown）
  dashboard/index.html   外贸业务工作台（静态页面，skip_render 原样复制）
themes/landscape/    主题
_config.yml          站点配置
_config.landscape.yml 主题覆盖配置
```

## 修改工作台

工作台是单文件应用，直接编辑 `source/dashboard/index.html` 即可；改完重新 `hexo generate` 并部署。
示例数据在文件内的 `seed()` 函数中，可替换成自己的真实订单。

## 发布失败的备用方案

如果 `hexo deploy` 报 `CONNECT tunnel failed` / `Empty reply from server`（代理或网络抖动导致 git push 不通），改用 GitHub API 发布：

```bash
npx hexo generate
GH_TOKEN=$(gh auth token) node scripts/publish-gh-pages.js
```

该脚本通过 Git Data API 把 `public/` 直接写成 `gh-pages` 分支，不依赖 git push。

## 线上地址

- 站点：https://coco-cat67.github.io/
- 工作台：https://coco-cat67.github.io/dashboard/
- 仓库：https://github.com/coco-cat67/coco-cat67.github.io

