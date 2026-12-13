import { ref } from 'vue';
import { defineMediaLibrary, filterMedia, readMediaInfo, type XMediaFile, type XMediaFolder, type XMediaId, type XMediaStockPhoto } from '@/components/x/media-library';
import { companyLogo, foodPhotos, homePhotos, mediaFiles, people, placePhotos, shopLogo, shopPhotos } from '../../media';

const ada = { name: people.ada.name, avatar: people.ada.src };
const kelechi = { name: people.kelechi.name, avatar: people.kelechi.src };

type Photo = [url: string, name: string, width: number, height: number, size: number, day: number, alt: string];

const photos: Photo[] = [
    [homePhotos.livingRoom, 'living-room.jpg', 1200, 633, 151078, 12, 'A bright living room with a grey sofa, wooden floor and tall windows.'],
    [homePhotos.front, 'front.jpg', 1200, 933, 105816, 12, 'A modern house at dusk with its lights on.'],
    [homePhotos.kitchen, 'kitchen.jpg', 1200, 800, 108504, 11, 'An open kitchen with white cupboards and a wooden table.'],
    [shopPhotos.watch, 'steel-watch.jpg', 1000, 1000, 180818, 10, 'A silver watch with a brown leather strap.'],
    [placePhotos.lagosIsland, 'lagos-island.jpg', 1200, 675, 210812, 10, 'Tall buildings on Lagos Island seen from above.'],
    [foodPhotos.jollof, 'jollof.jpg', 1200, 800, 129638, 9, 'Jollof rice with grilled fish on a plate.'],
    [shopPhotos.ankara, 'ankara.jpg', 1000, 1000, 268616, 9, 'Folded Ankara fabric in bright patterns.'],
    [homePhotos.garden, 'garden.jpg', 1200, 900, 442312, 8, 'A patio with a table, chairs and plants.'],
    [shopPhotos.headphones, 'headphones.jpg', 1000, 1000, 131972, 7, ''],
    [placePhotos.lekkiBridge, 'lekki-bridge.jpg', 1200, 801, 126068, 6, 'The Lekki bridge lit up at night.'],
    [shopPhotos.clutch, 'denim-clutch.jpg', 1000, 1000, 174960, 5, ''],
    [foodPhotos.peppers, 'peppers.jpg', 1200, 800, 158032, 4, 'Red peppers on a black tray.'],
    [homePhotos.bedroom, 'bedroom.jpg', 1200, 675, 133560, 3, ''],
    [shopPhotos.whiteShoes, 'white-trainers.jpg', 1000, 1000, 175300, 2, ''],
];

const day = (number: number) => `2026-12-${String(number).padStart(2, '0')}T10:${String(number * 3).padStart(2, '0')}:00Z`;

/** A small library with every kind of file: pictures, a video, a tune, a PDF, a Word file and a spreadsheet. */
export const sampleFiles: XMediaFile[] = [
    ...photos.map(([url, name, width, height, size, number, alt], index): XMediaFile => ({
        id: index + 1,
        name,
        url,
        mime: 'image/jpeg',
        size,
        width,
        height,
        alt,
        title: name.replace(/\.\w+$/, '').replace(/-/g, ' ').replace(/^./, (letter) => letter.toUpperCase()),
        createdAt: day(number),
        uploadedBy: index % 3 === 1 ? kelechi : ada,
        folder: url.includes('/homes/') ? 'listings' : url.includes('/shop/') ? 'products' : null,
        usages: name === 'living-room.jpg' ? [{ label: 'Listing: 3-bed flat in Lekki', url: '#listing' }, { label: 'Page: About us', url: '#about' }] : undefined,
    })),
    { id: 101, name: 'house-tour.mp4', url: mediaFiles.houseTour, thumbUrl: homePhotos.front, mime: 'video/mp4', size: 638517, width: 960, height: 540, duration: 12.5, createdAt: day(11), uploadedBy: kelechi, folder: 'listings' },
    { id: 102, name: 'price-list-2027.pdf', url: mediaFiles.priceList, mime: 'application/pdf', size: 6547, pages: 4, createdAt: day(8), uploadedBy: ada, folder: 'documents' },
    { id: 103, name: 'shop-jingle.mp3', url: mediaFiles.shopJingle, mime: 'audio/mpeg', size: 203799, duration: 16.9, createdAt: day(6), uploadedBy: kelechi },
    { id: 104, name: 'delivery-terms.docx', url: mediaFiles.deliveryTerms, mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 1160, createdAt: day(5), uploadedBy: ada, folder: 'documents' },
    { id: 105, name: 'price-list.csv', url: mediaFiles.priceSheet, mime: 'text/csv', size: 127, createdAt: day(4), uploadedBy: ada, folder: 'documents' },
];

