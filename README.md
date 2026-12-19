# 夜航游戏厅 · Night Arcade

[打开游戏厅](https://kanakoaria.github.io/night-arcade/) · 电脑和手机浏览器均可游玩。点击右上角「分享游戏厅」即可把入口发给朋友。

| 游戏 | 玩法 | 电脑操作 |
| --- | --- | --- |
| [潮钟遗誓](https://kanakoaria.github.io/night-arcade/tide/) | 在十二个区域收集遗书，挑战四位首领 | A、D 移动，空格跳跃，J 连斩，K 闪避，L 召唤，E 互动 |
| [零点巡夜 · 月蚀之章](https://kanakoaria.github.io/night-arcade/patrol/) | 六名守夜人，三座圣域，自动攻击 | WASD 移动，空格冲刺，E 释放绝技 |
| [星轨弹射](https://kanakoaria.github.io/night-arcade/astra/) | 编队、弹射、改装，守住五片星域 | 鼠标拖动瞄准，松开发射，空格加速 |
| [星律回响](https://kanakoaria.github.io/night-arcade/pulse-six/) | 四轨音游，七首曲目，三档难度 | D、F、J、K 打击，空格暂停 |
| [雾港余生](https://kanakoaria.github.io/night-arcade/fogbound/) | 搜集零件修好电台，等待救援 | 进入游戏后查看操作指南 |

[雾港余生双人联机版](https://fogbound-duo-7w3k.effortlessstoat16.chatgpt.site/) 使用独立服务。选择「双人联机」，创建房间，把邀请链接或房间码发给朋友。

## 游玩提示

- 手机游玩《潮钟遗誓》时建议横屏。点击页面开始后启用声音。
- 单人进度和成绩保存在当前浏览器。更换设备或清除站点数据后可能无法继续。
- 《潮钟遗誓》和《零点巡夜》按场景播放配乐节选。网页版保留完整游戏流程，不包含整张专辑下载或整曲音乐厅。
- [直接进入《星律回响》特别收录曲](https://kanakoaria.github.io/night-arcade/pulse-six/#kotonoha)。

## 开发与素材

站点使用相对路径。可在仓库根目录运行 `python -m http.server 8080 --bind 127.0.0.1`，访问 http://127.0.0.1:8080/ 。游戏厅封面和《星轨弹射》的立绘使用 media 目录下的网页图片。部署时请保留目录结构。

本项目为非官方创作。角色插画依据提供的拟人参考图制作。部分碰撞与脚步声音使用 [Kenney Impact Sounds](https://kenney.nl/assets/impact-sounds) 的 CC0 采样。配乐节选来自 Aimer、EGOIST、ENDER LILIES OST、Mili 等，音游特别收录曲为未来古代楽団《忘れじの言の葉》（Instrumental）。雾港余生内的钢琴曲改编自埃里克·萨蒂《第一号格诺西安舞曲》。

### 弱网启动

《零点巡夜》和《潮钟遗誓》在入口页中内嵌游戏逻辑、样式和轻量图片。高清图片和声音按需联网加载，图片下载失败时仍可开局。页面下载过慢时可点「重新加载」。

修改这两款游戏的 JS、CSS、art 目录或 tools 下的 HTML 模板后，请在仓库根目录用 Node.js 和 sharp 0.35.6 运行 `node tools/pack-pages.cjs`，将生成的两个 index.html 一起提交。

网页图片与音效包已随仓库提供。更换源素材时先用 Node.js、sharp 和 FFmpeg 运行 `node tools/web-assets.cjs`，再运行 `node tools/pack-pages.cjs`。两款动作游戏会在持续低帧率时自动降低画布分辨率，游戏逻辑使用固定时间步长。

### 游戏厅入口

首页包含五款游戏的启动代码和小图。点击卡片可在当前页进入，浏览器后退键返回大厅。原有独立页面继续可用。高清素材和配乐按需下载，《星律回响》演奏仍需联网加载选中的歌曲。

首页模板为 `tools/hall.html`。修改游戏或大厅后，最后运行 `node tools/pack-hall.cjs` 重新生成根目录的 `index.html`。游戏页面和入口必须一起更新。
