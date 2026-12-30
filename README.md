# allforasahi · 豚屋

滨田朝光（ASAHI）非官方粉丝应援站。静态网站，托管在 Vercel，源码在 GitHub，改完文件拖到 GitHub 覆盖上传即可自动上线。

## 粉丝留言墙开通步骤（Cusdis，免费）

留言墙界面已经做好了，只差填一个 App ID，按下面一步一步来：

1. 打开 https://cusdis.com ，点右上角注册（Sign up），用邮箱注册一个免费账号。
2. 登录后进入后台，点「Add a site / 新建网站」，网站名随便填，比如 `allforasahi`，保存。
3. 保存后页面会显示一串 **App ID**（一串字母和数字），把它复制下来。
4. 用记事本或 VS Code 打开本站的 `script.js`，最上面有一行：
   `const CUSDIS_APP_ID = "YOUR_CUSDIS_APP_ID";`
   把 `YOUR_CUSDIS_APP_ID` 换成你复制的 App ID（两边的英文引号保留），保存。
5. 把改好的 `script.js` 上传到 GitHub 覆盖旧文件，等 Vercel 自动部署完，刷新 allforasahi.top，留言墙就能用了。
6. 粉丝的留言会先出现在 Cusdis 后台，你在后台点通过（Approve）后才会显示在网站上，可以防广告和乱留言。

没填 App ID 之前，网站上留言区会显示「留言墙即将开放」，不会报错，可以放心先上传。

## 文件说明

- `index.html`：页面结构和样式
- `script.js`：语言切换、图集筛选/大图、今日抽卡、足迹地图、倒计时、留言墙
- `style.css`：补充样式
- `lang/`：中/英/日/韩四语文案（四个文件 key 必须一致）
- `gallery/`：图集图片（上传时整个文件夹拖入，保持路径）
- `1.jpg`–`4.jpg`、`b1.jpg`–`b3.jpg`：首页/简介等用图
