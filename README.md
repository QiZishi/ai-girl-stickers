# AI 娘表情包 · 1024 张

[Cloudflare 入口](https://ai-girl-stickers.pages.dev/) · [GitHub Pages 入口](https://qizishi.github.io/ai-girl-stickers/) · [从空白画布开始做](https://qizishi.github.io/ai-girl-stickers/?edit=blank) · [下载整包和分包](https://github.com/QiZishi/ai-girl-stickers/releases/tag/v1024)

图库有 546 张单人表情、274 张双人表情、204 张三人表情，都是 512 × 512 透明 PNG。多人图可以从每位出场角色的分类里找到，整包里只收一份。

- 在 DeepSeek 和 Claude 页可以打开[偏心小鲸鱼](https://qizishi.github.io/ai-girl-stickers/?set=whale)。专题收录 108 张，讲 Claude 给鲸鱼娘留饭、盖被子、帮忙改代码和鲸鱼娘反过来照顾她的日常。[两位所有同框表情](https://qizishi.github.io/ai-girl-stickers/?set=duet) 共 132 张。
- [热梗改编](https://qizishi.github.io/ai-girl-stickers/?set=热梗) 和 [经典回放](https://qizishi.github.io/ai-girl-stickers/?set=经典回放) 各 96 张。[三人同框](https://qizishi.github.io/ai-girl-stickers/?set=trio) 里还能看到围观、拆台和互相打掩护。
- 搜索时可用空格组合角色和台词，比如「克劳德 大肥鱼 第三碗」。也可以从筛选结果里抽一张。

## 自己做表情

点开任意一张图，选「改字 / 加角色」即可换字。原画和文字分开，画在同一张底图里的人物会一起移动。

制作台顶部的「选表情」可以搜索全部 1024 张。输入编号、配文或角色，比如「168 风好大啊」。点选表情就能直接改字，选错可以撤销。图库和下载文件统一用编号加配文命名。

要让角色分开活动，点「做表情」。在「角色」中选人，再点一个动作，重复这一步就能放进多位角色。每人有 12 个姿势和角度，也可从「更多表情」里选单人插画。画布下方可以切换图层，支持拖动、旋转、缩放、翻转、调整前后顺序、加配件和多行对白。点击「导出 PNG」后可长按保存。编辑在浏览器本地完成，刷新页面会清空编辑内容。

[试着改第 641 张的台词](https://qizishi.github.io/ai-girl-stickers/?edit=641) · [查看编号总览](https://qizishi.github.io/ai-girl-stickers/overview.jpg?v=1024)

## 角色和灵感

八位角色参考 [EDMOK 整理的蓝色大肥鱼档案馆 Q 版立绘](https://fisharchive.cc/characters)。鲸鱼娘原作是[上善无形](https://space.bilibili.com/4456176)，DeepSeek 元素二次设计为 [ZipZipPipe](https://space.bilibili.com/4168597)。MiniMax 参考[小中大老师的人设讨论](https://www.bilibili.com/video/BV1kK1aztE2u/)及[小海螺同人](https://www.bilibili.com/video/BV1eFus6QEdG/)，在这套表情里是个爱拍花絮的小导演。所有表情重新绘制动作、神态和道具，另配中文台词。

互动灵感参考[同人表情墙](https://fisharchive.cc/gallery)、[梗鲸](https://aigengtu.com/characters)、B 站的[鲸鱼娘与 Claude](https://www.bilibili.com/video/BV139HA6JEE6/)、[从深海赶来的大肥鱼](https://www.bilibili.com/video/BV1Kinj6LEsf/)和[我要吃白饭](https://www.bilibili.com/video/BV1vUHz6bETT/)。

梗的用法参考 B 站[厉娜体](https://www.bilibili.com/video/BV16vW46qEpt/)、[做完你的做你的](https://www.bilibili.com/video/BV1hNn7zvErW/)、[懂你意思](https://www.bilibili.com/video/BV1gjUkzGEjp/)、[肥嘟嘟](https://www.bilibili.com/video/BV1n48E6aEcr/)、[不烧心](https://www.bilibili.com/video/BV19Ba66nEaX/)和历年梗盘点（[2021](https://www.bilibili.com/video/BV19T4y1C7NC/)、[2022](https://www.bilibili.com/video/BV1pM411z7eU/)、[2023](https://www.bilibili.com/video/BV1Li4y167fr/)、[2024](https://www.bilibili.com/video/BV1AqzqYDEr1/)、[2025](https://www.bilibili.com/video/BV1LirKB7Eia/)、[2026](https://www.bilibili.com/video/BV1ZQau63EUf/)）。不少台词结合了角色设定和工作、学习场景改写。

## 使用说明

参照[档案馆说明](https://fisharchive.cc/about#license)，本套非官方同人表情采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans)。可免费下载用于非商业交流。转发或改编请保留署名、出处与协议链接，改编时注明修改并按相同协议分享。各角色及第三方素材的权利归各自权利人所有。

## 同步发布

两个网站共用 `main` 分支下的 `docs/`。推送网站改动后，GitHub Pages 发布原目录，GitHub Actions 的 [Publish Cloudflare Pages](https://github.com/QiZishi/ai-girl-stickers/actions/workflows/cloudflare.yml) 同步到现有的 Cloudflare Pages 生产分支。可在 Actions 中选择 `main` 手动重新部署。

首次启用需要在仓库的 Actions Secrets 中设置 `CLOUDFLARE_ACCOUNT_ID` 和 `CLOUDFLARE_API_TOKEN`，令牌只需目标账号的 Pages 编辑权限。Cloudflare 版本使用自己的分享预览地址，跳过 GitHub 专用的 `.nojekyll` 和超出单文件限制的旧版压缩包。两个站点的整包下载都指向 GitHub Releases。
