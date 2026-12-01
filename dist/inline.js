import { escapeText, escapeAttr, inline, renderInline, wrap } from './core.js';
// ----- inline builders (RichText.*) ----------------------------------------
export const bold = (t) => wrap('b', t);
export const italic = (t) => wrap('i', t);
export const underline = (t) => wrap('u', t);
export const strike = (t) => wrap('s', t);
export const code = (t) => wrap('code', t);
export const marked = (t) => wrap('mark', t);
export const sub = (t) => wrap('sub', t);
export const sup = (t) => wrap('sup', t);
export const spoiler = (t) => wrap('tg-spoiler', t);
export const br = () => inline(() => '<br>');
export const unsafeRawInline = (input) => inline(() => input);
export const link = (t, url) => inline(() => `<a href="${escapeAttr(url)}">${renderInline(t)}</a>`);
export const email = (t, address) => inline(() => `<a href="mailto:${escapeAttr(address)}">${renderInline(t)}</a>`);
export const phone = (t, number) => inline(() => `<a href="tel:${escapeAttr(number)}">${renderInline(t)}</a>`);
export const userMention = (t, userId) => inline(() => `<a href="tg://user?id=${escapeAttr(String(userId))}">${renderInline(t)}</a>`);
export const emoji = (emojiId, alt) => inline(() => `<tg-emoji emoji-id="${escapeAttr(emojiId)}">${escapeText(alt)}</tg-emoji>`);
export const dateTime = (t, unix, format) => inline(() => `<tg-time unix="${unix}" format="${escapeAttr(format)}">${renderInline(t)}</tg-time>`);
export const math = (latex) => inline(() => `<tg-math>${escapeText(latex)}</tg-math>`);
export const anchorLink = (t, anchorName = '') => inline(() => `<a href="#${escapeAttr(anchorName)}">${renderInline(t)}</a>`);
export const reference = (t, name) => inline(() => `<tg-reference name="${escapeAttr(name)}">${renderInline(t)}</tg-reference>`);
export const referenceLink = (t, name) => inline(() => `<a href="#${escapeAttr(name)}">${renderInline(t)}</a>`);
function buttonAttrs(options) {
    const attrs = [`type="${options.type}"`];
    const add = (name, value) => {
        if (value !== undefined)
            attrs.push(`${name}="${escapeAttr(value)}"`);
    };
    if (options.style)
        add('style', options.style);
    add('url', options.url);
    add('data', options.data);
    add('forward-text', options.forwardText);
    add('query', options.query);
    add('text', options.text);
    for (const [key, attr] of [
        ['requestWriteAccess', 'request-write-access'],
        ['allowUserChats', 'allow-user-chats'],
        ['allowBotChats', 'allow-bot-chats'],
        ['allowGroupChats', 'allow-group-chats'],
        ['allowChannelChats', 'allow-channel-chats'],
    ]) {
        if (options[key])
            attrs.push(attr);
    }
    return attrs.join(' ');
}
export const button = (content, options) => inline(() => `<tg-button ${buttonAttrs(options)}>${renderInline(content)}</tg-button>`);
