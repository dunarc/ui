export type XAssetKind = 'image' | 'pdf' | 'file';

export type XAsset = {
    id: string | number;
    name: string;
    /** Address of the file itself. */
    url: string;
    /** Worked out from the name when missing. */
    kind?: XAssetKind;
    /** Such as "240 KB". */
    size?: string;
    /** Leave out to hide the download button. */
    downloadUrl?: string | null;
    /** Small label on the tile. */
    badge?: string;
    removable?: boolean;
};

export function assetKind(asset: Pick<XAsset, 'kind' | 'name'>): XAssetKind {
    if (asset.kind) {
        return asset.kind;
    }

    const extension = asset.name.split('.').pop()?.toLowerCase() ?? '';

    return extension === 'pdf' ? 'pdf' : ['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'svg'].includes(extension) ? 'image' : 'file';
}
