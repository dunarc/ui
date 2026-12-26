/**
 * Every picture the docs show, in one place, named for what it shows.
 * The photos come from Unsplash and are free to use; media-credits.md names each photographer.
 * Change a picture here and every demo follows.
 */

/** The people in our examples. The names are made up; the photos are of other people. */
export const people = {
    ada: { name: 'Ada Okafor', src: '/images/people/woman-1.webp' },
    chioma: { name: 'Chioma Eze', src: '/images/people/woman-2.webp' },
    grace: { name: 'Grace Nwosu', src: '/images/people/woman-3.webp' },
    zainab: { name: 'Zainab Musa', src: '/images/people/woman-4.webp' },
    sara: { name: 'Sara Lindqvist', src: '/images/people/woman-5.webp' },
    noor: { name: 'Noor Malik', src: '/images/people/woman-6.webp' },
    tunde: { name: 'Tunde Bello', src: '/images/people/man-1.webp' },
    nnamdi: { name: 'Nnamdi Musa', src: '/images/people/man-2.webp' },
    kelechi: { name: 'Kelechi Obi', src: '/images/people/man-3.webp' },
    femi: { name: 'Femi Adewale', src: '/images/people/man-4.webp' },
    david: { name: 'David Cole', src: '/images/people/man-5.webp' },
    leo: { name: 'Leo Martins', src: '/images/people/man-6.webp' },
};

/** A home for sale, room by room. */
export const homePhotos = {
    front: '/images/homes/front.webp',
    livingRoom: '/images/homes/living-room.webp',
    /** The same photo before editing. */
    livingRoomBefore: '/images/homes/living-room-before.webp',
    kitchen: '/images/homes/kitchen.webp',
    bedroom: '/images/homes/bedroom.webp',
    garden: '/images/homes/garden.webp',
    bathroom: '/images/homes/bathroom.webp',
    diningRoom: '/images/homes/dining-room.webp',
    balcony: '/images/homes/balcony.webp',
};

/** Places in Nigeria. */
export const placePhotos = {
    lagosIsland: '/images/places/lagos-island.webp',
    lekkiBridge: '/images/places/lekki-bridge.webp',
    street: '/images/places/street.webp',
    lagoon: '/images/places/lagoon.webp',
    town: '/images/places/town.webp',
    train: '/images/places/train.webp',
};

/** Things a shop sells, in square photos. */
export const shopPhotos = {
    headphones: '/images/shop/headphones.webp',
    shoe: '/images/shop/shoe.webp',
    watch: '/images/shop/watch.webp',
    watchBox: '/images/shop/watch-box.webp',
    whiteShoes: '/images/shop/white-shoes.webp',
    ankara: '/images/shop/ankara.webp',
    clutch: '/images/shop/clutch.webp',
};

/** Food, farms and markets. */
export const foodPhotos = {
    jollof: '/images/food/jollof.webp',
    vegetableSoup: '/images/food/vegetable-soup.webp',
    egusi: '/images/food/egusi.webp',
    peppers: '/images/food/peppers.webp',
    spread: '/images/food/spread.webp',
    soups: '/images/food/soups.webp',
    farmer: '/images/farm/farmer.webp',
    planting: '/images/farm/planting.webp',
    rows: '/images/farm/rows.webp',
    dryingGrain: '/images/farm/drying-grain.webp',
    fruitMarket: '/images/farm/fruit-market.webp',
    tomatoes: '/images/farm/tomatoes.webp',
};

/** Files that are not photos, for the media library: a video made from the home photos, three short tunes we made, and documents. */
export const mediaFiles = {
    houseTour: '/media/house-tour.mp4',
    shopJingle: '/media/shop-jingle.mp3',
    marketTune: '/media/market.mp3',
    lagoonTune: '/media/lagoon.mp3',
    priceList: '/media/price-list-2027.pdf',
    deliveryTerms: '/media/delivery-terms.docx',
    priceSheet: '/media/price-list.csv',
};

/** A lesson of a minute, made from the home photos, with captions we wrote. */
export const lesson = {
    sources: [
        { src: '/media/lesson-720.mp4', height: 720 },
        { src: '/media/lesson-360.mp4', height: 360 },
    ],
    captions: [{ src: '/media/lesson.en.vtt', lang: 'en', label: 'English', default: true }],
    chapters: [
        { start: 0, title: 'Start outside', image: homePhotos.front },
        { start: 12, title: 'Living room', image: homePhotos.livingRoom },
        { start: 24, title: 'Kitchen', image: homePhotos.kitchen },
        { start: 36, title: 'Bedroom', image: homePhotos.bedroom },
        { start: 48, title: 'Garden', image: homePhotos.garden },
    ],
};

/** Big Buck Bunny, a free film from the Blender Foundation, on YouTube and Vimeo. */
export const film = {
    youtube: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    vimeo: 'https://vimeo.com/1084537',
    poster: '/media/big-buck-bunny.webp',
};

/** Logos of made-up businesses: a shop, and a customer that sells office furniture. */
/** Clips we made for the Tour page from scenes drawn with the site's own look. Each has an AV1 file, an H.264 file for other browsers, and a poster. */
function clip(name: string) {
    return {
        video: [
            { src: `/media/tour/${name}.av1.mp4`, type: 'video/mp4; codecs=av01.0.08M.08' },
            { src: `/media/tour/${name}.mp4`, type: 'video/mp4' },
        ],
        poster: `/media/tour/${name}.jpg`,
    };
}

export const tourClips = {
    /** A tour gliding through three steps on an invoices screen. */
    glide: clip('glide'),
    /** Copy page pressed, then its menu, then Open in Claude. */
    copy: clip('copy'),
    /** Hints pulsing on an orders table, one tip opened. */
    hints: clip('hints'),
};

export const shopLogo = '/images/kola-logo.svg';
export const companyLogo = '/images/acme-logo.svg';
