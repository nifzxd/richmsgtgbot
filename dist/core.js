// Shared node model, rendering primitives, and escaping utilities.
export class TgRichError extends Error {
    constructor(message) {
        super(message);
        this.name = 'TgRichError';
    }
}
// ----- node model ----------------------------------------------------------
const KIND = Symbol('tgrich.kind');
export function isInlineNode(v) {
    return typeof v === 'object' && v !== null && v[KIND] === 'inline';
}
export function isBlockNode(v) {
    return typeof v === 'object' && v !== null && v[KIND] === 'block';
}
// ----- escaping (always-safe subset) ---------------------------------------
const ESC = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
};
export function escapeText(s) {
    return s.replace(/[&<>"']/g, (c) => ESC[c]);
}
export const escapeAttr = escapeText;
// reverse of escapeText, used only for length estimation in validate()
const UNESC = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
};
export function stripTagsToText(html) {
    const noTags = html.replace(/<[^>]*>/g, '');
    return noTags.replace(/&(?:amp|lt|gt|quot|#39);/g, (m) => UNESC[m] ?? m);
}
// ----- renderers -----------------------------------------------------------
export function renderInline(content) {
    if (typeof content === 'string')
        return escapeText(content);
    if (typeof content === 'number')
        return escapeText(String(content));
    if (Array.isArray(content))
        return content.map(renderInline).join('');
    if (isInlineNode(content))
        return content.render();
    throw new TgRichError(`Invalid inline content: ${String(content)}`);
}
export function renderFlow(content) {
    if (Array.isArray(content))
        return content.map((c) => renderFlow(c)).join('');
    if (isBlockNode(content))
        return content.render();
    return renderInline(content);
}
export function inline(render) {
    return { [KIND]: 'inline', render };
}
export function block(render, meta) {
    return { [KIND]: 'block', render, _meta: meta };
}
export function wrap(name, content) {
    return inline(() => `<${name}>${renderInline(content)}</${name}>`);
}
