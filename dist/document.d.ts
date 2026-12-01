import { BlockContent, BlockNode, Inline } from './core.js';
export interface InputRichMessage {
    html?: string;
    markdown?: string;
    is_rtl?: boolean;
    skip_entity_detection?: boolean;
}
export interface DocumentOptions {
    isRtl?: boolean;
    skipEntityDetection?: boolean;
}
export declare class RichDocument {
    private readonly _blocks;
    constructor(_blocks: readonly BlockNode[]);
    get blocks(): readonly BlockNode[];
    toHTML(): string;
    validate(): this;
    toInputRichMessage(opts?: DocumentOptions): InputRichMessage;
}
export declare function doc(...content: BlockContent[]): RichDocument;
export type FmtValue = Inline | BlockContent | RichDocument | null | undefined | false;
export declare function fmtRich(strings: TemplateStringsArray, ...values: FmtValue[]): RichDocument;
//# sourceMappingURL=document.d.ts.map