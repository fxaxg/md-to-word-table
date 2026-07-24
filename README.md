# Markdown 转 Word 富文本

[English](README_EN.md) | 简体中文

一个纯前端 Markdown 编辑器：在浏览器中实时预览 Markdown，并将完整文档或其中的富文本内容复制为可直接粘贴到 Microsoft Word 的格式。

> 文本不会上传到服务器。部署在 HTTPS 站点（例如 Vercel）后，可使用现代浏览器剪贴板能力获得最佳复制效果。

## 功能

- 完整预览 CommonMark 与 GitHub Flavored Markdown（标题、列表、引用、链接、任务列表、代码块、表格等；图片暂不启用）
- 使用 KaTeX 渲染行内公式 `$...$` 和块级公式 `$$...$$`
- 一键复制整篇文档到 Word，重点保留文本层级、表格和公式
- 表格与块级公式提供独立复制按钮
- 每条公式（包括行内与块级）都提供复制图标；在 Word 中按 `Alt+=` 打开公式编辑器后粘贴，可继续编辑
- 中英文界面与响应式双栏布局

## 复制行为与限制

- **复制全文**：点击“复制全文到 Word”，然后在 Word 中直接粘贴。
- **局部复制**：表格、包含行内公式的段落和块级公式旁均有复制图标，可仅复制该部分。
- **公式**：富文本复制会带上公式的视觉渲染；若要在 Word 中编辑，请使用公式旁的复制图标复制源码，再在 Word 的公式编辑器中粘贴。
- **图片**：当前版本不预览或复制 Markdown 图片；它们会显示为“图片暂不支持”的文本提示。这样可避免网络图片和浏览器剪贴板导致的版式不稳定。
- **安全性**：Markdown 转成 HTML 后会经过 DOMPurify 清洗；不支持执行 Markdown 中嵌入的脚本或危险 HTML。

## Markdown 示例

```markdown
# 实验结果

行内公式：$E = mc^2$。

$$
\sum_{i=1}^{n} i = \frac{n(n+1)}{2}
$$

| 方法 | 准确率 |
| :--- | ---: |
| Baseline | 91.2% |
| Proposed | **95.6%** |

> 表格、引用、代码块和图片都可单独复制。
```

## 本地运行

这是一个无构建步骤的静态网站。直接打开 `index.html` 即可预览；但浏览器通常只会在 `localhost` 或 HTTPS 环境开放完整剪贴板权限，因此推荐使用任意静态服务器：

```bash
npx serve .
```

然后打开命令输出的本地地址。

## 部署到 Vercel

1. 将仓库推送到 GitHub、GitLab 或 Bitbucket。
2. 在 Vercel 导入该仓库。
3. Framework Preset 选择 `Other`，无需填写构建命令和输出目录。
4. 部署完成后，Vercel 的 HTTPS 域名可直接支持 Clipboard API。

当前版本不生成或下载 `.docx`。如果后续需要原生可编辑 Word 公式，应新增“下载 DOCX”导出层，将 LaTeX 转为 Office Math（OMML）。

## 技术栈

- 原生 HTML、CSS、JavaScript
- [Marked](https://marked.js.org/)：Markdown/GFM 解析
- [DOMPurify](https://github.com/cure53/DOMPurify)：HTML 清洗
- [KaTeX](https://katex.org/)：数学公式渲染
- 浏览器 Clipboard API：富文本复制

## 浏览器兼容性

推荐最新版 Chrome、Edge、Firefox 或 Safari。富文本剪贴板 API 在 HTTPS 环境下兼容性最佳；旧浏览器会尝试使用兼容复制方式。

## 许可证

[MIT](LICENSE)
