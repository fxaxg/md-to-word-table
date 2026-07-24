document.addEventListener('DOMContentLoaded', () => {
    const markdownInput = document.getElementById('markdownInput');
    const htmlPreview = document.getElementById('htmlPreview');
    const copyAllButton = document.getElementById('copyAllButton');
    const clearButton = document.getElementById('clearButton');
    const statusMessage = document.getElementById('statusMessage');
    const langZhBtn = document.getElementById('lang-zh');
    const langEnBtn = document.getElementById('lang-en');

    const translations = {
        zh: {
            'page-title': 'Markdown 转 Word',
            'main-title': 'Markdown 转 Word',
            'main-subtitle': '将 Markdown 转为可直接粘贴到 Word 的富文本，支持 GFM 表格与 LaTeX 公式。',
            'tip-label': '使用方式',
            tip: '支持 GFM 表格和 LaTeX 公式（$...$ 行内、$$...$$ 块级）。可复制全文或单独复制表格；每个公式均可复制 LaTeX 源码。',
            'editor-title': '编辑',
            'clear-button': '清空',
            'preview-title': '预览',
            'copy-all': '复制全文到 Word',
            footer: '所有转换均在浏览器本地完成。',
            'empty-preview': '在左侧输入 Markdown 后，这里会显示预览。',
            'copy-success': '已复制富文本，可直接粘贴到 Word。',
            'copy-part-success': '已复制该内容块。',
            'copy-formula-success': '已复制 LaTeX 公式源码。可在 Word 中按 Alt+= 后粘贴。',
            'copy-fallback': '已使用兼容复制方式，建议粘贴到 Word 检查格式。',
            'copy-failed': '复制失败。请检查浏览器的剪贴板权限。',
            'image-disabled': '图片暂不支持预览或复制',
            'render-failed': 'Markdown 渲染失败：',
            'copy-block': '复制此内容',
            'copy-formula': '复制 LaTeX',
            'copy-paragraph': '复制本段',
            'copy-table': '复制表格'
        },
        en: {
            'page-title': 'Markdown to Word',
            'main-title': 'Markdown to Word',
            'main-subtitle': 'Convert Markdown into rich text that can be pasted directly into Word, with GFM tables and LaTeX formulas.',
            'tip-label': 'How it works',
            tip: 'Supports GFM tables and LaTeX formulas ($...$ inline, $$...$$ display). Copy the whole document or an individual table; every formula can copy its LaTeX source.',
            'editor-title': 'Editor',
            'clear-button': 'Clear',
            'preview-title': 'Preview',
            'copy-all': 'Copy all to Word',
            footer: 'All conversion happens locally in your browser.',
            'empty-preview': 'Write Markdown on the left to see a preview here.',
            'copy-success': 'Rich text copied. Paste it directly into Word.',
            'copy-part-success': 'Content block copied.',
            'copy-formula-success': 'LaTeX source copied. In Word, press Alt+= and paste to edit it as an equation.',
            'copy-fallback': 'Copied using a compatibility method. Check the format after pasting into Word.',
            'copy-failed': 'Copy failed. Check your browser clipboard permission.',
            'image-disabled': 'Image preview and copy are currently disabled',
            'render-failed': 'Markdown rendering failed: ',
            'copy-block': 'Copy this content',
            'copy-formula': 'Copy LaTeX',
            'copy-paragraph': 'Copy paragraph',
            'copy-table': 'Copy table'
        }
    };

    let currentLang = 'zh';
    let renderTimer;
    let statusTimer;
    let copyTargetId = 0;

    const markdownRenderer = new marked.Renderer();
    markdownRenderer.image = (href, title, text) => {
        const label = text ? `：${escapeHtml(text)}` : '';
        return `<span class="unsupported-image">🖼 ${escapeHtml(t('image-disabled'))}${label}</span>`;
    };
    marked.setOptions({ gfm: true, breaks: false, mangle: false, headerIds: true, renderer: markdownRenderer });

    function t(key) {
        return translations[currentLang][key] || key;
    }

    function applyTranslations(lang) {
        currentLang = lang;
        document.querySelectorAll('[data-i18n]').forEach((element) => {
            const key = element.dataset.i18n;
            if (translations[lang][key]) element.textContent = translations[lang][key];
        });
        document.title = t('page-title');
        document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
        langZhBtn.classList.toggle('active', lang === 'zh');
        langEnBtn.classList.toggle('active', lang === 'en');
        renderPreview();
    }

    function showStatus(message, type = 'success') {
        window.clearTimeout(statusTimer);
        statusMessage.textContent = message;
        statusMessage.className = `alert mt-4 mb-0 alert-${type}`;
        statusMessage.classList.remove('d-none');
        statusTimer = window.setTimeout(() => statusMessage.classList.add('d-none'), 3200);
    }

    function renderPreview() {
        window.clearTimeout(renderTimer);
        renderTimer = window.setTimeout(() => {
            const markdownText = markdownInput.value;
            copyTargetId = 0;
            if (!markdownText.trim()) {
                htmlPreview.innerHTML = `<p class="empty-preview">${escapeHtml(t('empty-preview'))}</p>`;
                return;
            }

            try {
                const rawHtml = marked.parse(markdownText);
                htmlPreview.innerHTML = DOMPurify.sanitize(rawHtml, {
                    USE_PROFILES: { html: true },
                    ADD_ATTR: ['target'],
                    FORBID_TAGS: ['img', 'picture', 'source', 'svg', 'video', 'audio', 'iframe']
                });
                renderMathInElement(htmlPreview, {
                    delimiters: [
                        { left: '$$', right: '$$', display: true },
                        { left: '$', right: '$', display: false },
                        { left: '\\(', right: '\\)', display: false },
                        { left: '\\[', right: '\\]', display: true }
                    ],
                    throwOnError: false,
                    strict: 'ignore',
                    ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option']
                });
                decoratePreview();
            } catch (error) {
                console.error(error);
                htmlPreview.innerHTML = `<p class="text-danger">${escapeHtml(t('render-failed'))}${escapeHtml(error.message)}</p>`;
            }
        }, 180);
    }

    function decoratePreview() {
        htmlPreview.querySelectorAll('table').forEach((table) => addBlockCopyControl(table, 'table', t('copy-table')));
        htmlPreview.querySelectorAll('p').forEach((paragraph) => {
            const hasInlineFormula = paragraph.querySelector('.katex') && !paragraph.querySelector('.katex-display');
            if (hasInlineFormula) addBlockCopyControl(paragraph, 'paragraph', t('copy-paragraph'));
        });

        htmlPreview.querySelectorAll('.katex').forEach((formula) => {
            const annotation = formula.querySelector('annotation[encoding="application/x-tex"]');
            if (!annotation || formula.dataset.formulaDecorated) return;
            formula.dataset.formulaDecorated = 'true';
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'formula-copy-button copy-control';
            button.dataset.latex = annotation.textContent;
            button.title = t('copy-formula');
            button.setAttribute('aria-label', t('copy-formula'));
            button.innerHTML = copyIcon();
            formula.insertAdjacentElement('afterend', button);
        });

        htmlPreview.querySelectorAll('.katex-display').forEach((formula) => {
            addBlockCopyControl(formula, 'formula', t('copy-block'));
        });
    }

    function addBlockCopyControl(target, type, label) {
        if (target.dataset.copyTarget) return;
        const id = `copy-target-${copyTargetId += 1}`;
        target.id = id;
        target.dataset.copyTarget = 'true';
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `block-copy-button copy-control copy-${type}`;
        button.dataset.targetId = id;
        button.title = label;
        button.setAttribute('aria-label', label);
        button.innerHTML = copyIcon();
        target.insertAdjacentElement('beforebegin', button);
    }

    function copyIcon() {
        return '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><rect x="9" y="9" width="10" height="10" rx="1.5"></rect><path d="M15 9V5.5A1.5 1.5 0 0 0 13.5 4h-9A1.5 1.5 0 0 0 3 5.5v9A1.5 1.5 0 0 0 4.5 16H9"></path></svg>';
    }

    async function copyRichContent(source, plainText, successMessage) {
        const copyRoot = source.cloneNode(true);
        copyRoot.querySelectorAll('.copy-control').forEach((control) => control.remove());
        applyWordStyles(copyRoot);
        const html = `<div>${copyRoot.outerHTML}</div>`;

        try {
            if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') throw new Error('Clipboard API unavailable');
            await navigator.clipboard.write([
                new ClipboardItem({
                    'text/html': new Blob([html], { type: 'text/html' }),
                    'text/plain': new Blob([plainText], { type: 'text/plain' })
                })
            ]);
            showStatus(successMessage, 'success');
        } catch (error) {
            console.warn('Rich clipboard API failed:', error);
            if (fallbackCopy(html)) {
                showStatus(t('copy-fallback'), 'warning');
            } else {
                showStatus(t('copy-failed'), 'danger');
            }
        }
    }

    function applyWordStyles(root) {
        root.querySelectorAll('table').forEach((table) => {
            table.style.borderCollapse = 'collapse';
            table.style.border = '1px solid #444';
            table.style.maxWidth = '100%';
            table.querySelectorAll('th, td').forEach((cell) => {
                cell.style.border = '1px solid #444';
                cell.style.padding = '6px 8px';
                cell.style.verticalAlign = 'top';
            });
        });
        root.querySelectorAll('pre').forEach((pre) => {
            pre.style.whiteSpace = 'pre-wrap';
            pre.style.border = '1px solid #d0d7de';
            pre.style.padding = '10px';
        });
        root.querySelectorAll('blockquote').forEach((quote) => {
            quote.style.borderLeft = '4px solid #6f7f95';
            quote.style.marginLeft = '0';
            quote.style.paddingLeft = '12px';
        });
    }

    function fallbackCopy(html) {
        const holder = document.createElement('div');
        holder.contentEditable = 'true';
        holder.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
        holder.innerHTML = html;
        document.body.appendChild(holder);
        const range = document.createRange();
        range.selectNodeContents(holder);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        let copied = false;
        try {
            copied = document.execCommand('copy');
        } finally {
            selection.removeAllRanges();
            holder.remove();
        }
        return copied;
    }

    async function copyFormula(latex) {
        try {
            await navigator.clipboard.writeText(latex);
            showStatus(t('copy-formula-success'), 'success');
        } catch (error) {
            const textarea = document.createElement('textarea');
            textarea.value = latex;
            document.body.appendChild(textarea);
            textarea.select();
            const copied = document.execCommand('copy');
            textarea.remove();
            showStatus(copied ? t('copy-formula-success') : t('copy-failed'), copied ? 'success' : 'danger');
        }
    }

    function escapeHtml(value) {
        const node = document.createElement('span');
        node.textContent = value;
        return node.innerHTML;
    }

    markdownInput.addEventListener('input', renderPreview);
    clearButton.addEventListener('click', () => {
        window.clearTimeout(statusTimer);
        markdownInput.value = '';
        statusMessage.classList.add('d-none');
        renderPreview();
        markdownInput.focus();
    });
    copyAllButton.addEventListener('click', () => {
        if (!markdownInput.value.trim()) return;
        copyRichContent(htmlPreview, markdownInput.value, t('copy-success'));
    });
    htmlPreview.addEventListener('click', (event) => {
        const formulaButton = event.target.closest('.formula-copy-button');
        if (formulaButton) {
            copyFormula(formulaButton.dataset.latex);
            return;
        }
        const copyButton = event.target.closest('.block-copy-button');
        if (copyButton) {
            const target = document.getElementById(copyButton.dataset.targetId);
            if (target) copyRichContent(target, target.innerText || target.textContent, t('copy-part-success'));
        }
    });
    langZhBtn.addEventListener('click', () => applyTranslations('zh'));
    langEnBtn.addEventListener('click', () => applyTranslations('en'));

    applyTranslations(currentLang);
});
