/**
 * Colour tokens of the district illustration (D-095): night for the dark theme (the original art), a warm day for the
 * light theme. The art shades its faces from these in JS (`shade()`), so they are values, not CSS variables; the map's
 * CSS (cables, kerbs, pins) uses the matching `--map-*` variables in map.css.
 */
export interface ArtTokens {
  sky1: string; sky2: string; grid: string; road: string; pad: string; plot: [string, string, string];
  house: [string, string]; houseLit: string; houseOff: string; winOff: string; lit: string; litBlue: string;
  metal: string; amber: string; glass: string; tank: string; box: string; fins: string; bush: string; dark2: string;
  dish: string; cols: string; pole: string; palm: string; trunk: string; shadow: string;
  tint: Record<string, string> & { station: string };
}
export const ART_NIGHT: ArtTokens = {
  sky1: '#14233a', sky2: '#0a1019', grid: '#1b2738', road: '#111926', pad: '#151d2a', plot: ['#0d141f', '#090e16', '#141d2b'],
  house: ['#2a3344', '#30394b'], houseLit: '#e9b45a', houseOff: '#161d29', winOff: '#1a2232', lit: '#ffd27a', litBlue: '#7fd6ff',
  metal: '#8a97ab', amber: '#f4b740', glass: '#5cc7e6', tank: '#5b6f86', box: '#6f7787', fins: '#3a4250', bush: '#c9b48d', dark2: '#1a2230',
  dish: '#c8d2e0', cols: '#d9e2ee', pole: '#4a5669', palm: '#3f8068', trunk: '#7a6347', shadow: '#05080d',
  tint: { control: '#3d4a7c', lab: '#2c5d68', yard: '#6b5f4c', auto: '#4b4275', codex: '#35577a', station: '#3b4656' },
};
export const ART_DAY: ArtTokens = {
  sky1: '#cfe5f5', sky2: '#f7ecdb', grid: '#e3d6c0', road: '#bdb4a5', pad: '#d9cfbe', plot: ['#c9bca5', '#b2a48b', '#e6dccb'],
  house: ['#e9d8bd', '#dcc8a9'], houseLit: '#8fbcd8', houseOff: '#7d9bb2', winOff: '#7f97ab', lit: '#a7d2ee', litBlue: '#78bde6',
  metal: '#6c7684', amber: '#d99a12', glass: '#3fa9d6', tank: '#a3afbd', box: '#939ca8', fins: '#5f6874', bush: '#a8926a', dark2: '#cdbfa7',
  dish: '#f3f6f9', cols: '#ffffff', pole: '#7b8593', palm: '#3d8c5c', trunk: '#8a6a45', shadow: '#6e5f48',
  tint: { control: '#8494d8', lab: '#5ea6b7', yard: '#c2aa82', auto: '#9b8ad6', codex: '#76a2d2', station: '#a3abb7' },
};
export const artTokens = (): ArtTokens => (typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light' ? ART_DAY : ART_NIGHT);
