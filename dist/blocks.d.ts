import { BlockContent, BlockNode, Inline, InlineNode, LabelType } from './core.js';
export declare const paragraph: (t: Inline) => BlockNode;
export declare const p: (t: Inline) => BlockNode;
export declare function heading(level: number, t: Inline): BlockNode;
export declare function pre(text: string, language?: string): BlockNode;
export declare const footer: (t: Inline) => BlockNode;
export declare const divider: () => BlockNode;
export declare const mathBlock: (latex: string) => BlockNode;
export declare const thinking: (text: Inline) => BlockNode;
export declare const anchor: (name: string) => BlockNode;
export interface ListItem {
    content: Inline | BlockContent;
    checkbox?: boolean;
    checked?: boolean;
    value?: number;
    type?: LabelType;
}
export type ListItemInput = Inline | BlockContent | ListItem;
export interface ListOptions {
    ordered?: boolean;
    start?: number;
    reversed?: boolean;
    type?: LabelType;
}
export declare function list(items: readonly ListItemInput[], options?: ListOptions): BlockNode;
/** Extracts a flat list of BlockNode from Inline | BlockContent */
export declare function extractBlocks(content: Inline | BlockContent): BlockNode[];
export interface BlockquoteOptions {
    expandable?: boolean;
}
export declare function blockquote(content: Inline | BlockContent, credit?: Inline, options?: BlockquoteOptions): BlockNode;
export declare function pullquote(text: Inline, credit?: Inline): BlockNode;
export interface ButtonRowOptions {
    align?: 'left' | 'center' | 'right';
}
export declare function buttonRow(buttons: readonly InlineNode[], options?: ButtonRowOptions): BlockNode;
export interface TableCell {
    content?: Inline;
    header?: boolean;
    colspan?: number;
    rowspan?: number;
    align?: 'left' | 'center' | 'right';
    valign?: 'top' | 'middle' | 'bottom';
}
export type TableCellInput = Inline | TableCell;
export interface TableOptions {
    bordered?: boolean;
    striped?: boolean;
    compact?: boolean;
    caption?: Inline;
}
export declare function table(rows: readonly (readonly TableCellInput[])[], options?: TableOptions): BlockNode;
export declare function details(summary: Inline, content: Inline | BlockContent, opts?: {
    open?: boolean;
}): BlockNode;
export interface MapOptions {
    caption?: Inline;
    credit?: Inline;
}
export declare function map(lat: number, long: number, zoom: number, opts?: MapOptions): BlockNode;
//# sourceMappingURL=blocks.d.ts.map
