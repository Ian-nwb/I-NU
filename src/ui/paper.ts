/** Certificates and the diploma, drawn as a picture, so that they can be shared, printed and put on a wall. */
import { inuSvg, shieldSvg } from './crest.ts';

const BLUE = '#23408f';
const MAROON = '#7a1526';
const GOLD = '#d49a12';
const INK = '#1a2138';
const W = 2000;
const H = 1414;

export interface Sheet {
  kind: 'certificate' | 'diploma';
  name: string;
  /** The subject, or the degree. */
  what: string;
  /** The points, and what they are called. */
  grade: string;
  honors?: string;
  date: string;
  no: string;
  prof: string;
  /** The face for the diploma. */
  photo?: string;
  subjects: number;
  classes: number;
}
const picture = (src: string): Promise<HTMLImageElement> =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => no(new Error('picture'));
    i.src = src;
  });
const svg = (s: string) => `data:image/svg+xml,${encodeURIComponent(s)}`;

export async function drawSheet(d: Sheet): Promise<string> {
  await Promise.all(['850 60px "Besley Variable"', '500 40px "Besley Variable"', '700 60px Kalam', '450 30px Atkinson', '700 30px Atkinson'].map((f) => document.fonts.load(f).catch(() => undefined)));
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d')!;
  const big = d.kind === 'diploma';

  c.fillStyle = '#fffdf4';
  c.fillRect(0, 0, W, H);
  // Fine lines like on money. Nobody will copy this, but it feels right.
  c.lineWidth = 1.4;
  for (const [color, phase] of [[BLUE, 0], [MAROON, 1.6]] as const) {
    c.strokeStyle = color;
    c.globalAlpha = 0.11;
    for (let k = 0; k < 15; k++) {
      c.beginPath();
      for (let x = 0; x <= W; x += 8) {
        const y = H / 2 + Math.sin(x / 210 + phase + k * 0.09) * (130 + k * 34) * Math.cos(x / 760 + k * 0.05);
        x ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.stroke();
    }
  }
  c.globalAlpha = 1;

  // The frame: blue on the left, maroon on the right, gold in between.
  const frame = (at: number, w: number) => {
    const g = c.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0.499, BLUE);
    g.addColorStop(0.501, MAROON);
    c.strokeStyle = g;
    c.lineWidth = w;
    c.strokeRect(at, at, W - 2 * at, H - 2 * at);
  };
  frame(34, 34);
  c.strokeStyle = GOLD;
  c.lineWidth = 6;
  c.strokeRect(66, 66, W - 132, H - 132);
  c.lineWidth = 2;
  c.strokeRect(80, 80, W - 160, H - 160);
  for (const [x, y, a] of [[80, 80, 0], [W - 80, 80, 1], [W - 80, H - 80, 2], [80, H - 80, 3]] as const) {
    c.save();
    c.translate(x, y);
    c.rotate((a * Math.PI) / 2);
    c.fillStyle = GOLD;
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.ellipse(46 + Math.cos((i * Math.PI) / 8) * 34, 46 + Math.sin((i * Math.PI) / 8) * 34, 26, 8, (i * Math.PI) / 8, 0, 7);
      c.fill();
    }
    c.beginPath();
    c.arc(40, 40, 11, 0, 7);
    c.fill();
    c.restore();
  }

  const mid = W / 2;
  /** One line in the middle. It gets smaller until it fits. */
  const line = (text: string, y: number, font: (px: number) => string, px: number, color = INK, wide = W - 420, x = mid): number => {
    let p = px;
    do c.font = font(p);
    while (c.measureText(text).width > wide && (p -= 2) > 20);
    c.fillStyle = color;
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.fillText(text, x, y);
    return c.measureText(text).width;
  };
  const display = (w: number) => (px: number) => `${w} ${px}px "Besley Variable", serif`;
  const plain = (px: number) => `450 ${px}px Atkinson, sans-serif`;
  const bold = (px: number) => `700 ${px}px Atkinson, sans-serif`;
  const hand = (px: number) => `700 ${px}px Kalam, cursive`;

  const crest = await picture(svg(shieldSvg(480)));
  c.drawImage(crest, mid - 82, 98, 164, 185);
  line('Ian-nwb University', 356, display(850), 72, INK);
  line(big ? 'To everybody who can read this: hello.' : 'Certificate of Completion', 420, big ? display(500) : display(700), big ? 40 : 50, big ? INK : MAROON);

  line(big ? 'After all subjects, all exams, and no tuition at all,' : 'This is to certify that', 494, plain, 36);
  const n = line(d.name, 612, hand, 122, BLUE, W - 700);
  c.fillStyle = GOLD;
  c.fillRect(mid - Math.max(n, 700) / 2 - 30, 640, Math.max(n, 700) + 60, 4);
  if (big) {
    line('is hereby given the degree of', 706, plain, 36);
    line('Bachelor of Science in Information Technology', 786, display(850), 64);
    line('Mobile and Web Applications', 848, display(600), 46, MAROON);
    line(`${d.honors ? `${d.honors}, with` : 'with'} a GWA of ${d.grade}`, 914, bold, 38);
    line(`${d.subjects} subjects, ${d.classes} classes, 0 pesos, and all the rights that come with knowing things.`, 964, plain, 31);
  } else {
    line('has finished the subject', 712, plain, 36);
    line(d.what, 808, display(850), 74);
    line(`with a grade of ${d.grade}`, 884, bold, 40);
    line(`after ${d.classes} classes, all quizzes and both exams, without paying anything to anybody.`, 940, plain, 31);
  }

  // Two signatures. One of them cannot write.
  const sign = async (x: number, who: string, role: string, dog = false) => {
    c.fillStyle = INK;
    c.fillRect(x - 230, 1158, 460, 3);
    if (dog) {
      c.save();
      c.translate(x, 1098);
      c.rotate(-0.2);
      c.fillStyle = '#2b3150';
      c.beginPath();
      c.ellipse(0, 16, 33, 27, 0, 0, 7);
      for (const [px, py, r] of [[-39, -14, 0.5], [-15, -36, 0.15], [15, -36, -0.15], [39, -14, -0.5]] as const) (c.moveTo(px + 13, py), c.ellipse(px, py, 12.5, 17, r, 0, 7));
      c.fill();
      c.restore();
    } else line(who, 1134, hand, 62, '#26397e', 440, x);
    line(who, 1200, bold, 30, INK, 470, x);
    line(role, 1236, plain, 27, '#4d5674', 470, x);
  };
  await sign(mid - 560, d.prof, big ? 'Founder, teacher, janitor' : 'Professor');
  await sign(mid + 560, 'Inu', big ? 'Dean, and a very good boy' : 'Dean of Good Boys', true);

  // The seal, or the face.
  if (big && d.photo) {
    const face = await picture(d.photo);
    const [pw, ph] = [196, 245];
    c.save();
    c.translate(mid - pw / 2, 1010);
    const g = c.createLinearGradient(0, 0, pw, 0);
    g.addColorStop(0.5, '#cfdcf4');
    g.addColorStop(0.5, '#f1d5d8');
    c.fillStyle = g;
    c.fillRect(0, 0, pw, ph);
    const k = Math.max(pw / face.naturalWidth, ph / face.naturalHeight);
    const [sw, sh] = [pw / k, ph / k];
    c.drawImage(face, (face.naturalWidth - sw) / 2, (face.naturalHeight - sh) / 2, sw, sh, 0, 0, pw, ph);
    c.strokeStyle = GOLD;
    c.lineWidth = 7;
    c.strokeRect(0, 0, pw, ph);
    c.restore();
  } else {
    c.save();
    c.translate(mid, 1106);
    for (const [dx, col] of [[-1, BLUE], [1, MAROON]] as const) {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(dx * 8, 40);
      c.lineTo(dx * 78, 40);
      c.lineTo(dx * 96, 158);
      c.lineTo(dx * 56, 134);
      c.lineTo(dx * 26, 158);
      c.closePath();
      c.fill();
    }
    c.fillStyle = '#f2b71f';
    c.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const r = i % 2 ? 96 : 84;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.fill();
    c.strokeStyle = '#a87408';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, 0, 70, 0, 7);
    c.stroke();
    c.drawImage(await picture(svg(inuSvg('proud', false))), -52, -56, 104, 105);
    c.restore();
  }
  // The honest line. It belongs to the paper, so it stays readable.
  line(`${d.date}. No. ${d.no}. A parody: Ian-nwb University is not a real school, and this is not an academic credential.`, H - 106, bold, 25, '#4d5674', W - 420);
  return canvas.toDataURL('image/png');
}