/** Two logos, for a logo picker. Start the library with them: useBrowserLibrary([...logoFiles, ...sampleFiles]). */
export const logoFiles: XMediaFile[] = [
    { id: 'kola-logo', name: 'kola-logo.svg', title: 'Kola logo', url: shopLogo, mime: 'image/svg+xml', size: 989, width: 512, height: 512, alt: 'Kola logo', createdAt: day(12), uploadedBy: ada },
    { id: 'acme-logo', name: 'acme-logo.svg', title: 'Acme logo', url: companyLogo, mime: 'image/svg+xml', size: 602, width: 256, height: 256, alt: 'Acme logo', createdAt: day(7), uploadedBy: kelechi },
];

type Stock = [url: string, name: string, width: number, height: number, alt: string, words: string, author: string, username: string];

/**
 * What the stock search finds in the examples: the Unsplash photos this site already shows, with their real
 * photographers. A real search asks Unsplash through your server: see "Stock photos from Unsplash".
 */
const stockPhotos: Stock[] = [
    [homePhotos.front, 'modern-house.jpg', 1200, 933, 'A modern house at dusk with its lights on.', 'home house exterior building night', 'Arthur BAUDRY', 'bipow'],
    [homePhotos.livingRoom, 'living-room.jpg', 1200, 633, 'A bright living room with a grey sofa.', 'home interior sofa lounge', 'Spacejoy', 'spacejoy'],
    [homePhotos.kitchen, 'kitchen.jpg', 1200, 800, 'An open kitchen with white cupboards and a wooden table.', 'home interior cooking', 'Jakob Owens', 'jakobowens1'],
    [homePhotos.bedroom, 'bedroom.jpg', 1200, 675, 'A bedroom with a made bed and art on the wall.', 'home interior bed', 'Spacejoy', 'spacejoy'],
    [homePhotos.bathroom, 'bathroom.jpg', 1200, 800, 'A modern bathroom with marble and a large plant.', 'home interior marble', 'Clay Banks', 'claybanks'],
    [homePhotos.diningRoom, 'dining-room.jpg', 1200, 800, 'A white and black dining table with chairs.', 'home interior table', 'Claire Rendall', 'clairerendalldesign'],
    [homePhotos.garden, 'garden.jpg', 1200, 900, 'A patio with a table, chairs and a bench.', 'home outdoor patio plants', 'Nick Night', 'nicknight'],
    [homePhotos.balcony, 'balcony.jpg', 1200, 800, 'White furniture on a balcony in front of a building.', 'home outdoor apartment', 'Zoshua Colah', 'zoshuacolah'],
    [placePhotos.lagosIsland, 'lagos-island.jpg', 1200, 675, 'Tall buildings on Lagos Island seen from above.', 'lagos nigeria city aerial', 'Nupo Deyon Daniel', 'thewallpaperguy_'],
    [placePhotos.lekkiBridge, 'lekki-bridge.jpg', 1200, 801, 'A large bridge over the water at night.', 'lagos nigeria city lekki', 'Opeyemi Adisa', 'niceyem'],
    [placePhotos.street, 'street.jpg', 1200, 800, 'People and cars on a busy street.', 'lagos nigeria city traffic', 'Muhammad-Taha Ibrahim', 'planeteelevene'],
    [placePhotos.lagoon, 'lagoon.jpg', 1200, 800, 'People riding a boat on the water.', 'lagos nigeria boat water', 'sheyi owolabi', 'sheystics'],
    [placePhotos.town, 'town.jpg', 1200, 800, 'Houses on a green field below a mountain.', 'nigeria aerial landscape', 'Ovinuchi Ejiohuo', 'oviidaniel'],
    [placePhotos.train, 'train.jpg', 1200, 763, 'A green and white train pulling into a station.', 'nigeria railway travel', 'Baqeer Gashua', 'baqeer'],
    [shopPhotos.headphones, 'headphones.jpg', 1000, 1000, 'Headphones on a plain background.', 'product shop audio', 'Workperch', 'workperch'],
    [shopPhotos.shoe, 'sneaker.jpg', 1000, 1000, 'A sneaker in the sand.', 'product shop shoe fashion', 'van asten maarten', 'veuge'],
    [shopPhotos.watch, 'watch.jpg', 1000, 1000, 'A silver watch with a brown leather strap.', 'product shop fashion', 'Sayan Majhi', 'minimalsayan'],
    [shopPhotos.watchBox, 'watch-box.jpg', 1000, 1000, 'A black watch in its case.', 'product shop fashion', 'Josh Marshall', 'cy_entertainment'],
    [shopPhotos.whiteShoes, 'white-shoes.jpg', 1000, 1000, 'A pair of white shoes next to socks.', 'product shop shoe sneaker fashion', 'Vitaliy Izonin', 'ibrad_davis'],
    [shopPhotos.ankara, 'ankara.jpg', 1000, 1000, 'Folded Ankara fabric in bright patterns.', 'product shop fabric textile fashion', 'Patrick Mueller', 'pietyo'],
    [shopPhotos.clutch, 'denim-clutch.jpg', 1000, 1000, 'A denim clutch and beaded bracelets.', 'product shop bag fashion', 'Divaris Shirichena', 'divaris'],
    [foodPhotos.jollof, 'jollof.jpg', 1200, 800, 'Jollof rice with grilled fish.', 'food rice dinner nigerian', 'Keesha\'s Kitchen', 'keeshasskitchen'],
    [foodPhotos.vegetableSoup, 'vegetable-soup.jpg', 1200, 800, 'A white bowl of green vegetable soup.', 'food soup nigerian', 'Femoree', 'femoree'],
    [foodPhotos.egusi, 'egusi.jpg', 1200, 1037, 'Hands holding a bowl of egusi soup.', 'food soup nigerian', 'Tosan Dudun', 'babadudu19'],
    [foodPhotos.peppers, 'peppers.jpg', 1200, 800, 'Red peppers on a black tray.', 'food market vegetables', 'Dennis Irorere', 'denironyx'],
    [foodPhotos.spread, 'food-spread.jpg', 1200, 900, 'Dishes of rice and yam on a table.', 'food dinner nigerian', 'Rejoice Denhere', 'triolette'],
    [foodPhotos.soups, 'soups.jpg', 1200, 983, 'Four bowls of soup on a table.', 'food soup nigerian', 'Gourmet Lenz', 'gourmetlenz'],
    [foodPhotos.farmer, 'farmer.jpg', 1200, 801, 'A farmer tending crops in a green field.', 'farm crops agriculture', 'Richard Nyoni', 'richard_nyoni'],
    [foodPhotos.planting, 'planting.jpg', 1200, 800, 'A woman carrying a baby on her back while planting.', 'farm agriculture', 'Annie Spratt', 'anniespratt'],
    [foodPhotos.rows, 'crop-rows.jpg', 1200, 800, 'Rows of green plants beside a road.', 'farm crops agriculture', 'Tayla Kohler', 'taylaktictac'],
    [foodPhotos.dryingGrain, 'drying-grain.jpg', 1200, 900, 'People drying grain on a large rug.', 'farm agriculture harvest', 'Joel Friedrich', 'equestianologist'],
    [foodPhotos.fruitMarket, 'fruit-market.jpg', 1200, 800, 'Fruit piled up at a market.', 'food market farm', 'Jacopo Maiarelli', 'ja_ma'],
    [foodPhotos.tomatoes, 'tomatoes.jpg', 1200, 896, 'Red tomatoes at a market.', 'food market farm vegetables', 'Brian Matangelo', 'bmatangelo'],
];

