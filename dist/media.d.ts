import { BlockNode, Inline } from './core.js';
export interface MediaOptions {
    caption?: Inline;
    credit?: Inline;
    spoiler?: boolean;
}
export declare function captionMarkup(opts: MediaOptions): string;
export declare function document(url: string, opts?: MediaOptions): BlockNode;
export declare const photo: (url: string, opts?: MediaOptions) => BlockNode;
export declare const video: (url: string, opts?: MediaOptions) => BlockNode;
export declare const animation: (url: string, opts?: MediaOptions) => BlockNode;
export declare const audio: (url: string, opts?: MediaOptions) => BlockNode;
export declare const voice: (url: string, opts?: MediaOptions) => BlockNode;
export interface GalleryItem {
    url: string;
    type?: 'photo' | 'video';
    spoiler?: boolean;
}
export interface GalleryOptions {
    caption?: Inline;
    credit?: Inline;
}
export declare const collage: (i: readonly GalleryItem[], o?: GalleryOptions) => BlockNode;
export declare const slideshow: (i: readonly GalleryItem[], o?: GalleryOptions) => BlockNode;
//# sourceMappingURL=media.d.ts.map