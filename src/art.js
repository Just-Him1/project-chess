// Pieces and icons. Drawn for this project as inline SVG, so nothing is downloaded.
const Art = (() => {
  const FOOT = '<path d="M27 90h46c3 0 5-2 5-5 0-5-3-8-8-9H30c-5 1-8 4-8 9 0 3 2 5 5 5z"/>';
  const COLLAR = (y, w) => `<rect x="${50 - w / 2}" y="${y}" width="${w}" height="7" rx="3.5"/>`;
  // X = detail colour
  const SHAPE = {
    P: `<path d="M42 48c0 14-6 20-10 28h36c-4-8-10-14-10-28z"/>${FOOT}<circle cx="50" cy="31" r="14.5"/>${COLLAR(44, 30)}`,
    R: `<path d="M36 40l-4 36h36l-4-36z"/>${FOOT}<path d="M27 17c0-1.500 1-2.500 2.500-2.500h7c1.500 0 2.500 1 2.500 2.500v5h6v-5c0-1.500 1-2.500 2.500-2.500h5c1.500 0 2.500 1 2.500 2.500v5h6v-5c0-1.500 1-2.500 2.500-2.500h7c1.500 0 2.500 1 2.500 2.500v15c0 5-4 9-9 9H36c-5 0-9-4-9-9z"/>`,
    N: `<path d="M32 77c0-13 9-18 13-28-5 3-9 3-13 7-3 3-8 4-11 1-4-4-3-9 0-14 4-7 5-16 13-22l-1-10c0-2 2-3 4-2l10 6c18 0 30 15 30 37 0 10-3 16-3 25z"/>${FOOT}<path d="M55 23c11 4 15 17 14 31" fill="none" stroke="X" stroke-width="3.400" stroke-linecap="round"/><circle cx="39.500" cy="32.500" r="3" fill="X" stroke="none"/><path d="M26 49.500l2.500-2" fill="none" stroke="X" stroke-width="3" stroke-linecap="round"/>`,
    B: `<path d="M42 60c0 7-6 11-10 16h36c-4-5-10-9-10-16z"/>${FOOT}<circle cx="50" cy="12.500" r="5.500"/><path d="M50 17c12 8 18 19 18 28 0 8-4 12-8 15H40c-4-3-8-7-8-15 0-9 6-20 18-28z"/><path d="M57.500 28.500L49 42" fill="none" stroke="X" stroke-width="4" stroke-linecap="round"/>${COLLAR(57, 32)}`,
    Q: `<path d="M41 58c0 8-6 12-9 18h36c-3-6-9-10-9-18z"/>${FOOT}<path d="M21 28l10 29c.5 2 2 3 4 3h30c2 0 3.500-1 4-3l10-29-15 14-4-22-10 20-10-20-4 22z"/><circle cx="20.500" cy="25.500" r="5"/><circle cx="39.500" cy="16.500" r="5"/><circle cx="60.500" cy="16.500" r="5"/><circle cx="79.500" cy="25.500" r="5"/>${COLLAR(56, 38)}`,
    K: `<path d="M41 58c0 8-6 12-9 18h36c-3-6-9-10-9-18z"/>${FOOT}<path d="M46.500 7h7v6.500H60v7h-6.500V30h-7v-9.500H40v-7h6.500z"/><path d="M31 57c-6-8-9-15-7-22 2-8 14-11 26-3 12-8 24-5 26 3 2 7-1 14-7 22-1 2-2 3-4 3H35c-2 0-3-1-4-3z"/><path d="M50 34v14" fill="none" stroke="X" stroke-width="3.400" stroke-linecap="round"/>${COLLAR(56, 38)}`,
  };
  const FINISH = {
    flat: { name: 'Classic', w: ['#ffffff', '#ffffff', '#1c2024', '#1c2024'], b: ['#2b3036', '#2b3036', '#0d0f12', '#ffffff'] },
    club: { name: '3D', img: 1, w: ['#efe6cc', '#d6caa6', '#5d5338', '#7a6f50'], b: ['#40645a', '#1f3a33', '#10211c', '#a9c4b8'] }, // rendered pictures, see tools/art
    studio: { name: 'Studio', w: ['#ffffff', '#ddd6c8', '#4a453f', '#6b645b'], b: ['#5a6068', '#24282e', '#14171b', '#c9ced6'] },
    wood: { name: 'Rosewood', w: ['#f8dfb0', '#d9a964', '#6e4420', '#7d4f27'], b: ['#8f4530', '#4b1d15', '#2a0e0a', '#eab48c'] },
    metal: { name: 'Brass & steel', w: ['#ffe9a8', '#c9962c', '#5c4108', '#6e4f0d'], b: ['#7d93a6', '#33454f', '#17232a', '#dbe7ef'] },
  };
  function symbols(finish) {
    const f = FINISH[finish] || FINISH.flat; if (f.img) return ['w', 'b'].map(c => Object.keys(SHAPE).map(k => `<symbol id="p-${c}${k}" viewBox="0 0 100 100"><image href="${PICS['p-' + c + k]}" width="100" height="100"/></symbol>`).join('')).join(''); let o = '<defs>';
    for (const c of 'wb') o += `<linearGradient id="g${c}" gradientUnits="userSpaceOnUse" x1="30" y1="10" x2="76" y2="80"><stop offset=".15" stop-color="${f[c][0]}"/><stop offset="1" stop-color="${f[c][1]}"/></linearGradient>`;
    o += '</defs>';
    for (const c of 'wb') for (const k in SHAPE) o += `<symbol id="p-${c}${k}" viewBox="0 0 100 100"><g fill="url(#g${c})" stroke="${f[c][2]}" stroke-width="3" stroke-linejoin="round">${SHAPE[k].replace(/X/g, f[c][3])}</g></symbol>`;
    return o;
  }
  const code = p => (p > 8 ? 'b' : 'w') + '.PNBRQK'[p & 7];
  const piece = (p, cls) => `<svg class="pc ${cls || ''}" viewBox="0 0 100 100" aria-hidden="true"><use href="#p-${typeof p === 'string' ? p : code(p)}"/></svg>`;

  // ---------- portraits (drawn in people.js) ----------
  const photos = {}, pic = (id, cls) => `<img class="${cls}" src="${api.photos[id]}" alt="">`;
  const face = (id, cls) => api.photos[id] ? pic(id, 'face ' + (cls || '')) : `<svg class="face ${cls || ''}" viewBox="13 9 74 74" aria-hidden="true">${People.art(id)}</svg>`;
  const portrait = id => api.photos[id] ? pic(id, 'portrait') : `<svg class="portrait" viewBox="0 0 100 120" aria-hidden="true">${People.art(id)}</svg>`;

  // ---------- icons (24px, 2px stroke) ----------
  const I = {
    home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>', play: '<path d="M9 20h8M10 20c0-4 1-6 2.500-9-2 1-3.500 1-5 2.500C6 14 4.800 12.500 5.500 11 7 8 8 5.500 10.500 4.500L10.500 3l2.500 1.300c4 .5 6 4 6 8.200 0 3-1.500 5-1.500 7.500"/>',
    puzzle: '<path d="M10 5a2 2 0 1 1 4 0v1h4a1 1 0 0 1 1 1v4h-1a2 2 0 1 0 0 4h1v4a1 1 0 0 1-1 1h-4v-1a2 2 0 1 0-4 0v1H6a1 1 0 0 1-1-1v-4h1a2 2 0 1 0 0-4H5V7a1 1 0 0 1 1-1h4z"/>',
    learn: '<path d="M3 8l9-4 9 4-9 4z"/><path d="M7 10.500V16c3 2.500 7 2.500 10 0v-5.500M21 8v6"/>', board: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16M4 12h16"/>', chart: '<path d="M4 19h16M7 15l3.500-4 3 2.500L19 7"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20c1-4 4-6 7.500-6s6.500 2 7.500 6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M18.400 5.600l-1.800 1.800M7.400 16.600l-1.800 1.800"/>',
    flip: '<path d="M7 4v14M7 18l-3-3M7 18l3-3M17 20V6M17 6l-3 3M17 6l3 3"/>', hint: '<path d="M9 18h6M10 21h4M8.500 15C6.500 13.500 6 12 6 10a6 6 0 0 1 12 0c0 2-.5 3.500-2.500 5z"/>', undo: '<path d="M8 5L4 9l4 4"/><path d="M4 9h10a5 5 0 0 1 0 10h-4"/>', flag: '<path d="M6 21V4M6 5c4-2 7 2 12 0v8c-5 2-8-2-12 0"/>',
    first: '<path d="M18 6l-6 6 6 6M8 6v12"/>', prev: '<path d="M14.500 6l-6 6 6 6"/>', next: '<path d="M9.500 6l6 6-6 6"/>', last: '<path d="M6 6l6 6-6 6M16 6v12"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', plus: '<path d="M12 5v14M5 12h14"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    sound: '<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', mute: '<path d="M4 10v4h3l5 4V6L7 10zM16 10l4 4M20 10l-4 4"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>', star: '<path d="M12 4l2.500 5.200 5.500.7-4 3.900 1 5.700-5-2.800-5 2.800 1-5.700-4-3.900 5.500-.7z"/>', target: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r=".8"/>', clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>', fire: '<path d="M12 3c1 4 5.500 5.500 5.500 11A5.500 5.500 0 0 1 12 20.500 5.500 5.500 0 0 1 6.500 14c0-2 1-3.500 2-4.500.5 1.500 1 2 2 2.500C10 9 10.500 6 12 3z"/>', two: '<circle cx="8" cy="9" r="3"/><circle cx="16.500" cy="9.500" r="2.500"/><path d="M3 19c.5-3.500 2.500-5 5-5s4.500 1.500 5 5M15 14.500c3-.5 5 1 5.500 4"/>', book: '<path d="M12 6c-2-1.500-5-2-8-1.500V18c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V4.500C17 4 14 4.500 12 6zM12 6v13.500"/>', trash: '<path d="M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13"/>', down: '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>', up: '<path d="M12 16V5M7.500 9L12 4.500 16.500 9M5 20h14"/>', edit: '<path d="M5 19l1-4L16 5l3 3L9 18z"/>', bars: '<path d="M6 19v-6M12 19V5M18 19v-9"/>', redo: '<path d="M19 5v5h-5"/><path d="M19 10a7.500 7.500 0 1 0 .5 4"/>', trophy: '<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 5.500H4.500c0 3.500 1.500 5 3.800 5M16 5.500h3.500c0 3.500-1.500 5-3.800 5M12 14v3M8.500 20h7M10 17h4v3h-4z"/>', crown: '<path d="M4 8l4 4 4-7 4 7 4-4-1.500 10h-13z"/>', eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
  };
  const icon = (n, cls) => `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;
  const api = { FINISH, symbols, piece, code, face, portrait, icon, photos }; return api;
})();
