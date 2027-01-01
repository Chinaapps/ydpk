# 原地跑酷 官网（GitHub Pages）

《地铁跑酷》2.68.0 魔改版「原地跑酷」的官方下载站，暗色竞技场视觉 + Canvas 互动小游戏 + version.json 驱动版本信息，部署在 GitHub Pages：

**https://chinaapps.github.io/ydpk/**

> 手机桌面的招牌主角是 **猪妞**（举着喷漆罐的猪妞图标），页面文案统一称「猪妞」。

## 目录结构

```
index.html            首页：首屏 + Canvas 小游戏 / 魔改特性 / 原版对比 / 实机贴图 / 下载 / 更新日志 / FAQ
style.css             暗色竞技场设计系统、玻璃拟态、响应式布局、动画
script.js             Canvas 跑酷小游戏、version.json 渲染、对比开关、FAQ、弹窗、灯箱、Toast、滚动出现
version.json          版本信息唯一数据源（版本号 / 日期 / 大小 / 下载链接 / 亮点 / 更新日志）
assets/               猪妞图标、满幅涂鸦、脸部贴图、金币贴图（真实贴图 PNG）
.github/workflows/pages.yml   GitHub Pages 自动部署工作流
```

## 每次更新游戏后怎么改

1. 把新的安装包上传，拿到下载直链。
2. 修改 `version.json`：
   - `version`：版本号（如 `v10`）
   - `date`：更新日期
   - `size`：安装包大小
   - `downloads.primary` / `downloads.backup`：主、备用下载链接
   - `highlights`：首页亮点标签（按需改）
   - `changelog`：在最前面插入一条新版本记录
3. 同步修改 `index.html` 里首屏与弹窗的默认版本号 / 日期 / 下载链接 / 文件名，以及内嵌的 `#versionFallback` JSON（JS 未加载或离线打开时兜底）。
4. 把改动提交推送到 `main` 分支，GitHub Actions 会自动重新发布 GitHub Pages（也可在仓库 Actions 里手动 Run workflow）。

> 页面版本信息由 `script.js` 动态读取 `version.json` 渲染，改完 `version.json` 即同步更新网页上的版本号、日期、大小、下载链接与更新日志。
