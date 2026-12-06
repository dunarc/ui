/** Always seven places or fewer, so the buttons do not jump: 1 … 4 5 6 … 20. Null is a gap. */
export function pageList(page: number, last: number): (number | null)[] {
    if (last <= 7) {
        return Array.from({ length: last }, (_, index) => index + 1);
    }

    if (page <= 4) {
        return [1, 2, 3, 4, 5, null, last];
    }

    return page >= last - 3 ? [1, null, last - 4, last - 3, last - 2, last - 1, last] : [1, null, page - 1, page, page + 1, null, last];
}
