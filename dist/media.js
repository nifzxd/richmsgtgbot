import { block, escapeAttr, renderInline } from './core.js';
function mediaElement(tag, url, spoiler) {
    const sp = spoiler ? ' tg-spoiler' : '';
    return tag === 'img'
        ? `<img src="${escapeAttr(url)}"${sp}/>`
        : `<${tag} src="${escapeAttr(url)}"${sp}></${tag}>`;
}
export function captionMarkup(opts) {
    const cap = opts.caption !== undefined ? renderInline(opts.caption) : '';
    const cred = opts.credit !== undefined ? `<cite>${renderInline(opts.credit)}</cite>` : '';
    return `<figcaption>${cap}${cred}</figcaption>`;
}
function mediaBlock(tag, url, opts = {}) {
    return block(() => {
        const el = mediaElement(tag, url, opts.spoiler);
        if (opts.caption === undefined && opts.credit === undefined)
            return el;
        return `<figure>${el}${captionMarkup(opts)}</figure>`;
    });
}
export function document(url, opts = {}) {
    return block(() => {
        const el = `<tg-document src="${escapeAttr(url)}"></tg-document>`;
        if (opts.caption === undefined && opts.credit === undefined)
            return el;
        return `<figure>${el}${captionMarkup(opts)}</figure>`;
    });
}
export const photo = (url, opts) => mediaBlock('img', url, opts);
export const video = (url, opts) => mediaBlock('video', url, opts);
export const animation = (url, opts) => mediaBlock('video', url, opts);
export const audio = (url, opts) => mediaBlock('audio', url, opts);
export const voice = (url, opts) => mediaBlock('audio', url, opts);
function gallery(tag, items, opts = {}) {
    return block(() => {
        const els = items
            .map((it) => mediaElement(it.type === 'video' ? 'video' : 'img', it.url, it.spoiler))
            .join('');
        const cap = opts.caption !== undefined || opts.credit !== undefined ? captionMarkup(opts) : '';
        return `<${tag}>${els}${cap}</${tag}>`;
    });
}
export const collage = (i, o) => gallery('tg-collage', i, o);
export const slideshow = (i, o) => gallery('tg-slideshow', i, o);
