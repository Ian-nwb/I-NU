/**
 * Ian-nwb University, in short: INU. So the head on the shield is a shiba inu.
 * Half blue, half maroon. Drawn from plain shapes, so the same picture works as an icon, on the building and on the diploma.
 */
export const BLUE = '#23408f';
export const MAROON = '#7a1526';
export const GOLD = '#f2b71f';
const FUR = '#e8963a';
const DEEP = '#c9742a';
const CREAM = '#fff4e2';
const DARK = '#2b1a14';

export type Mood = 'happy' | 'proud' | 'sad' | 'think' | 'sleep';

const EYES: Record<Mood, string> = {
  happy: `<ellipse cx="95" cy="139" rx="7.5" ry="9.5" fill="${DARK}"/><ellipse cx="145" cy="139" rx="7.5" ry="9.5" fill="${DARK}"/><circle cx="97.5" cy="135" r="2.8" fill="#fff"/><circle cx="147.5" cy="135" r="2.8" fill="#fff"/>`,
  proud: `<path d="M86 142C89 131 102 131 105 142M135 142C138 131 151 131 154 142" fill="none" stroke="${DARK}" stroke-width="6" stroke-linecap="round"/>`,
  sad: `<ellipse cx="96" cy="142" rx="7.5" ry="8.5" fill="${DARK}"/><ellipse cx="144" cy="142" rx="7.5" ry="8.5" fill="${DARK}"/><circle cx="98" cy="138.5" r="2.6" fill="#fff"/><circle cx="146" cy="138.5" r="2.6" fill="#fff"/>`,
  think: `<ellipse cx="98" cy="137" rx="7.5" ry="9.5" fill="${DARK}"/><ellipse cx="148" cy="137" rx="7.5" ry="9.5" fill="${DARK}"/><circle cx="101" cy="132.5" r="2.8" fill="#fff"/><circle cx="151" cy="132.5" r="2.8" fill="#fff"/>`,
  sleep: `<path d="M86 138C89 146 102 146 105 138M135 138C138 146 151 146 154 138" fill="none" stroke="${DARK}" stroke-width="5" stroke-linecap="round"/>`,
};
const MOUTH: Record<Mood, string> = {
  happy: `<path d="M110 176C113 190 127 190 130 176Z" fill="#e2647a" stroke="${DARK}" stroke-width="3" stroke-linejoin="round"/><path d="M120 164V171M120 171C114 179 104 178 100 171M120 171C126 179 136 178 140 171" fill="none" stroke="${DARK}" stroke-width="4.5" stroke-linecap="round"/>`,
  proud: `<path d="M108 175C111 194 129 194 132 175Z" fill="#e2647a" stroke="${DARK}" stroke-width="3" stroke-linejoin="round"/><path d="M120 164V171M120 171C114 179 104 178 100 171M120 171C126 179 136 178 140 171" fill="none" stroke="${DARK}" stroke-width="4.5" stroke-linecap="round"/>`,
  sad: `<path d="M120 164V170M105 181C109 173 131 173 135 181" fill="none" stroke="${DARK}" stroke-width="4.5" stroke-linecap="round"/>`,
  think: `<path d="M120 164V171M108 177C114 173 126 173 133 176" fill="none" stroke="${DARK}" stroke-width="4.5" stroke-linecap="round"/>`,
  sleep: `<path d="M120 164V170M120 170C115 176 107 176 103 171M120 170C125 176 133 176 137 171" fill="none" stroke="${DARK}" stroke-width="4" stroke-linecap="round"/>`,
};

