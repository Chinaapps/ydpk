# 原地跑酷 官网（GitHub Pages）

《地铁跑酷》魔改版「原地跑酷」的官方下载站，纯静态页面，部署在 GitHub Pages：

**https://chinaapps.github.io/ydpk/**

## 目录结构

```
index.html            首页（首屏、功能、截图、更新日志）
style.css             样式
script.js             打字机标题、读取 version.json、弹窗交互
version.json          版本信息唯一数据源（版本号/日期/大小/下载链接/更新日志）
assets/               图标、脸部贴图、涂鸦、金币预览图
.github/workflows/pages.yml   GitHub Pages 自动部署工作流
```

## 每次更新游戏后怎么改

1. 把新的安装包上传，拿到下载直链。
2. 修改 `version.json`：
   - `version`：版本号（如 `v10`）
   - `date`：更新日期
   - `size`：安装包大小
   - `downloads.primary` / `downloads.backup`：主、备用下载链接
   - `changelog`：在最前面插入一条新版本记录
3. 同步修改 `index.html` 里首屏的默认版本号/日期/下载链接（防止 JS 未加载时显示旧值）。
4. 把改动提交推送到 `main` 分支，GitHub Actions 会自动重新发布 GitHub Pages（也可在仓库 Actions 里手动 Run workflow）。

> 页面版本信息由 `script.js` 动态读取 `version.json` 渲染，改完 `version.json` 即同步更新网页上的版本信息。
