# acxcdkgj（原 cjt-kg）的个人主页

这是 [acxcdkgj.github.io](https://acxcdkgj.github.io) 的源码：一个纯静态的个人主页，托管在 GitHub Pages 上。
没有框架、没有构建步骤，浏览器打开就能看，GitHub Pages 也不需要跑任何流水线。

## 文件说明

```text
index.html            主页（结构 + 全部文案）
styles.css            样式（浅色 / 深色双主题、响应式布局、动效）
script.js             交互（主题切换、移动菜单、打字机、截图灯箱、滚动高亮等）
404.html              找不到页面时的提示页
docs/
  index.html          文档分区首页（文档列表）
  diskclean.html      DiskClean 使用手册（详细文档）
  docs.css            文档页专用样式（列表页 + 手册排版）
assets/
  avatar.png          头像（来自 GitHub 账号 acxcdkgj）
  favicon.svg         站点图标（用头像的像素图案重新绘制）
  diskclean-*.png     DiskClean 的演示模式截图（取自 disk_clean 仓库 docs/shots，C# 版与 Rust 版画面一致）
  fonts/              文档分区自托管字体：思源宋体（标题）、思源黑体（正文）、JetBrains Mono（等宽）
                      fonts.css 里是 @font-face，*.woff2 是按文档页用字裁剪的子集，OFL-*.txt 是许可
.nojekyll             告诉 GitHub Pages 原样发布文件，不要走 Jekyll 处理
LICENSE               MIT + NO CLAUDE License（MITNC-1.0）条款原文
NOTICE                版权声明、许可模板来源与第三方素材说明
```

## 文档分区

导航栏里的「文档」指向 `docs/index.html`，线上地址是 <https://acxcdkgj.github.io/docs/>。
文档分区首页是一个文档列表；点进去是对应的文档页，目前只有一篇 **DiskClean 使用手册**（`docs/diskclean.html`）。

想再加一篇文档：

1. 复制 `docs/diskclean.html` 为新文件（例如 `docs/other.html`），改标题、`canonical` / `og:url` 和正文；页头页脚的相对路径保持 `../` 不变。
2. 在 `docs/index.html` 的 `docs-index-list` 里加一个 `<li>`：

   ```html
   <li><a href="other.html"><time datetime="2027-01-01">2027-01-01</time>：文档标题</a></li>
   ```

3. 把 `docs/index.html` 页脚的「共 N 篇」改成实际篇数。

文档页的字体不依赖外网：`assets/fonts/` 里的 woff2 是按现有页面文字裁剪的子集，没覆盖到的字会自动回退到系统字体（Windows 上是微软雅黑 / 宋体），所以改文案不用重新生成字体也能正常显示。

## 本地预览

直接双击 `index.html` 即可；或者在终端里运行：

```powershell
# 任选其一
npx serve .
python -m http.server 8000
```

然后打开终端里提示的地址（`python` 方式为 <http://localhost:8000>）。

## 发布到 GitHub Pages

仓库名必须是 `<你的用户名>.github.io`，这里就是 `acxcdkgj.github.io`。

**第 1 步（只需一次）**：在 GitHub 上新建一个仓库，名字填 `acxcdkgj.github.io`，可见性选 **Public**，不要勾选 “Add a README file”。如果这个仓库已经存在，直接跳到第 2 步。

**第 2 步**：在项目目录里打开终端（PowerShell），运行：

```powershell
git push -u origin main
```

首次推送会弹出 Git Credential Manager 的登录窗口，按提示用浏览器登录 GitHub 授权即可。

**第 3 步**：推送后在仓库的 **Settings → Pages** 里确认：

- **Source** 选择 `Deploy from a branch`
- **Branch** 选择 `main`，目录选择 `/ (root)`，点 **Save**

等一两分钟，访问 <https://acxcdkgj.github.io> 即可。之后再更新，只需要 `git push`。

## 以后想改内容

| 想改什么 | 改哪里 |
| --- | --- |
| 首页大标题、自我介绍、按钮 | `index.html` 里 `<!-- 首页 -->` 那一段 |
| 关于我、三条做事原则 | `<!-- 关于 -->` 那一段 |
| 项目介绍、要点、技术栈 | `<!-- 项目 -->` 那一段 |
| 技能工具箱 | `<!-- 工具箱 -->` 那一段 |
| 联系方式和链接 | `<!-- 联系 -->` 那一段 |
| 文档列表（增删文档） | `docs/index.html` 的 `docs-index-list`，以及页脚的「共 N 篇」 |
| DiskClean 使用手册正文 | `docs/diskclean.html`（排版样式在 `docs/docs.css`） |
| 主题颜色、字体、间距 | `styles.css` 开头的 `:root` 变量（深色主题在 `:root[data-theme="dark"]`） |
| 换头像 | 替换 `assets/avatar.png`（保持正方形） |
| 换项目截图 | 替换 `assets/diskclean-*.png`，同时更新 `index.html` 里对应的 `src` / `data-src` |
| 绑定自定义域名 | 在仓库 Settings → Pages → Custom domain 填写；建好 CNAME 解析后，把 `index.html` 里 `canonical` 和 `og:url` 的地址一起改掉 |

### 主页留言表单（自动发信）

首页联系区的留言表单通过 [Web3Forms](https://web3forms.com/) 把访客填写的内容直接发到 **2194005747@qq.com**。
GitHub Pages 只是静态托管，自己发不了邮件，所以借这类表单转发服务（免费版每月 250 条，不需要自己的服务器）。

表单在 `index.html` 的 `contact-body` 里，关键是这一行：

```html
<input type="hidden" name="access_key" value="你的 Access Key">
```

- 没填 Access Key（或格式不对）时，`script.js` 会让表单保持隐藏，只显示「发封邮件」链接，不会出现点了没反应的按钮。
- Access Key 需要邮箱主人在 [web3forms.com](https://web3forms.com/) 用 2194005747@qq.com 验证后获取（页面和邮件里都会给出，形如 `8-4-4-4-12` 的 UUID）。它不是密码，官方说明可以公开写在页面源码里。
- 想换收件邮箱：用新邮箱再拿一个 Access Key 替换 `value` 即可。
- `subject`、`from_name` 是邮件标题和发件人显示名；`botcheck` 是防机器人的隐藏陷阱字段，不要删。
- 想撤掉表单：删掉 `index.html` 里的 `<form id="contact-form" ...>...</form>`，脚本找不到表单会自动跳过。
- 原来的「发封邮件」链接（`mailto:zqxx_1234@outlook.com`）保留着，作为不想填表时的备用方式。

### 新年主题

每年 **1 月 1 日元旦**和**农历除夕**（按访客本地时间）站点会自动换成红金配色的新年主题：主色变红、首页菜单栏里出现问候标签（元旦是「🎉 20xx 新年快乐」，除夕是「🧧 除夕快乐」，手机端在展开的菜单顶部）、飘落彩纸、联系卡片变红；文档两页和 404 页也会同步换色。其他日期显示平常的紫色主题。

- 想提前看看效果：在地址后加 `?season=newyear`（元旦样式）或 `?season=eve`（除夕样式），例如 `https://acxcdkgj.github.io/?season=newyear`；文档页同理。
- 当天想临时关掉：加 `?season=off`。
- 改配色：`styles.css` 里「新年主题」那一段（`:root[data-season="newyear"]`），彩纸在 `index.html` 的 `.newyear-confetti`，问候文字在 `script.js` 第 10 节。
- 日期判断在根目录的 `season.js`：元旦按 `new Date()` 判断月份为 0、日期为 1；除夕是农历腊月最后一天，公历日期每年不同，文件里的 `EVE` 列表列出了 2025–2060 年，以后年份查日历后按 `'年-月-日'` 补进去即可。

## 许可

本站的源代码、文字和文档采用 **MIT + NO CLAUDE License**（MITNC-1.0，SPDX：`LicenseRef-MITNC-1.0`）：
在 MIT 的基础上附加「NO CLAUDE」排除条款，属于源码公开（source-available），不是 OSI 认可的开源许可。
完整条款见 [LICENSE](LICENSE)，版权与第三方素材说明见 [NOTICE](NOTICE)；许可模板来自 [the-shop/mitnc](https://github.com/the-shop/mitnc)。
`assets/fonts/` 里的字体单独按 SIL Open Font License 1.1 授权（见 `assets/fonts/OFL-*.txt`）。

## 小提示

- 页面默认跟随系统的深浅色设置，右上角按钮可以手动切换，选择会记在浏览器里。
- 所有动效都尊重系统的「减少动态效果」设置。
- 修改后可以先用本地预览确认效果，再提交推送。