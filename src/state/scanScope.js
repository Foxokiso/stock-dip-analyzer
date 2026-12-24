// What the Overview scans, shared with the Score A/B desk so both show the same scan.

// The last sector pick. Storage can be denied or full (site data blocked, quota);
// the Overview then starts on "Any Sector" and simply does not remember the pick.
const SECTOR_KEY = 'dipAnalyzerSector';
export const readSavedSector = () => {
    try {
        return localStorage.getItem(SECTOR_KEY) || '';
    } catch {
        return '';
    }
};
export const saveSector = (sector) => {
    try {
        localStorage.setItem(SECTOR_KEY, sector);
    } catch {
        // Not remembered this session; the scan itself is unaffected.
    }
};

/** scanStore parameters for a scope; `excludedKey` is the comma-joined excluded sectors. */
export const scanParamsOf = (scope, excludedKey) => ({ sector: scope.sector, excludedSectors: excludedKey ? excludedKey.split(',') : [], targetCount: scope.depth });
