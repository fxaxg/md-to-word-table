# Markdown to Word Rich Text

English | [简体中文](README.md)

A browser-only Markdown editor that previews a complete Markdown document and copies either the full document or individual rich-content blocks for direct pasting into Microsoft Word.

## Features

- CommonMark and GitHub Flavored Markdown preview, including tables, task lists, quotes, links, and code blocks (images are currently disabled)
- KaTeX rendering for inline `$...$` and display `$$...$$` formulas
- One-click rich-text copy of the whole document for Word, with a focus on text structure, tables, and formulas
- Individual copy controls for tables and display formulas
- A copy icon for every formula, including inline and display formulas; paste its LaTeX source after pressing `Alt+=` in Word to keep editing it
- Responsive two-column editor/preview interface with Chinese and English UI

## Notes

All conversion happens locally in the browser. Markdown images are currently neither rendered nor copied; they appear as a compact “image disabled” text notice to avoid unstable browser/Word behavior.

Formula rich-text copy preserves the visual rendering but cannot guarantee an editable native Word equation on every Word version. Copy its LaTeX source for editable Word formulas.

Markdown output is sanitized with DOMPurify; scripts and unsafe embedded HTML are not executed.

## Run locally

This is a static site with no build step. Opening `index.html` is enough to preview it, but modern clipboard access works best on `localhost` or HTTPS:

```bash
npx serve .
```

## Deploy to Vercel

Import the repository in Vercel, select the `Other` framework preset, and leave build/output settings empty. Vercel provides HTTPS, which enables the modern Clipboard API.

The current version deliberately does not generate `.docx` downloads. A future DOCX export should convert LaTeX to Office Math (OMML) for editable native Word equations.

## Technology

- HTML, CSS, JavaScript
- [Marked](https://marked.js.org/)
- [DOMPurify](https://github.com/cure53/DOMPurify)
- [KaTeX](https://katex.org/)
- Browser Clipboard API

## License

[MIT](LICENSE)
