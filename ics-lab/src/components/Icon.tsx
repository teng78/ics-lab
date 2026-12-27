// Shared 24px stroke grid. Decorative SVGs inherit the control's text color.
const paths = {
  speed: 'M3 18a10 10 0 1 1 18 0H3ZM12 6v2M6 10l1.5 1.5M12 15l5-6M12 15a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z',
  network: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0Zm0 0h18M12 3C6 7 6 17 12 21M12 3c6 4 6 14 0 18',
  parallel: 'M3 12h3c4 0 2-7 6-7h8m-3-3 3 3-3 3M5 12h14m-3-3 3 3-3 3M6 12c4 0 2 7 6 7h8m-3-3 3 3-3 3',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  sheet: 'M3 4h18v16H3ZM3 9h18M3 14.5h18M9 9v11',
  external: 'M13 4h7v7m0-7L10 14m0-9H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  search: 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2.3 5.7L22 22',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',
  moon: 'M21 14A9.3 9.3 0 0 1 10 3a9.4 9.4 0 1 0 11 11Z',
  monitor: 'M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 21h8m-4-4v4',
  settings: 'M3 7h4m6 0h8M3 17h9m6 0h3M13 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm5 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  right: 'm9 6 6 6-6 6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'm6 6 12 12M6 18 18 6',
  check: 'm4 12 5 5L20 6',
  book: 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  layers: 'm2 7 10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',
  paper: 'M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-7-7v7h7M8 13h8m-8 4h6',
  cards: 'M6 2h12M4 6h16M4 10h16a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z',
  wrong: 'M12 3H6a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M4 17h16M16 3l5 5m0-5-5 5M8 8h3m-3 4h5',
  notes: 'M11 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6M9 15l1-4 9-9 3 3-9 9-4 1Z',
  bookmark: 'M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-5-7 5Z',
  progress: 'M4 20V10m8 10V3m8 17v-6',
  backup: 'M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5M12 3v12m-5-5 5 5 5-5',
  cpu: 'M5 5h14v14H5ZM9 9h6v6H9ZM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  binary: 'M4 4h2v6m-2 0h4m8-6h3v6h-4V4h1ZM4 14h4v6H4Zm11 0h2v6m-2 0h4',
  terminal: 'M3 4h18v16H3ZM7 9l3 3-3 3m6 0h4',
  code: 'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  link: 'M9 15l6-6m-5-2 3-3a5 5 0 0 1 7 7l-3 3m-3 3-3 3a5 5 0 0 1-7-7l3-3',
  disk: 'M4 6v12a8 3 0 0 0 16 0V6M4 6a8 3 0 1 0 16 0A8 3 0 1 0 4 6Zm0 6a8 3 0 0 0 16 0',
  flow: 'M4 3h6v6H4zm10 12h6v6h-6zM7 9v7q0 2 2 2h5M17 15V8q0-2-2-2h-5',
  io: 'M7 3 3 7l4 4M3 7h17M17 13l4 4-4 4m4-4H4',
};
export type IconName = keyof typeof paths;
export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}
