declare module 'virtual:icon-uses' {
    /** By icon name, the meanings the components ask it for and the components that ask. Made by readIconUses in uses.ts. */
    const uses: Record<string, { key: string; where: string }[]>;
    export default uses;
}
