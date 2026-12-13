import type { XMediaItem } from '@/components/x/media-picker';
import { homePhotos } from '../../media';

/** Photos already in the media library, as your server would send them. */
export const library: XMediaItem[] = [
    { id: 1, name: 'Front of the house', url: homePhotos.front },
    { id: 2, name: 'Living room', url: homePhotos.livingRoom },
    { id: 3, name: 'Kitchen', url: homePhotos.kitchen },
    { id: 4, name: 'Bedroom', url: homePhotos.bedroom },
    { id: 5, name: 'Garden', url: homePhotos.garden },
    { id: 6, name: 'Bathroom', url: homePhotos.bathroom },
    { id: 7, name: 'Dining room', url: homePhotos.diningRoom },
    { id: 8, name: 'Balcony', url: homePhotos.balcony },
];

/** The media library the chooser opens, with uploads that stay in the page. */
export { logoFiles, sampleFiles, useBrowserLibrary } from '../media-library/library';