/** The head of the mascot, on the same grid as the shield. */
export const head = (mood: Mood, cap: boolean): string => `
<g stroke-linejoin="round">
<g class="ear l"><path d="M70 124C58 104 52 82 56 64C74 66 94 78 106 94Z" fill="${FUR}" stroke="${DARK}" stroke-width="5"/><path d="M75 112C67 99 63 86 64 75C75 78 86 85 94 94Z" fill="${DEEP}"/></g>
<g class="ear r"><path d="M170 124C182 104 188 82 184 64C166 66 146 78 134 94Z" fill="${FUR}" stroke="${DARK}" stroke-width="5"/><path d="M165 112C173 99 177 86 176 75C165 78 154 85 146 94Z" fill="${DEEP}"/></g>
<path d="M120 88C152 88 172 104 178 132C190 146 188 168 172 180C158 194 140 202 120 202C100 202 82 194 68 180C52 168 50 146 62 132C68 104 88 88 120 88Z" fill="${FUR}" stroke="${DARK}" stroke-width="5"/>
<path d="M57 152C64 146 78 147 88 154C94 158 100 156 104 151C110 146 130 146 136 151C140 156 146 158 152 154C162 147 176 146 183 152C184 164 179 172 170 179C157 191 140 199 120 199C100 199 83 191 70 179C61 172 56 164 57 152Z" fill="${CREAM}"/>
<ellipse cx="97" cy="118" rx="8" ry="5.5" fill="${CREAM}" transform="rotate(-12 97 118)"/><ellipse cx="143" cy="118" rx="8" ry="5.5" fill="${CREAM}" transform="rotate(12 143 118)"/>
<g class="eyes">${EYES[mood]}</g>
<ellipse cx="76" cy="163" rx="8" ry="5" fill="#f3a48b" opacity=".75"/><ellipse cx="164" cy="163" rx="8" ry="5" fill="#f3a48b" opacity=".75"/>
${MOUTH[mood]}
<path d="M110 153C113 149 127 149 130 153C131 159 125 165 120 165C115 165 109 159 110 153Z" fill="${DARK}"/>
</g>${
  cap
    ? `<g stroke-linejoin="round"><path d="M88 70V88C94 100 146 100 152 88V70Z" fill="#141a2e" stroke="${GOLD}" stroke-width="4"/><path d="M120 28L190 58L120 88L50 58Z" fill="#1c2440" stroke="${GOLD}" stroke-width="4.5"/><path d="M120 58L176 65V88" fill="none" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/><path d="M170 88H182L185 106H167Z" fill="${GOLD}"/></g>`
    : ''
}`;

// Without clipPath: its name would be on the page more than once, and a hidden one switches off all the others.
const SHIELD = 'M34 60H206V132C206 186 164 216 120 238C76 216 34 186 34 132Z';
const shield = `
<path d="M34 60H120V238C76 216 34 186 34 132Z" fill="${BLUE}"/><path d="M206 60H120V238C164 216 206 186 206 132Z" fill="${MAROON}"/>
<path d="M120 200V238" stroke="${GOLD}" stroke-width="4"/>
<path d="${SHIELD}" fill="none" stroke="${GOLD}" stroke-width="9" stroke-linejoin="round"/>
${head('happy', true)}`;

export const shieldSvg = (size = 240): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 18 200 226" width="${size}" height="${(size * 226) / 200}">${shield}</svg>`;
export const inuSvg = (mood: Mood = 'happy', cap = false): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cap ? '40 20 160 188' : '46 56 148 150'}" aria-hidden="true">${head(mood, cap)}</svg>`;

/** The whole seal, with words around it. Only for places where the font of the app is at hand. */
export const sealSvg = (): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="Crest of Ian-nwb University">
<defs><path id="up" d="M44 200A156 156 0 0 1 356 200"/><path id="low" d="M20 200A180 180 0 0 0 380 200"/></defs>
<path d="M200 4A196 196 0 0 0 200 396Z" fill="${BLUE}"/><path d="M200 4A196 196 0 0 1 200 396Z" fill="${MAROON}"/>
<circle cx="200" cy="200" r="194" fill="none" stroke="${GOLD}" stroke-width="7"/>
<circle cx="200" cy="200" r="138" fill="#fff" stroke="${GOLD}" stroke-width="6"/>
<g fill="#fff" font-family="'Besley Variable', serif" font-weight="800" text-anchor="middle">
<text font-size="34" letter-spacing="1.5"><textPath href="#up" startOffset="50%">IAN-NWB UNIVERSITY</textPath></text>
<text font-size="40" letter-spacing="7"><textPath href="#low" startOffset="50%">2026</textPath></text></g>
<g transform="translate(68 60) scale(1.1)">${shield}</g></svg>`;

export const shieldUri = (): string => `data:image/svg+xml,${encodeURIComponent(shieldSvg(480))}`;
