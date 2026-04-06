# Bloom 主题扩展版

这是一个基于 Bloom 系列 Typora 主题的二次修改版本，主要增加了独立的右侧 `Outline` 面板，并修复了 Bloom 主题在 Typora 原生窗口背景同步链路上的颜色缓存问题。

License: `MIT`

## 上游来源

- 上游项目：[webkubor/typora-Bloom-theme](https://github.com/webkubor/typora-Bloom-theme)

这个项目不是从零开始重写 Bloom 主题，而是在上游 Bloom 主题的基础上做增强和适配。

## 这个项目做了什么

- 给所有 `bloom` 主题增加独立右侧 `Outline` 面板
- 不复用 Typora 左侧 `file tree / outline` 逻辑
- 不修改 Typora `main.js`
- 修复了 Bloom 主题和 Typora 原生窗口背景同步时的颜色缓存问题
- 调整了 dark 主题右侧 outline 面板的表面层级，避免偏亮

## 界面预览

浅色主题：

![Bloom 浅色主题与右侧 Outline 面板](./images/light.png)

深色主题：

![Bloom 深色主题与右侧 Outline 面板](./images/dark.png)

## 项目内容

- `themes/`
  已经改好的 `bloom*.css` 主题文件
- `appsrc/right-outline.js`
  右侧 outline 的运行脚本
- `patches/index.html.patch`
  Typora `index.html` 需要补的一行脚本引入
- `images/`
  README 里的界面预览图
- `notes.md`
  完整实现说明、变更记录、问题根因和修复细节

## 安装方法

以下路径以 macOS 版 Typora 为准。

1. 备份当前 Typora 文件：
   - `~/Library/Application Support/abnerworks.Typora/themes/`
   - `/Applications/Typora.app/Contents/Resources/TypeMark/index.html`
   - `/Applications/Typora.app/Contents/Resources/TypeMark/appsrc/`
2. 把本项目 `themes/` 里的所有 `bloom*.css` 复制到：
   - `~/Library/Application Support/abnerworks.Typora/themes/`
3. 把本项目的 [right-outline.js](/Users/sft/Projects/bloom-theme-with-outline-panel/appsrc/right-outline.js) 复制到：
   - `/Applications/Typora.app/Contents/Resources/TypeMark/appsrc/right-outline.js`
4. 打开：
   - `/Applications/Typora.app/Contents/Resources/TypeMark/index.html`
5. 在原有这行后面：

```html
<script src="./appsrc/main.js" aria-hidden="true" defer></script>
```

加入这一行：

```html
<script src="./appsrc/right-outline.js" aria-hidden="true" defer></script>
```

也可以参考 [index.html.patch](/Users/sft/Projects/bloom-theme-with-outline-panel/patches/index.html.patch)。

6. 完全退出 Typora，再重新打开。
7. 选择任意 `Bloom` 主题。

## 运行行为

- 右侧 outline 只在窗口宽度至少约 `1280px` 时显示
- 当前文档需要存在标题 `h1` 到 `h6`
- 只有定义了 `--codex-right-outline-width` 和 `--codex-right-outline-top` 的主题才会启用
- 左侧 `file tree` 保持原生逻辑，不会被右侧 outline 干扰

## 更新或重装

如果 Typora 更新后覆盖了应用文件，通常只需要重新做两件事：

1. 重新拷贝 `appsrc/right-outline.js`
2. 重新在 `index.html` 里补上脚本引用

主题 CSS 如果被覆盖，也需要重新复制 `themes/bloom*.css`。

## 卸载方法

1. 从 Typora `index.html` 删除：

```html
<script src="./appsrc/right-outline.js" aria-hidden="true" defer></script>
```

2. 删除或替换：
   - `/Applications/Typora.app/Contents/Resources/TypeMark/appsrc/right-outline.js`
3. 恢复原始 `bloom*.css`
4. 重启 Typora

## 详细说明

完整实现和所有变更说明见 [notes.md](/Users/sft/Projects/bloom-theme-with-outline-panel/notes.md)。
