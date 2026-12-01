export declare class TgRichError extends Error {
    constructor(message: string);
}
declare const KIND: unique symbol;
export interface InlineNode {
    readonly [KIND]: 'inline';
    render(): string;
}
export interface BlockNode {
    readonly [KIND]: 'block';
    render(): string;
    readonly _meta?: BlockMeta;
}
export type Inline = string | number | InlineNode | readonly Inline[];
export type BlockContent = BlockNode | readonly BlockContent[];
export type LabelType = 'a' | 'A' | 'i' | 'I' | '1';
export interface ListItemMeta {
    content: Inline | BlockContent;
    checkbox?: boolean;
    checked?: boolean;
    value?: number;
    type?: LabelType;
}
interface BlockMeta {
    children?: readonly BlockNode[];
    items?: readonly ListItemMeta[];
    rows?: number;
}
export declare function isInlineNode(v: unknown): v is InlineNode;
export declare function isBlockNode(v: unknown): v is BlockNode;
export declare function escapeText(s: string): string;
export declare const escapeAttr: typeof escapeText;
export declare function stripTagsToText(html: string): string;
export declare function renderInline(content: Inline): string;
export declare function renderFlow(content: Inline | BlockContent): string;
export declare function inline(render: () => string): InlineNode;
export declare function block(render: () => string, meta?: BlockMeta): BlockNode;
export declare function wrap(name: string, content: Inline): InlineNode;
export {};
//# sourceMappingURL=core.d.ts.map