/** Unsplash asks for these on every link back to it. */
const utm = '?utm_source=dunarc_ui&utm_medium=referral';

const stock: (XMediaStockPhoto & { words: string })[] = stockPhotos.map(([url, name, width, height, alt, words, author, username], index) => ({
    id: `stock-${index + 1}`,
    url,
    name,
    alt,
    width,
    height,
    author: { name: author, url: `https://unsplash.com/@${username}${utm}` },
    site: { name: 'Unsplash', url: `https://unsplash.com/${utm}` },
    words: `${name} ${alt} ${words}`.toLowerCase(),
}));

const stockPerPage = 12;

const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

/**
 * A media library that lives in this page, for the examples. Uploads and changes stay in the browser
 * and are gone when the page reloads. A real one calls your server: see "With Laravel".
 */
export function useBrowserLibrary(start: XMediaFile[] = sampleFiles) {
    const files = ref<XMediaFile[]>(start.map((file) => ({ ...file })));
    const folders = ref([
        { id: 'listings', label: 'Listings' },
        { id: 'products', label: 'Products' },
        { id: 'documents', label: 'Documents' },
    ]);
    /** The first version of each edited or replaced file, for "Restore original". */
    const originals = new Map<XMediaId, XMediaFile>();
    let nextId = 1000;

    const change = (id: XMediaId, fields: Partial<XMediaFile>) => {
        files.value = files.value.map((file) => (file.id === id ? { ...file, ...fields } : file));

        return files.value.find((file) => file.id === id)!;
    };

    async function fromFile(file: File, progress?: (percent: number) => void, signal?: AbortSignal): Promise<Partial<XMediaFile>> {
        for (let percent = 0; percent <= 100; percent += 10) {
            await wait(110);

            if (signal?.aborted) {
                throw new Error('Stopped');
            }

            progress?.(percent);
        }

        return { url: URL.createObjectURL(file), thumbUrl: null, mime: file.type, size: file.size, ...(await readMediaInfo(file)) };
    }

    const library = defineMediaLibrary({
        async list(query) {
            await wait(200);

            const found = filterMedia(files.value, query);

            return { files: found.slice((query.page - 1) * query.perPage, query.page * query.perPage), total: found.length };
        },
        async upload(file, { progress, signal, folder }) {
            const saved = { id: nextId++, name: file.name, createdAt: new Date().toISOString(), uploadedBy: ada, folder, ...(await fromFile(file, progress, signal)) } as XMediaFile;

            files.value = [saved, ...files.value];

            return saved;
        },
        async update(id, fields) {
            await wait(300);

            return change(id, fields);
        },
        async remove(ids) {
            await wait(300);
            files.value = files.value.filter((file) => !ids.includes(file.id));
        },
        async replace(id, file, { edited }) {
            const current = files.value.find((item) => item.id === id)!;

            if (!originals.has(id)) {
                originals.set(id, { ...current });
            }

            return change(id, { ...(await fromFile(file)), edited });
        },
        async restore(id) {
            await wait(300);

            const original = originals.get(id)!;

            originals.delete(id);

            return change(id, { ...original, ...pick(files.value.find((file) => file.id === id)!), edited: false });
        },
        async createFolder(name) {
            folders.value = [...folders.value, { id: name.toLowerCase().replace(/\W+/g, '-'), label: name }];
        },
        async move(ids, folder) {
            files.value = files.value.map((file) => (ids.includes(file.id) ? { ...file, folder } : file));
        },
        async fromUrl(url) {
            await wait(600);

            const name = new URL(url, location.href).pathname.split('/').pop() || 'download';
            const saved: XMediaFile = { id: nextId++, name, url, createdAt: new Date().toISOString(), uploadedBy: ada };

            files.value = [saved, ...files.value];

            return saved;
        },
        stock: {
            /** Finds photos with any of the words, best matches first, a page at a time. */
            async search(text: string, page: number) {
                await wait(300);

                const words = text.toLowerCase().split(/\s+/).filter(Boolean);
                const found = stock
                    .map((photo) => ({ photo, score: words.filter((word) => photo.words.includes(word)).length }))
                    .filter(({ score }) => score > 0)
                    .sort((a, b) => b.score - a.score)
                    .map(({ photo }) => photo);

                return { results: found.slice((page - 1) * stockPerPage, page * stockPerPage), total: found.length };
            },
            /** Keeps the photo where it is, with the credit in the caption, as Unsplash asks. */
            async save(photo: XMediaStockPhoto) {
                await wait(500);

                const saved: XMediaFile = {
                    id: nextId++,
                    name: photo.name ?? 'photo.jpg',
                    url: photo.url,
                    mime: 'image/jpeg',
                    width: photo.width,
                    height: photo.height,
                    alt: photo.alt,
                    caption: photo.author ? `Photo by ${photo.author.name} on Unsplash` : photo.credit,
                    createdAt: new Date().toISOString(),
                    uploadedBy: ada,
                };

                files.value = [saved, ...files.value];

                return saved;
            },
        },
    });

    /** Folders with how many files each holds. */
    const foldersWithCounts = () => folders.value.map((folder): XMediaFolder => ({ ...folder, count: files.value.filter((file) => file.folder === folder.id).length }));

    return { library, files, folders: foldersWithCounts };
}

/** The words a person wrote stay when the picture is restored. */
function pick(file: XMediaFile): Partial<XMediaFile> {
    return { alt: file.alt, title: file.title, caption: file.caption, description: file.description };
}
