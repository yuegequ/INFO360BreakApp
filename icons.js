/* Home screen icons (drawn as SVG so they stay sharp on any phone).
   Each icon is a 60x60 tile. The tile rounding is done in CSS (.ico). */
window.ICONS = (() => {
  const lg = (id, a, b, x2 = 0, y2 = 1) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const svg = (defs, body) =>
    `<svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`;
  const bg = (fill) => `<rect width="60" height="60" fill="${fill}"/>`;
  const SF = `font-family="-apple-system,'SF Pro Display',Inter,Helvetica,Arial,sans-serif"`;
  const SERIF = `font-family="Georgia,'Times New Roman',serif"`;

  const petals = ['#F25C54', '#F7943A', '#F9D23C', '#9BD65A', '#3DBB6B', '#4FA6E8', '#8C6FD6', '#E86AA8']
    .map((c, i) => `<ellipse style="mix-blend-mode:multiply" cx="0" cy="-10.5" rx="7.4" ry="10.2" fill="${c}" opacity=".88" transform="rotate(${i * 45})"/>`)
    .join('');

  const I = {
    /* ---------- page 1 (same apps as the Figma home screen) ---------- */
    photos: svg('', bg('#fff') + `<g transform="translate(30 30)">${petals}</g>`),
    camera: svg(lg('cm', '#E6E7EA', '#A2A4AA'),
      bg('url(#cm)') +
      `<path d="M13 21h7l3-5h14l3 5h7a3 3 0 0 1 3 3v19a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V24a3 3 0 0 1 3-3z" fill="#2B2B2D"/>` +
      `<circle cx="30" cy="32.5" r="9.5" fill="none" stroke="#E5E5E7" stroke-width="2.6"/><circle cx="42" cy="26" r="1.8" fill="#F5A623"/>`),
    phone: svg(lg('ph', '#84EE7E', '#2EBB4D'),
      bg('url(#ph)') +
      `<path fill="#fff" d="M19.5 15c-1.6 0-3.6 1.6-3.6 4.3 0 11.9 12.3 24.7 24.8 24.7 2.7 0 4.3-2 4.3-3.6 0-.8-.4-1.5-1.1-1.9l-5-2.9c-.9-.5-2-.4-2.7.3l-2 2c-4.3-1.9-8.1-5.7-10-10l2-2c.7-.7.8-1.8.3-2.7l-2.9-5c-.4-.7-1.1-1.1-1.9-1.1z"/>`),
    onepassword: svg(lg('op', '#D9DEE9', '#AAB4C8') + lg('opb', '#3A8BF4', '#0B50C6'),
      bg('url(#op)') +
      `<circle cx="30" cy="30" r="22.5" fill="#fff"/><circle cx="30" cy="30" r="19.5" fill="url(#opb)"/>` +
      `<path fill="#fff" d="M26.5 19h7a2.2 2.2 0 0 1 2.2 2.2v17.6a2.2 2.2 0 0 1-2.2 2.2h-7a2.2 2.2 0 0 1-2.2-2.2V21.2A2.2 2.2 0 0 1 26.5 19z"/>` +
      `<circle cx="30" cy="25.5" r="2.7" fill="#0B50C6"/><rect x="28.6" y="28" width="2.8" height="9" rx="1.4" fill="#0B50C6"/>`),
    calendar: svg('', bg('#fff') +
      `<text x="30" y="17.5" text-anchor="middle" ${SF} font-weight="600" font-size="10" fill="#F0453A">WED</text>` +
      `<text x="30" y="48" text-anchor="middle" ${SF} font-weight="300" font-size="33" fill="#1C1C1E">31</text>`),
    maps: svg('', bg('#E7EED9') +
      `<path d="M0 0h30v26L0 40z" fill="#B7DE88"/><path d="M60 0L37 41 25 60h15l20-36z" fill="#fff"/>` +
      `<path d="M0 40l25 20H0z" fill="#EFA7CF"/><path d="M45 40l15-7v27H36z" fill="#F7D14B"/><path d="M27 0h8v27h-8z" fill="#3A9AFF"/>` +
      `<circle cx="30" cy="38" r="10.5" fill="#fff"/><circle cx="30" cy="38" r="8.4" fill="#2F86F5"/><path d="M30 31.5l5 11-5-2.6-5 2.6z" fill="#fff"/>`),
    notion: svg('', bg('#fff') +
      `<path d="M13.5 16.5L39 13l8 4.2V44L21.5 48l-8-4z" fill="#fff" stroke="#111" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M13.5 16.5L21.5 20V48l-8-4z" fill="#111"/>` +
      `<text x="33" y="40" text-anchor="middle" ${SERIF} font-weight="700" font-size="24" fill="#111">N</text>`),
    tot: svg(lg('tt', '#6B6B6E', '#38383A'), bg('url(#tt)') +
      `<rect y="23" width="60" height="37" fill="#555557"/>` +
      `<circle cx="13" cy="12" r="5.2" fill="#fff"/><circle cx="26" cy="12" r="5.2" fill="#8A8A8E"/><circle cx="39" cy="12" r="5.2" fill="#8A8A8E"/>` +
      `<text x="13" y="14.6" text-anchor="middle" ${SF} font-weight="700" font-size="7.5" fill="#222">1</text>` +
      `<rect x="10" y="29" width="9" height="4" rx="2" fill="#EDEDED"/><rect x="22" y="29" width="22" height="4" rx="2" fill="#EDEDED"/>` +
      `<rect x="10" y="38" width="26" height="4" rx="2" fill="#A9A9AD"/><rect x="10" y="47" width="14" height="4" rx="2" fill="#A9A9AD"/><rect x="28" y="47" width="14" height="4" rx="2" fill="#A9A9AD"/>`),
    music: svg(lg('mu', '#FD6C7D', '#E32144'), bg('url(#mu)') +
      `<path d="M24 40V18l19-4v22" fill="none" stroke="#fff" stroke-width="3.4" stroke-linejoin="round"/><circle cx="19.5" cy="40.5" r="5.5" fill="#fff"/><circle cx="38.5" cy="36.5" r="5.5" fill="#fff"/>`),
    overcast: svg(lg('oc', '#53626F', '#2C3640'), bg('url(#oc)') +
      `<g fill="none" stroke="#67D4DA" stroke-width="2.8" stroke-linecap="round"><circle cx="30" cy="27" r="14"/><circle cx="30" cy="27" r="7.5"/><path d="M30 33l-7 18M30 33l7 18M25 45h10"/></g><circle cx="30" cy="27" r="3.2" fill="#67D4DA"/>`),
    audible: svg(lg('au', '#F9A12D', '#F2701E'), bg('url(#au)') +
      `<g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M12 36a18 18 0 0 1 36 0"/><path d="M21 36a9 9 0 0 1 18 0"/></g><circle cx="30" cy="38.5" r="2.6" fill="#fff"/>`),
    bear: svg('', bg('#F65D52') +
      `<rect y="14" width="60" height="9" fill="#F9953A"/><rect y="23" width="60" height="9" fill="#F8C546"/><rect y="32" width="60" height="28" fill="#3C8CF1"/>` +
      `<circle cx="38" cy="43" r="13" fill="#fff"/><circle cx="29" cy="32" r="5" fill="#fff"/><circle cx="47" cy="32" r="5" fill="#fff"/><circle cx="34" cy="41" r="1.5" fill="#222"/><circle cx="42" cy="41" r="1.5" fill="#222"/><ellipse cx="38" cy="46.5" rx="3.2" ry="2.2" fill="#222"/>`),
    nytimes: svg('', bg('#fff') +
      `<text x="30" y="46" text-anchor="middle" ${SERIF} font-weight="700" font-size="42" fill="#111">T</text>`),
    news: svg(lg('nw', '#FF5A78', '#FF2D55'), bg('#fff') +
      `<path d="M16 46V14h9l11 18V14h8v32h-9L24 28v18z" fill="url(#nw)"/>`),
    economist: svg('', bg('#E3120B') +
      `<text x="30" y="45" text-anchor="middle" ${SERIF} font-weight="700" font-size="40" fill="#fff">E</text>`),
    matter: svg(lg('ma', '#232852', '#0E1030'), bg('url(#ma)') +
      `<path d="M13 42L21 19l9 17 9-17 8 23" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<g fill="#fff"><circle cx="13" cy="42" r="3"/><circle cx="21" cy="19" r="3"/><circle cx="30" cy="36" r="3"/><circle cx="39" cy="19" r="3"/><circle cx="47" cy="42" r="3"/></g>`),
    mail: svg(lg('ml', '#52B6FF', '#1D6FE8'), bg('url(#ml)') +
      `<rect x="11.5" y="18" width="37" height="25" rx="3.6" fill="#fff"/><path d="M12.5 21.5L30 34l17.5-12.5" fill="none" stroke="#2B7FEA" stroke-width="2.6" stroke-linejoin="round"/>`),
    espn: svg('', bg('#fff') +
      `<rect x="9" y="20" width="42" height="5" fill="#D6001C"/>` +
      `<text x="30" y="43" text-anchor="middle" ${SF} font-weight="900" font-style="italic" font-size="19" fill="#D6001C">ESPN</text>`),
    reeder: svg(lg('re', '#7B7B7F', '#4A4A4D'), bg('url(#re)') +
      `<path d="M30 13l15 7.6v17.8L30 46 15 38.4V20.6z" fill="none" stroke="#fff" stroke-width="2.8" stroke-linejoin="round"/>` +
      `<path d="M15.5 21L30 28.5 44.5 21M30 28.5V46" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M37 33.5l1.2 2.5 2.7.3-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.3z" fill="#fff"/>`),
    instagram: svg(
      `<radialGradient id="ig" cx=".25" cy="1" r="1.2"><stop offset="0" stop-color="#FEDA77"/><stop offset=".22" stop-color="#F58529"/><stop offset=".5" stop-color="#DD2A7B"/><stop offset=".78" stop-color="#8134AF"/><stop offset="1" stop-color="#515BD4"/></radialGradient>`,
      bg('url(#ig)') +
      `<rect x="14.5" y="14.5" width="31" height="31" rx="9" fill="none" stroke="#fff" stroke-width="3.2"/><circle cx="30" cy="30" r="7.4" fill="none" stroke="#fff" stroke-width="3.2"/><circle cx="39.4" cy="20.7" r="2" fill="#fff"/>`),
    messages: svg(lg('ms', '#68E66C', '#1FBF3C'), bg('url(#ms)') +
      `<ellipse cx="30" cy="28" rx="19.5" ry="15" fill="#fff"/><path d="M15 38c1.4 3.5-.6 6.8-5 9 6 .3 10.5-1.8 13.5-5z" fill="#fff"/>`),
    slack: svg('', bg('#3E0F3F') +
      `<g stroke-linecap="round" stroke-width="6.4" fill="none"><path d="M23 14v32" stroke="#36C5F0"/><path d="M37 14v32" stroke="#ECB22E"/><path d="M14 23h32" stroke="#E01E5A"/><path d="M14 37h32" stroke="#2EB67D"/></g>`),
    threads: svg('', bg('#000') +
      `<text x="30" y="43" text-anchor="middle" ${SF} font-weight="600" font-size="38" fill="#fff">@</text>`),
    safari: svg(lg('sf', '#FFFFFF', '#DCE3EE'), bg('url(#sf)') +
      `<circle cx="30" cy="30" r="23" fill="#fff" stroke="#2D8CF2" stroke-width="3.2"/>` +
      `<g stroke="#9AA6B8" stroke-width="1.4" stroke-linecap="round"><path d="M30 9.5v3M30 47.5v3M9.5 30h3M47.5 30h3"/></g>` +
      `<g transform="rotate(45 30 30)"><path d="M30 14l5.2 16h-10.4z" fill="#FF3B30"/><path d="M30 46l-5.2-16h10.4z" fill="#D5DAE2"/></g>`),

    /* ---------- page 2: social apps ---------- */
    tiktok: svg('', bg('#010101') +
      (() => {
        const n = `<path d="M32.5 14v21.5a7.3 7.3 0 1 1-7.3-7.3" fill="none" stroke-width="4.6" stroke-linecap="round"/><path d="M32.5 14c.6 5.2 4.2 8.6 9.5 9" fill="none" stroke-width="4.6" stroke-linecap="round"/>`;
        return `<g stroke="#25F4EE" transform="translate(-1.6 -1.6)">${n}</g><g stroke="#FE2C55" transform="translate(1.6 1.6)">${n}</g><g stroke="#fff">${n}</g>`;
      })()),
    snapchat: svg('', bg('#FFFC00') +
      `<path d="M30 12c-6.4 0-9.4 4.7-9.4 10.2v4.2c-1 .9-4.2.7-5 2.3 0 1.7 3 2 4 2.8-1 2.3-3 4-6.2 4.8 0 1.7 3.6 1.7 5.6 2 .9.9.8 2.9 2.7 2.9 1.9 0 4.2-1.4 7.3-1.4s5.4 1.4 7.3 1.4c1.9 0 1.8-2 2.7-2.9 2-.3 5.6-.3 5.6-2-3.2-.8-5.2-2.5-6.2-4.8 1-.8 4-1.1 4-2.8-.8-1.6-4-1.4-5-2.3v-4.2C39.4 16.7 36.4 12 30 12z" fill="#fff" stroke="#111" stroke-width="2.1" stroke-linejoin="round"/>`),
    pinterest: svg('', bg('#E60023') +
      `<circle cx="30" cy="30" r="21" fill="#fff"/>` +
      `<path d="M30.6 17.5c-6.6 0-9.9 4.5-9.9 8.2 0 2.3.9 4.2 2.7 4.9.3.1.6 0 .7-.3l.3-1.1c.1-.4 0-.5-.2-.8-.5-.7-.9-1.5-.9-2.7 0-3.4 2.5-6.3 6.5-6.3 3.5 0 5.5 2.1 5.5 5.1 0 3.8-1.7 7-4.2 7-1.4 0-2.4-1.100-2.1-2.500.4-1.700 1.200-3.500 1.200-4.700 0-1.100-.6-2-1.800-2-1.400 0-2.500 1.400-2.500 3.300 0 1.200.4 2 .4 2l-1.700 7.100c-.5 2.100-.1 4.700 0 5 0 .2.2.2.3.1.1-.2 1.800-2.200 2.300-4.200l.9-3.500c.5.9 1.800 1.600 3.300 1.600 4.300 0 7.200-3.900 7.200-9.200 0-4-3.400-7.600-8.500-7.600z" fill="#E60023"/>`),
    facebook: svg('', bg('#1877F2') +
      `<path d="M33.5 52V35.2h5.6l.9-6.6h-6.500v-4.200c0-1.900.5-3.200 3.200-3.200H40V15.300c-.6-.1-2.600-.3-4.900-.3-4.800 0-8.100 2.900-8.100 8.300v4.800h-5.500v6.600H27V52z" fill="#fff"/>`),
    youtube: svg('', bg('#fff') +
      `<rect x="8" y="16" width="44" height="28" rx="8.5" fill="#FF0000"/><path d="M26 23.500v13l11.500-6.500z" fill="#fff"/>`),
    x: svg('', bg('#000') +
      `<path d="M17 16.500L43 44.500" stroke="#fff" stroke-width="5.200" stroke-linecap="round"/><path d="M43 16.500L17 44.500" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>`),
    reddit: svg('', bg('#FF4500') +
      `<ellipse cx="30" cy="36" rx="16" ry="11.500" fill="#fff"/>` +
      `<circle cx="14.500" cy="29" r="3.500" fill="#fff"/><circle cx="45.500" cy="29" r="3.500" fill="#fff"/>` +
      `<circle cx="23.500" cy="34.500" r="3" fill="#FF4500"/><circle cx="36.500" cy="34.500" r="3" fill="#FF4500"/>` +
      `<path d="M23.500 41c3.800 2.600 9.200 2.600 13 0" fill="none" stroke="#FF4500" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M30 25.500l2.800-9.500 7.500 1.700" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/><circle cx="42.500" cy="18" r="3" fill="#fff"/>`),
    discord: svg('', bg('#5865F2') +
      `<path d="M16.500 18.500c3-2 6-2.800 6-2.800l.9 1.800c2.100-.4 4.700-.4 6.800 0l.9-1.800s3 .8 6 2.800c3.200 4.700 4.700 9.800 4.300 16.200-2.800 2.200-5.600 2.800-5.600 2.800l-1.400-2.400c1 0 1.700-.7 1.700-.7-3.800 1.900-12.700 1.900-16.500 0 0 0 .7.700 1.700.7l-1.400 2.400s-2.800-.6-5.600-2.800c-.4-6.400 1.100-11.500 4.300-16.200z" fill="#fff"/>` +
      `<ellipse cx="24" cy="30.500" rx="2.800" ry="3.200" fill="#5865F2"/><ellipse cx="36" cy="30.500" rx="2.800" ry="3.200" fill="#5865F2"/>`),
    whatsapp: svg('', bg('#25D366') +
      `<path d="M30 12.500a17.500 17.500 0 0 0-15 26.500l-2.400 8.800 9-2.300A17.500 17.500 0 1 0 30 12.500z" fill="none" stroke="#fff" stroke-width="3.200" stroke-linejoin="round"/>` +
      `<path d="M23.500 22.500c-1.300 0-2.500 1.400-2.500 3.300 0 5 6 10.700 11.500 11.200 2 .2 3.600-1.200 3.600-2.700l-3.300-1.800-1.800 1.300c-2.200-1-4-2.800-4.800-5l1.300-1.800z" fill="#fff"/>`),

    /* ---------- page 2: everyday apps ---------- */
    weather: svg(lg('we', '#2F86FF', '#79C6FF'), bg('url(#we)') +
      `<circle cx="22" cy="23" r="9" fill="#FFD43B"/><g fill="#fff"><ellipse cx="33" cy="41" rx="15" ry="8.500"/><ellipse cx="24" cy="38" rx="9" ry="8"/><ellipse cx="38" cy="36" rx="9.500" ry="8"/></g>`),
    clock: svg('', bg('#000') +
      `<circle cx="30" cy="30" r="24" fill="#fff"/><g stroke="#111" stroke-width="2" stroke-linecap="round"><path d="M30 9.500v3M30 47.500v3M9.500 30h3M47.500 30h3"/><path d="M30 30V18M30 30l8 5" stroke-width="2.800"/></g><path d="M30 30l-9 9" stroke="#FF9500" stroke-width="1.600" stroke-linecap="round"/><circle cx="30" cy="30" r="2" fill="#111"/>`),
    notes: svg('', bg('#fff') +
      `<rect width="60" height="17" fill="#FFD60A"/><g stroke="#E4E4E7" stroke-width="1.500"><path d="M8 28h44M8 37h44M8 46h44"/></g><path d="M8 17h44" stroke="#E4A800" stroke-width="1"/>`),
    reminders: svg('', bg('#fff') +
      `<g><circle cx="14" cy="16" r="4" fill="none" stroke="#FF9500" stroke-width="2"/><circle cx="14" cy="30" r="4" fill="none" stroke="#0A84FF" stroke-width="2"/><circle cx="14" cy="44" r="4" fill="none" stroke="#FF3B30" stroke-width="2"/></g><g stroke="#D6D6DA" stroke-width="2" stroke-linecap="round"><path d="M24 16h26M24 30h26M24 44h26"/></g>`),
    settings: svg(lg('se', '#A5A5AA', '#6C6C71'), bg('url(#se)') +
      `<circle cx="30" cy="30" r="16" fill="none" stroke="#D9D9DD" stroke-width="7" stroke-dasharray="4.200 4.230"/><circle cx="30" cy="30" r="14" fill="#D9D9DD"/><circle cx="30" cy="30" r="7" fill="#7B7B80"/>`),
    files: svg('', bg('#fff') +
      `<path d="M10 19a3 3 0 0 1 3-3h10l4 4h20a3 3 0 0 1 3 3v21a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z" fill="#2B8CFF"/><path d="M10 26h40v15a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z" fill="#5BAEFF"/>`),
    wallet: svg('', bg('#000') +
      `<rect x="9" y="14" width="42" height="9" rx="3" fill="#F9C846"/><rect x="9" y="20" width="42" height="9" rx="3" fill="#FF8A3D"/><rect x="9" y="26" width="42" height="9" rx="3" fill="#E5484D"/><rect x="9" y="32" width="42" height="15" rx="4" fill="#2FA8F5"/><rect x="9" y="38" width="42" height="9" rx="4" fill="#2F9E6B"/>`),
    appstore: svg(lg('as', '#1FC4FF', '#1362F2'), bg('url(#as)') +
      `<g stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M30 14l-11 20M30 14l11 20M20 41h20" transform="translate(0 -1)"/><path d="M14 40l-3 5M41 38l4 7" stroke-width="3.600"/></g>`),
    podcasts: svg(lg('pd', '#B655F2', '#832CC2'), bg('url(#pd)') +
      `<g fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round"><path d="M17 38a14 14 0 1 1 26 0"/><path d="M22.500 34a8 8 0 1 1 15 0"/></g><circle cx="30" cy="29" r="3.600" fill="#fff"/><path d="M27 35.500a3 3 0 0 1 6 0l-1 11a2 2 0 0 1-4 0z" fill="#fff"/>`),
    health: svg(lg('he', '#FF6B8A', '#FF2D55'), bg('#fff') +
      `<path d="M30 47S12 36 12 24.500C12 18.500 16.500 15 21.500 15c3.800 0 6.500 2.300 8.500 5 2-2.700 4.700-5 8.500-5C43.500 15 48 18.500 48 24.500 48 36 30 47 30 47z" fill="url(#he)"/>`),
    stocks: svg('', bg('#000') +
      `<path d="M9 40l10-10 8 6 11-16 13 10" fill="none" stroke="#34C759" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 47h42" stroke="#555" stroke-width="1.500"/>`),
    translate: svg(lg('tr', '#2B93FF', '#0057D9'), bg('url(#tr)') +
      `<path d="M10 17a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H22l-8 6v-6a4 4 0 0 1-4-4z" fill="#fff"/><text x="24" y="29" text-anchor="middle" ${SF} font-weight="700" font-size="14" fill="#1F72EA">A</text>` +
      `<path d="M26 40a4 4 0 0 0 4 4h8l7 5v-5a4 4 0 0 0 4-4V27a4 4 0 0 0-4-4h-6" fill="none" stroke="#fff" stroke-width="2.800" stroke-linejoin="round"/>`),
    books: svg(lg('bk', '#FFA03A', '#FF7A00'), bg('url(#bk)') +
      `<path d="M30 20c-5-4-12-4-18-2v26c6-2 13-2 18 2 5-4 12-4 18-2V18c-6-2-13-2-18 2z" fill="#fff"/><path d="M30 20v26" stroke="#FF8A1F" stroke-width="2"/>`),
    tips: svg(lg('ti', '#FFD93B', '#FFB300'), bg('url(#ti)') +
      `<path d="M30 12a12 12 0 0 0-6.500 22c1 .8 1.500 1.800 1.500 3v1h10v-1c0-1.200.5-2.200 1.500-3A12 12 0 0 0 30 12z" fill="#fff"/><rect x="25.500" y="41" width="9" height="3" rx="1.500" fill="#fff"/><rect x="27" y="46" width="6" height="3" rx="1.500" fill="#fff"/>`),
  };

  /* the lock that goes on paused apps */
  I.__lock =
    `<svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><path d="M21.500 28.500v-5.500a8.500 8.500 0 0 1 17 0v5.500" fill="none" stroke="#000" stroke-width="5" stroke-linecap="round"/><rect x="16.500" y="27" width="27" height="21.500" rx="5.500" fill="#000"/><circle cx="30" cy="36" r="2.800" fill="#fff"/><rect x="28.700" y="37" width="2.600" height="6" rx="1.300" fill="#fff"/></svg>`;

  /* Perplexity widget logo */
  I.__perplexity =
    `<svg viewBox="0 0 50 62" width="50" height="62" aria-hidden="true"><g fill="none" stroke="#38B0C4" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"><path d="M25 3v56"/><path d="M25 22L7 5v19"/><path d="M25 22L43 5v19"/><path d="M7 24h36"/><path d="M7 24l18 18"/><path d="M43 24L25 42"/><path d="M7 24v22l18 13"/><path d="M43 24v22L25 59"/></g></svg>`;

  return I;
})();
