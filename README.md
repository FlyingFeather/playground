# 摸鱼星球

[在线试玩](https://flyingfeather.github.io/playground/) · [发布分支](https://github.com/FlyingFeather/playground/tree/gh-pages)

![游戏大厅](./preview.jpg)

七款可单独访问的浏览器 3D 小游戏，采用 React、TypeScript、Three.js 和 cannon-es。图片和模型都随站点发布，无需运行后端。支持 WebGL 2 的浏览器可用键盘、鼠标或屏幕按钮游玩。

## 更新线上版本

当前站点由 GitHub Pages 从 `gh-pages` 分支根目录发布。`main` 存放源码。推送到 `main` 后，Publish Arcade 会构建并上传静态文件作为工作流产物。保持分支发布时，用 `npm run publish:pages` 构建并更新 `gh-pages`。切换到下述 GitHub Actions 发布模式后，推送 `main` 就能自动上线。

## 快速试玩与发布

直接在桌面浏览器打开成品包中的 `portable/index.html`。如果拿到的是源码，先按下文构建。离线版把图片、样式和引擎打包在同一个文件中。

发布单文件版时，在 GitHub 新建公开仓库，将 `portable/index.html` 上传到仓库根目录，文件名保留为 `index.html`。在 Settings → Pages → Build and deployment 下选择 Deploy from a branch，指定 main 和 /(root)，再点 Save。等部署完成后，在 Pages 设置中打开站点。只上传这一个文件即可。

持续开发可使用源码版。将项目内容推到独立仓库的 main 分支，确保根目录能看到 package.json 和 .github/workflows/pages.yml。在 Settings → Pages 下将 Source 设为 GitHub Actions，再在 Actions 中运行 Publish Arcade。后续向 main 推送会自动更新网站。只会部署 dist 里的静态资源。两种发布方式任选一种。

- [GitHub Pages 发布来源设置](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Vite 发布到 GitHub Pages](https://vite.dev/guide/static-deploy.html#github-pages)

## 开发与验证

推荐 Node.js 22。源码包不包含 node_modules。

```sh
npm ci
npm run dev
npm run build
npm run portable
npm run preview
```

在已安装 Playwright 对应 Chromium 的环境运行 `npm test`，也可以通过 CHROME 环境变量指定浏览器可执行文件。测试前需要完成两种构建。测试覆盖城镇人口、拆迁物理模拟、子路径部署、七款游戏、暂停、重玩、存档更新、结算、收藏与离线版。按 Esc 可切换暂停。

## 游戏入口

将以下路径接到首页地址末尾即可分享。游戏内暂停时能查看详细规则。

| 游戏 | 地址片段 | 操作与目标 |
| --- | --- | --- |
| [微缩城市](https://flyingfeather.github.io/playground/#/city) | #/city | 点空地铺路、建住宅和商厦、种公园。拖动旋转视角，支持缩放、昼夜切换、拆除和撤销。 |
| [物理拆迁大师](https://flyingfeather.github.io/playground/#/demolition) | #/demolition | 点击楼块瞄准挥锤，拖动转视角。也可用方向键旋转，按空格挥锤。 |
| 今天也要拆家 | #/cat | 方向键或 WASD 移动，空格跳上桌面，Shift 扑击。两分钟内撞落摆件。 |
| 无限雪山 | #/snow | 左右转向，空格越过岩石，金环加 50 米，避开松树。 |
| 我的小小星球 | #/planet | 拖动旋转，点击草地种树，树旁建房，房旁建风车。点完成结算，之后可继续建造。 |
| 午夜漂移 | #/drift | 左右转向，过弯时按住空格蓄能，松开加速，避开车辆和护栏。 |
| 凌晨三点的便利店 | #/store | 拖动或按方向键巡视，记住正常场景，六轮中至少答对五次。 |

### 微缩城市

码头入口是路网的起点。住宅和商厦需要紧挨一条连通码头的道路。未连通的建筑会亮红灯。每栋住宅容纳 20 人，横向和纵向距离合计两格内有公园的住宅容纳 40 人。码头有 20 个岗位，每栋商厦增加 60 个岗位。住房和岗位中的较小值决定人口。达到 300 人后点击「完成」解锁「海湾市长」。重新进入可续建。

### 物理拆迁大师

每关有 3 次挥锤机会，楼块离开原位或翻倒就计分。橙湾公寓、双子中心和空中连廊的目标依次为 65%、75%、80%。达标后可以提前过关或继续拆除，重试本关时之前关卡的分数会保留。每关按拆除百分比计分，共 300 分，结算时达到 240 分解锁「连锁坍塌」。

## 数据与许可

成就、收藏、昵称、最近 100 局成绩、城市及星球保存在当前浏览器的 localStorage 中。离线文件与线上网站各自保存，清理站点数据会丢失进度。中途退出不计入已完成的局数。城市和星球每次建造都会保存。

封面由 AI 生成，游戏内采用程序化低多边形模型。运行时依赖许可见 public/THIRD_PARTY.txt。
