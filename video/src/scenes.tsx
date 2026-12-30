import React from 'react';
import { AbsoluteFill, Easing, staticFile } from 'remotion';
import { Big, BinderBg, Burst, C, Chip, HAND, HEAD, MONO, Phone, pop, ramp, SANS, Sign, SunburstBg, track, useT } from './kit';

// ---------- 1. HOOK (0..150f): Dramatic tuition bill -> ₱20 wallet -> "WAIT A MINUTE..." ----------
export function Hook() {
  const t = useT();
  const odo = Math.round(ramp(t, 12, 62, 0, 60000));
  const wallet = Math.round(ramp(t, 66, 102, 60000, 20));
  const fillW = ramp(t, 66, 102, 100, 3);
  const billP = pop(t, 10, 13, 160);
  const glitch = t >= 122 ? Math.sin(t * 2.8) * 18 : 0;
  const slashP = pop(t, 124, 11, 240);
  const crestP = pop(t, 4, 12, 150);

  return (
    <AbsoluteFill>
      <SunburstBg dark speed={0.12} />

      <div style={{ position: 'absolute', left: 110, top: 220, transform: `scale(${crestP}) rotate(${Math.sin(t * 0.08) * 3}deg)` }}>
        <img
          src={staticFile('icon.svg')}
          alt=""
          style={{
            width: 340,
            height: 340,
            borderRadius: 68,
            border: `10px solid ${C.gold}`,
            boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
          }}
        />
      </div>

      <div style={{ position: 'absolute', left: 520, top: 150, right: 90 }}>
        <Big at={2} size={86} font={SANS} style={{ textAlign: 'left' }}>
          What if college tuition...
        </Big>
        <Big at={34} size={118} color={C.gold} style={{ textAlign: 'left', marginTop: 10 }}>
          was ₱0.00?
        </Big>
      </div>

      {/* Rolling Tuition Assessment Card */}
      <div
        style={{
          position: 'absolute',
          left: 520,
          top: 470,
          width: 1180,
          background: '#fff',
          borderRadius: 28,
          borderTop: '14px solid #b8142b',
          padding: '30px 42px',
          boxShadow: '0 26px 64px rgba(0,0,0,0.5)',
          opacity: Math.min(1, billP * 2),
          transform: `translate(${glitch}px, ${(1 - billP) * 120}px) scale(${0.88 + 0.12 * billP})`,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div>
            <div style={{ fontFamily: MONO, fontSize: 22, color: C.inkSoft, letterSpacing: 2 }}>REGULAR COLLEGE TUITION</div>
            <div style={{ fontFamily: MONO, fontSize: 78, fontWeight: 900, color: '#b8142b', marginTop: 6 }}>
              ₱{odo.toLocaleString('en-US')} / sem
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: MONO, fontSize: 22, color: C.inkSoft, letterSpacing: 2 }}>YOUR WALLET</div>
            <div style={{ fontFamily: MONO, fontSize: 64, fontWeight: 900, color: wallet < 1000 ? '#b8142b' : C.ok, marginTop: 6 }}>
              ₱{wallet.toLocaleString('en-US')}
            </div>
          </div>
        </div>
        <div style={{ marginTop: 22, height: 22, borderRadius: 99, background: '#e5e7eb', overflow: 'hidden' }}>
          <div
            style={{
              width: `${fillW}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #16a34a, #f59e0b, #dc2626)',
              borderRadius: 99,
            }}
          />
        </div>
      </div>

      {/* Record scratch diagonal banner */}
      {t >= 122 ? (
        <div
          style={{
            position: 'absolute',
            left: -120,
            right: -120,
            top: 830,
            background: C.gold,
            color: C.ink,
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 68,
            textAlign: 'center',
            padding: '18px 0',
            letterSpacing: 4,
            borderTop: `6px solid ${C.ink}`,
            borderBottom: `6px solid ${C.ink}`,
            boxShadow: '0 18px 46px rgba(0,0,0,0.6)',
            transform: `rotate(-4deg) translateX(${(1 - slashP) * -1400}px)`,
          }}
        >
          WAIT A MINUTE...
        </div>
      ) : null}
    </AbsoluteFill>
  );
}

// ---------- 2. TITLE (150..290f): Ian-nwb University grand drop ----------
export function Title() {
  const t = useT();
  const cP = pop(t, 0, 10, 170);
  const name = 'Ian-nwb University';

  return (
    <AbsoluteFill>
      <SunburstBg speed={0.45} />
      <Burst at={2} x={960} y={330} n={24} k={1.6} />
      <Burst at={22} x={420} y={420} n={14} k={1.2} />
      <Burst at={32} x={1500} y={420} n={14} k={1.2} />

      <div
        style={{
          position: 'absolute',
          left: 960 - 150,
          top: 90,
          transform: `scale(${cP}) rotate(${(1 - cP) * -18}deg)`,
        }}
      >
        <img
          src={staticFile('icon.svg')}
          alt=""
          style={{
            width: 300,
            height: 300,
            borderRadius: 60,
            border: `9px solid ${C.gold}`,
            boxShadow: '0 24px 60px rgba(0,0,0,0.52)',
          }}
        />
      </div>

      {/* Bouncing letter-by-letter university title */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 430,
          textAlign: 'center',
          fontFamily: HEAD,
          fontWeight: 900,
          fontSize: 136,
          color: '#FFFFFF',
          WebkitTextStroke: '14px #0e1429',
          paintOrder: 'stroke fill',
          letterSpacing: -2,
        }}
      >
        {name.split('').map((ch, i) => {
          const p = pop(t, 8 + i * 1.1, 10, 210);
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                minWidth: ch === ' ' ? 34 : undefined,
                opacity: Math.min(1, p * 2),
                transform: `translateY(${(1 - p) * 90}px) scale(${0.5 + 0.5 * p})`,
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 610,
          textAlign: 'center',
          fontFamily: HAND,
          fontStyle: 'italic',
          fontWeight: 700,
          fontSize: 66,
          color: C.goldBright,
          textShadow: '0 5px 0 #0e1429',
          opacity: ramp(t, 26, 38),
          transform: `translateY(${ramp(t, 26, 38, 30, 0)}px)`,
        }}
      >
        Why pay for college?
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 760,
          display: 'flex',
          justifyContent: 'center',
          gap: 24,
        }}
      >
        <Chip at={38} bg={C.pad} color={C.maroon}>
          Tuition: ₱0.00
        </Chip>
        <Chip at={46} bg={C.gold} color={C.ink}>
          35 Subjects
        </Chip>
        <Chip at={54} bg="#ffffff" color={C.blueDark}>
          459 Classes
        </Chip>
        <Chip at={62} bg={C.ok} color="#ffffff">
          100% Offline
        </Chip>
      </div>
    </AbsoluteFill>
  );
}

// ---------- 3. ENROLL (290..470f): REAL enrollment gameplay + 3D Avatar + ₱0.00 Installments ----------
export function EnrollScene() {
  const t = useT();
  const p1 = pop(t, 0, 12, 150);
  const p2 = pop(t, 16, 12, 150);
  const stampP = pop(t, 72, 9, 260);
  const float1 = Math.sin(t * 0.08) * 8;
  const float2 = Math.cos(t * 0.08) * 8;

  return (
    <AbsoluteFill>
      <SunburstBg speed={0.3} />

      {/* Left Phone: Real Enrollment & 3D Character Builder */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 110,
          transform: `translateY(${(1 - p1) * 320 + float1}px) rotate(-3deg) scale(${0.85 + 0.15 * p1})`,
          opacity: Math.min(1, p1 * 2),
        }}
      >
        <Phone clip="enroll" startFrom={60} playbackRate={1.55} w={440} />
      </div>

      {/* Second Phone: Real ₱0.00 Bill & Campus Confetti */}
      <div
        style={{
          position: 'absolute',
          left: 615,
          top: 165,
          transform: `translateY(${(1 - p2) * 360 + float2}px) rotate(2.5deg) scale(${0.85 + 0.15 * p2})`,
          opacity: Math.min(1, p2 * 2),
        }}
      >
        <Phone clip="enroll" startFrom={300} playbackRate={1.35} w={420} />
      </div>

      {/* Right editorial copy & slamming PAID stamp */}
      <div style={{ position: 'absolute', left: 1110, right: 70, top: 160 }}>
        <Big at={8} size={78} color={C.gold} style={{ textAlign: 'left' }}>
          Enroll in 5 windows.
        </Big>
        <Big at={26} size={56} font={SANS} style={{ textAlign: 'left', marginTop: 18 }}>
          Build your 3D student ID.
        </Big>

        <div
          style={{
            marginTop: 48,
            background: C.pad,
            border: `7px solid ${C.maroon}`,
            borderRadius: 24,
            padding: '28px 34px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
            opacity: t >= 70 ? 1 : 0,
            transform: `scale(${3.0 - 2.0 * stampP}) rotate(${-14 + 11 * stampP}deg)`,
          }}
        >
          <div style={{ fontFamily: MONO, fontSize: 24, fontWeight: 800, color: C.ok, letterSpacing: 2 }}>
            OFFICIAL ASSESSMENT · PAID
          </div>
          <div style={{ fontFamily: MONO, fontSize: 64, fontWeight: 900, color: C.maroon, marginTop: 6 }}>
            4 × ₱0.00
          </div>
          <div style={{ fontFamily: SANS, fontSize: 26, fontWeight: 700, color: C.ink, marginTop: 8 }}>
            Pay in four installments of ₱0.00.
          </div>
        </div>
        <Burst at={74} x={1460} y={560} n={18} k={1.2} />
      </div>
    </AbsoluteFill>
  );
}

// ---------- 4. CLASSES (470..640f): Binder paper + REAL Campus & Git Notebook gameplay ----------
export function ClassesScene() {
  const t = useT();
  const phP = pop(t, 4, 12, 150);
  const panY = track(t, [[0, 40], [160, -15]]);

  return (
    <AbsoluteFill>
      <BinderBg />

      <div style={{ position: 'absolute', left: 185, top: 135, width: 960 }}>
        <div style={{ fontFamily: MONO, fontSize: 26, fontWeight: 800, color: C.maroon, letterSpacing: 3 }}>
          REAL BSIT-MWA CURRICULUM
        </div>
        <Big at={4} size={94} color={C.blueDark} edge="#ffffff" style={{ textAlign: 'left', marginTop: 12 }}>
          35 Major Subjects.
        </Big>
        <Big at={22} size={86} color={C.maroon} edge="#ffffff" style={{ textAlign: 'left', marginTop: 4 }}>
          459 Real Classes.
        </Big>
        <div
          style={{
            fontFamily: SANS,
            fontSize: 34,
            fontWeight: 700,
            color: C.inkSoft,
            marginTop: 26,
            lineHeight: 1.45,
            opacity: ramp(t, 34, 48),
          }}
        >
          Nothing is locked. Open any year from day one—notes, labs, quarter-sheet quizzes, yellow-pad exams, and real projects.
        </div>

        <div style={{ display: 'flex', gap: 18, marginTop: 46 }}>
          <Chip at={44} size={34} bg="#d99d0f" color={C.ink}>
            Year 1
          </Chip>
          <Chip at={52} size={34} bg="#2f57c4" color="#fff">
            Year 2
          </Chip>
          <Chip at={60} size={34} bg="#9e2a47" color="#fff">
            Year 3
          </Chip>
          <Chip at={68} size={34} bg="#1c7c54" color="#fff">
            Year 4
          </Chip>
        </div>
      </div>

      {/* Right Phone: REAL campus + Year 1-4 notebooks + Git & GitHub opening! */}
      <div
        style={{
          position: 'absolute',
          right: 130,
          top: 90,
          transform: `translateY(${(1 - phP) * 280 + panY}px) rotate(2.5deg) scale(${0.86 + 0.14 * phP})`,
          opacity: Math.min(1, phP * 2),
        }}
      >
        <Phone clip="campus" startFrom={18} playbackRate={1.8} w={470} />
      </div>
    </AbsoluteFill>
  );
}

// ---------- 5. LANGUAGES & OFFLINE MACHINES (640..790f): Chalkboard + REAL OS gameplay ----------
const LANGS = [
  { name: 'Java', file: 'Total.java', code: 'int price = 55, qty = 3;\nSystem.out.println("Total: " + price * qty);' },
  { name: 'Python', file: 'total.py', code: 'price, qty = 55, 3\nprint(f"Total: {price * qty}")' },
  { name: 'TypeScript', file: 'total.ts', code: 'const price = 55, qty = 3;\nconsole.log(`Total: ${price * qty}`);' },
  { name: 'C#', file: 'Total.cs', code: 'int price = 55, qty = 3;\nConsole.WriteLine($"Total: {price * qty}");' },
  { name: 'Go', file: 'total.go', code: 'price, qty := 55, 3\nfmt.Printf("Total: %d\\n", price*qty)' },
  { name: 'PHP', file: 'total.php', code: '$price = 55; $qty = 3;\necho "Total: " . ($price * $qty);' },
  { name: 'Rust', file: 'total.rs', code: 'let (price, qty) = (55, 3);\nprintln!("Total: {}", price * qty);' },
];

export function LanguagesScene() {
  const t = useT();
  const phP = pop(t, 4, 12, 155);
  const idx = Math.min(6, Math.max(0, Math.floor((t / 140) * 7)));
  const cur = LANGS[idx];
  const localP = ((t / 140) * 7) - idx;
  const typed = cur.code.slice(0, Math.max(6, Math.floor(cur.code.length * Math.min(1, localP * 2.1))));

  return (
    <AbsoluteFill style={{ background: C.board }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 12, background: C.gold }} />
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 12, background: C.gold }} />

      {/* Left Phone: REAL Operating Systems offline lesson gameplay */}
      <div
        style={{
          position: 'absolute',
          left: 115,
          top: 90,
          transform: `translateX(${(1 - phP) * -280}px) rotate(-2deg)`,
          opacity: Math.min(1, phP * 2),
        }}
      >
        <Phone clip="machines" startFrom={24} playbackRate={1.6} w={465} />
      </div>

      {/* Right: 7 Languages live-typing chalkboard + Offline machines list */}
      <div style={{ position: 'absolute', left: 670, right: 85, top: 110 }}>
        <div style={{ fontFamily: MONO, fontSize: 24, fontWeight: 700, color: C.gold, letterSpacing: 2 }}>
          100% OFFLINE · ZERO INTERNET PERMISSION
        </div>
        <Big at={4} size={82} color="#ffffff" style={{ textAlign: 'left', marginTop: 10 }}>
          One course. Seven languages.
        </Big>

        {/* Live morphing terminal */}
        <div
          style={{
            marginTop: 34,
            background: C.boardDark,
            border: `4px solid ${C.gold}`,
            borderRadius: 22,
            overflow: 'hidden',
            boxShadow: '0 22px 50px rgba(0,0,0,0.5)',
          }}
        >
          <div style={{ background: '#1d2952', padding: '14px 22px', display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 22 }}>
            <span style={{ color: C.gold, fontWeight: 800 }}>{cur.file}</span>
            <span style={{ color: '#a8b5df' }}>Switches every note &amp; exam</span>
          </div>
          <pre style={{ margin: 0, padding: '26px 24px', fontFamily: MONO, fontSize: 28, lineHeight: 1.55, color: '#edf1ff', minHeight: 146 }}>
            {typed}
            {localP < 0.6 ? '▌' : ''}
          </pre>
          <div style={{ background: 'rgba(15, 122, 77, 0.28)', borderTop: '2px solid rgba(127, 227, 180, 0.35)', padding: '14px 24px', fontFamily: MONO, fontSize: 24, fontWeight: 700, color: '#8ef5c4' }}>
            ✓ Output: Total: 165
          </div>
        </div>

        {/* 7 Language pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 28 }}>
          {LANGS.map((l, i) => (
            <div
              key={l.name}
              style={{
                padding: '10px 22px',
                borderRadius: 12,
                fontFamily: MONO,
                fontSize: 25,
                fontWeight: 800,
                background: i === idx ? C.gold : '#1e2a50',
                color: i === idx ? C.ink : '#cbd5ff',
                border: i === idx ? '3px solid #fff' : '2px solid rgba(255,255,255,0.2)',
                transform: i === idx ? 'scale(1.1)' : 'scale(1)',
              }}
            >
              {l.name}
            </div>
          ))}
        </div>

        <div style={{ marginTop: 30, fontFamily: SANS, fontSize: 28, fontWeight: 700, color: '#cbd5ff' }}>
          Plus built-in Linux shell, Git, nginx, Express, MongoDB, Firestore &amp; Assembly CPU.
        </div>
      </div>
    </AbsoluteFill>
  );
}

// ---------- 6. TAMBAY 3D (790..980f): Dual live 3D gameplay phones (Canteen + Field vs Inu!) ----------
export function TambayScene() {
  const t = useT();
  const pL = pop(t, 4, 12, 155);
  const pR = pop(t, 18, 12, 155);

  return (
    <AbsoluteFill>
      <SunburstBg speed={0.35} />

      <Sign at={2} y={56} center size={64} sub="6 walkable 3D places · 55 characters · nothing here changes a grade">
        Tambay in 3D Between Classes
      </Sign>

      {/* Left Phone: REAL 3D Canteen walking + Manang dialogue */}
      <div
        style={{
          position: 'absolute',
          left: 240,
          top: 255,
          transform: `translateY(${(1 - pL) * 280}px) rotate(-3deg)`,
          opacity: Math.min(1, pL * 2),
        }}
      >
        <Phone clip="canteen" startFrom={10} playbackRate={1.35} w={420} />
        <div style={{ marginTop: 18, textAlign: 'center' }}>
          <Chip at={24} size={30} bg={C.pad} color={C.maroon}>
            Canteen · Manang's Utang Book
          </Chip>
        </div>
      </div>

      {/* Right Phone: REAL 3D Field walking + Inu the dog! */}
      <div
        style={{
          position: 'absolute',
          right: 240,
          top: 255,
          transform: `translateY(${(1 - pR) * 280}px) rotate(3deg)`,
          opacity: Math.min(1, pR * 2),
        }}
      >
        <Phone clip="field" startFrom={10} playbackRate={1.25} w={420} />
        <div style={{ marginTop: 18, textAlign: 'center' }}>
          <Chip at={36} size={30} bg={C.gold} color={C.ink}>
            Field · Penalty Shootout vs Inu
          </Chip>
        </div>
      </div>

      {/* Center floating highlights */}
      <div
        style={{
          position: 'absolute',
          left: 730,
          right: 730,
          top: 470,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
        }}
      >
        <Chip at={48} size={28} bg={C.blueDark} color="#fff">
          LRT Aircon
        </Chip>
        <Chip at={58} size={28} bg={C.maroon} color={C.gold}>
          1998 Library Ghost
        </Chip>
        <Chip at={68} size={28} bg={C.ok} color="#fff">
          33 Professors
        </Chip>
      </div>
    </AbsoluteFill>
  );
}

// ---------- 7. NUMBERS (980..1110f): Fast beat-synced stat slam ----------
export function NumbersScene() {
  const t = useT();
  const cards = [
    { num: '35', label: 'Major Subjects', sub: 'Year 1 to Year 4', bg: C.blue, at: 0 },
    { num: '459', label: 'Real Classes', sub: 'Interactive & offline', bg: C.maroon, at: 18 },
    { num: '7', label: 'Languages', sub: 'Java to Rust', bg: C.boardDark, at: 36 },
    { num: '₱0', label: 'Tuition Fee', sub: 'No ads, no tracking', bg: C.ok, at: 54 },
  ];
  return (
    <AbsoluteFill>
      <SunburstBg speed={0.55} />
      <Big at={0} size={86} color={C.gold} style={{ position: 'absolute', left: 0, right: 0, top: 105 }}>
        The jokes are a parody. The lessons are real.
      </Big>

      <div
        style={{
          position: 'absolute',
          left: 110,
          right: 110,
          top: 310,
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 32,
        }}
      >
        {cards.map((c, i) => {
          const p = pop(t, c.at, 10, 200);
          return (
            <div
              key={c.label}
              style={{
                background: c.bg,
                border: `6px solid ${C.gold}`,
                borderRadius: 30,
                padding: '54px 24px',
                textAlign: 'center',
                boxShadow: '0 22px 50px rgba(0,0,0,0.48)',
                opacity: Math.min(1, p * 2),
                transform: `translateY(${(1 - p) * 160}px) scale(${0.65 + 0.35 * p}) rotate(${(i % 2 ? 1 : -1) * (1 - p) * 8}deg)`,
              }}
            >
              <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 132, color: C.gold, lineHeight: 1 }}>{c.num}</div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: '#fff', marginTop: 18 }}>{c.label}</div>
              <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 24, color: C.pad, marginTop: 8 }}>{c.sub}</div>
            </div>
          );
        })}
      </div>

      <Burst at={2} x={310} y={540} n={12} k={1.1} />
      <Burst at={20} x={740} y={540} n={12} k={1.1} />
      <Burst at={38} x={1180} y={540} n={12} k={1.1} />
      <Burst at={56} x={1610} y={540} n={16} k={1.3} />
    </AbsoluteFill>
  );
}

// ---------- 8. OUTRO (1110..1260f): Grand Graduation Finale ----------
export function OutroScene() {
  const t = useT();
  const cP = pop(t, 4, 10, 165);
  const dP = pop(t, 20, 12, 150);
  const sheenX = ramp(t, 36, 95, -260, 1200, Easing.linear);

  return (
    <AbsoluteFill>
      <SunburstBg speed={0.4} />
      <Burst at={4} x={320} y={320} n={24} k={1.6} />
      <Burst at={12} x={1600} y={320} n={24} k={1.6} />
      <Burst at={28} x={960} y={240} n={22} k={1.5} />

      <div style={{ position: 'absolute', left: 960 - 125, top: 75, transform: `scale(${cP})` }}>
        <img
          src={staticFile('icon.svg')}
          alt=""
          style={{
            width: 250,
            height: 250,
            borderRadius: 52,
            border: `8px solid ${C.gold}`,
            boxShadow: '0 22px 54px rgba(0,0,0,0.55)',
          }}
        />
      </div>

      <Big at={6} size={102} color={C.gold} style={{ position: 'absolute', left: 0, right: 0, top: 355 }}>
        CONGRATULATIONS, GRADUATE!
      </Big>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 478,
          textAlign: 'center',
          fontFamily: HAND,
          fontStyle: 'italic',
          fontWeight: 700,
          fontSize: 42,
          color: C.pad,
          textShadow: '0 4px 0 #0e1429',
        }}
      >
        (Not a real diploma. The lessons are real.)
      </div>

      {/* Gleaming Yellow-Pad CTA Card */}
      <div
        style={{
          position: 'absolute',
          left: 440,
          right: 440,
          top: 575,
          background: C.pad,
          borderRadius: 28,
          border: `6px solid ${C.gold}`,
          borderTop: `18px solid ${C.maroon}`,
          padding: '32px 44px',
          boxShadow: '0 26px 64px rgba(0,0,0,0.55)',
          overflow: 'hidden',
          textAlign: 'center',
          opacity: Math.min(1, dP * 2),
          transform: `translateY(${(1 - dP) * 140}px) scale(${0.86 + 0.14 * dP})`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: -80,
            bottom: -80,
            left: sheenX,
            width: 150,
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent)',
            transform: 'skewX(-24deg)',
          }}
        />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, color: C.maroon, letterSpacing: 2 }}>
          PLAY FREE ON PC &amp; ANDROID
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 22, marginTop: 24 }}>
          <div style={{ background: C.blue, color: '#fff', fontFamily: MONO, fontWeight: 800, fontSize: 32, padding: '16px 28px', borderRadius: 16 }}>
            i-nu-showcase.vercel.app
          </div>
          <div style={{ background: C.maroon, color: C.gold, fontFamily: MONO, fontWeight: 800, fontSize: 32, padding: '16px 28px', borderRadius: 16 }}>
            i-nu-three.vercel.app
          </div>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, color: C.ink, marginTop: 20 }}>
          Android APK + Browser · Transfer Code Sync · Ian-nwb University
        </div>
      </div>
    </AbsoluteFill>
  );
}
