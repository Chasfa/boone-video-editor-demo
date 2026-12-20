import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

// Dongeng anak 60 detik, semua frame digambar dari kode (tanpa aset gambar).
// Struktur mengikuti skill explainer-video: satu ide inti (berani),
// satu beat per scene. Gerak tiga lapis (animation-principles):
// primer = Kiki, sekunder = kunang-kunang/telinga/ekor, ambient = bintang & bukit.

const SCENE = 300; // 10 detik per scene, 6 scene = 60 detik

const CAPTIONS = [
  'Di hutan yang rindang, tinggalah Kiki, kancil kecil yang ceria.',
  'Setiap malam, Kiki takut pada gelap dan bersembunyi di balik pohon.',
  'Suatu malam, seekor kunang-kunang mungil datang menyapa Kiki.',
  'Kunang-kunang mengajak Kiki berjalan, ditemani cahaya bintang-bintang.',
  'Kiki pun berani melangkah, melewati sungai dan padang bunga.',
  'Sejak malam itu Kiki tahu, gelap tidak menakutkan bila hati berani.',
];

// Palet per scene: senja -> malam -> fajar
const SKIES = [
  ['#ffd9a0', '#ff9e7d', '#7ec8a9'],
  ['#1d2a5e', '#2c3e7a', '#16224a'],
  ['#16224a', '#24356e', '#101a3c'],
  ['#1d2a5e', '#35508f', '#16224a'],
  ['#2c4a7a', '#5e7fb8', '#2a5e4a'],
  ['#ffe3b3', '#ffb37d', '#8fd0a8'],
];

const rng = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Stars: React.FC<{frame: number; count: number; opacity: number}> = ({
  frame,
  count,
  opacity,
}) => (
  <>
    {Array.from({length: count}).map((_, i) => {
      const x = rng(i + 1) * 1080;
      const y = rng(i + 101) * 1050;
      const r = 2.5 + rng(i + 201) * 4;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(frame / 22 + i * 1.7));
      return (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r}
          fill="#fff7d6"
          opacity={opacity * tw}
        />
      );
    })}
  </>
);

const Moon: React.FC<{x: number; y: number; glow: number}> = ({x, y, glow}) => (
  <g>
    <circle cx={x} cy={y} r={150} fill="#ffedb8" opacity={0.16 * glow} />
    <circle cx={x} cy={y} r={105} fill="#ffedb8" opacity={0.22 * glow} />
    <circle cx={x} cy={y} r={78} fill="#fff3c4" />
    <circle cx={x + 42} cy={y - 22} r={66} fill="#24356e" opacity={0.92} />
    <circle cx={x - 34} cy={y + 30} r={9} fill="#f2dd9a" />
    <circle cx={x - 52} cy={y - 8} r={6} fill="#f2dd9a" />
  </g>
);

const Tree: React.FC<{x: number; y: number; s: number; dark: string; leaf: string}> = ({
  x,
  y,
  s,
  dark,
  leaf,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-16 0 Q-10 -150 -6 -260 L10 -260 Q14 -140 18 0 Z" fill={dark} />
    <circle cx={-70} cy={-300} r={95} fill={leaf} />
    <circle cx={70} cy={-320} r={105} fill={leaf} />
    <circle cx={0} cy={-400} r={120} fill={leaf} />
    <circle cx={-38} cy={-360} r={14} fill="#ff8fa3" opacity={0.85} />
    <circle cx={52} cy={-290} r={12} fill="#ff8fa3" opacity={0.85} />
    <circle cx={18} cy={-430} r={12} fill="#ffd166" opacity={0.9} />
  </g>
);

const Hills: React.FC<{frame: number; back: string; front: string}> = ({
  frame,
  back,
  front,
}) => {
  const drift = Math.sin(frame / 240) * 14;
  return (
    <>
      <path
        d={`M-60 1420 Q 260 ${1180 + drift} 560 1360 T 1160 1300 L1160 1920 L-60 1920 Z`}
        fill={back}
      />
      <path
        d={`M-60 1560 Q 320 ${1380 - drift} 640 1520 T 1160 1480 L1160 1920 L-60 1920 Z`}
        fill={front}
      />
    </>
  );
};

const Flowers: React.FC<{frame: number; count: number}> = ({frame, count}) => (
  <>
    {Array.from({length: count}).map((_, i) => {
      const x = 40 + rng(i + 401) * 1000;
      const y = 1560 + rng(i + 501) * 240;
      const sway = Math.sin(frame / 18 + i) * 5;
      const colors = ['#ff8fa3', '#ffd166', '#c3a6ff', '#ffffff'];
      const c = colors[i % colors.length];
      return (
        <g key={i} transform={`translate(${x + sway} ${y})`}>
          <line x1={0} y1={0} x2={0} y2={-34} stroke="#2f7d4f" strokeWidth={5} />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle
              key={a}
              cx={Math.cos((a * Math.PI) / 180) * 13}
              cy={-44 + Math.sin((a * Math.PI) / 180) * 13}
              r={11}
              fill={c}
            />
          ))}
          <circle cx={0} cy={-44} r={8} fill="#ffdf6b" />
        </g>
      );
    })}
  </>
);

// Kiki si kancil: badan, kepala, telinga, kaki beranimasi, ekor bergoyang.
const Kiki: React.FC<{
  x: number;
  y: number;
  frame: number;
  walking: boolean;
  flip?: boolean;
  scared?: boolean;
  jump?: number;
  scale?: number;
}> = ({x, y, frame, walking, flip, scared, jump = 0, scale = 1}) => {
  const bob = walking ? Math.abs(Math.sin(frame / 4.5)) * -14 : Math.sin(frame / 16) * 4;
  const legSwing = walking ? Math.sin(frame / 4.5) * 34 : 0;
  const earDroop = scared ? 38 : Math.sin(frame / 20) * 6;
  const tailWag = Math.sin(frame / (walking ? 5 : 11)) * 18;
  const blink = frame % 110 > 103 ? 0.12 : 1;
  const squash = 1 - jump * 0.08;
  return (
    <g
      transform={`translate(${x} ${y + bob - jump * 90}) scale(${
        (flip ? -1 : 1) * scale
      } ${scale * squash})`}
    >
      {/* ekor */}
      <g transform={`rotate(${tailWag} -150 -150)`}>
        <path d="M-150 -150 Q-205 -190 -195 -245 Q-150 -225 -138 -175 Z" fill="#a9743f" />
        <circle cx={-192} cy={-240} r={17} fill="#fff3e0" />
      </g>
      {/* kaki belakang */}
      <g transform={`rotate(${legSwing} -95 -95)`}>
        <rect x={-112} y={-100} width={34} height={105} rx={16} fill="#8a5a30" />
        <rect x={-114} y={-14} width={42} height={18} rx={8} fill="#5d3b1e" />
      </g>
      <g transform={`rotate(${-legSwing} 95 -95)`}>
        <rect x={78} y={-100} width={34} height={105} rx={16} fill="#8a5a30" />
        <rect x={76} y={-14} width={42} height={18} rx={8} fill="#5d3b1e" />
      </g>
      {/* badan */}
      <ellipse cx={0} cy={-150} rx={165} ry={105} fill="#c98a4b" />
      <ellipse cx={18} cy={-118} rx={118} ry={72} fill="#e8b57d" />
      <circle cx={-70} cy={-190} r={17} fill="#fff3e0" opacity={0.9} />
      <circle cx={-18} cy={-215} r={13} fill="#fff3e0" opacity={0.9} />
      <circle cx={-105} cy={-140} r={12} fill="#fff3e0" opacity={0.85} />
      {/* kaki depan */}
      <g transform={`rotate(${-legSwing} -60 -95)`}>
        <rect x={-77} y={-100} width={34} height={105} rx={16} fill="#a9743f" />
        <rect x={-79} y={-14} width={42} height={18} rx={8} fill="#5d3b1e" />
      </g>
      <g transform={`rotate(${legSwing} 128 -95)`}>
        <rect x={111} y={-100} width={34} height={105} rx={16} fill="#a9743f" />
        <rect x={109} y={-14} width={42} height={18} rx={8} fill="#5d3b1e" />
      </g>
      {/* leher + kepala */}
      <path d="M105 -205 Q150 -285 185 -300 L235 -240 Q190 -170 140 -140 Z" fill="#c98a4b" />
      <g transform={`translate(218 -292) rotate(${scared ? 10 : Math.sin(frame / 24) * 4})`}>
        {/* telinga */}
        <g transform={`rotate(${-24 - earDroop} -28 -58)`}>
          <ellipse cx={-34} cy={-105} rx={26} ry={62} fill="#a9743f" />
          <ellipse cx={-34} cy={-100} rx={14} ry={44} fill="#ffb3c1" />
        </g>
        <g transform={`rotate(${18 + earDroop * 0.6} 34 -58)`}>
          <ellipse cx={42} cy={-102} rx={24} ry={58} fill="#c98a4b" />
          <ellipse cx={42} cy={-98} rx={13} ry={42} fill="#ffb3c1" />
        </g>
        {/* tanduk kecil */}
        <path d="M-6 -78 Q-14 -128 -34 -148 M-14 -112 Q-34 -118 -44 -132" stroke="#8a5a30" strokeWidth={11} fill="none" strokeLinecap="round" />
        <path d="M30 -80 Q34 -126 52 -144 M36 -112 Q54 -116 62 -130" stroke="#8a5a30" strokeWidth={11} fill="none" strokeLinecap="round" />
        {/* wajah */}
        <ellipse cx={0} cy={0} rx={88} ry={80} fill="#d99a58" />
        <ellipse cx={52} cy={34} rx={52} ry={40} fill="#f7dcbc" />
        <ellipse cx={92} cy={18} rx={17} ry={13} fill="#5d3b1e" />
        <path
          d={scared ? 'M58 58 Q78 48 94 58' : 'M54 52 Q76 72 98 50'}
          stroke="#5d3b1e"
          strokeWidth={7}
          fill="none"
          strokeLinecap="round"
        />
        {/* mata */}
        <g transform={`translate(18 -18) scale(1 ${blink})`}>
          <circle cx={0} cy={0} r={scared ? 19 : 16} fill="#2b1c10" />
          <circle cx={6} cy={-6} r={6} fill="#ffffff" />
        </g>
        <circle cx={-38} cy={28} r={17} fill="#ff9e9e" opacity={0.65} />
      </g>
    </g>
  );
};

const Firefly: React.FC<{x: number; y: number; frame: number; seed: number; s?: number}> = ({
  x,
  y,
  frame,
  seed,
  s = 1,
}) => {
  const fx = x + Math.sin(frame / 13 + seed * 2.1) * 46;
  const fy = y + Math.cos(frame / 11 + seed * 1.6) * 34;
  const glow = 0.55 + 0.45 * Math.sin(frame / 7 + seed * 3);
  const wing = Math.sin(frame / 1.6 + seed) * 26;
  return (
    <g transform={`translate(${fx} ${fy}) scale(${s})`}>
      <circle cx={0} cy={0} r={52} fill="#ffe98a" opacity={0.22 * glow} />
      <circle cx={0} cy={0} r={30} fill="#ffe98a" opacity={0.3 * glow} />
      <ellipse cx={-16} cy={-20} rx={24} ry={11} fill="#ffffff" opacity={0.75} transform={`rotate(${-32 - wing} -16 -20)`} />
      <ellipse cx={16} cy={-20} rx={24} ry={11} fill="#ffffff" opacity={0.75} transform={`rotate(${32 + wing} 16 -20)`} />
      <ellipse cx={0} cy={4} rx={19} ry={24} fill="#6b4f2a" />
      <circle cx={0} cy={16} r={13} fill="#ffdf6b" opacity={0.55 + 0.45 * glow} />
      <circle cx={0} cy={-24} r={15} fill="#8a6a3b" />
      <circle cx={-6} cy={-27} r={3.4} fill="#2b1c10" />
      <circle cx={6} cy={-27} r={3.4} fill="#2b1c10" />
      <path d="M-6 -15 Q0 -10 6 -15" stroke="#2b1c10" strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  );
};

const Caption: React.FC<{text: string; local: number}> = ({text, local}) => {
  const words = text.split(' ');
  const active = Math.floor(
    interpolate(local, [18, SCENE - 30], [0, words.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  const enter = spring({frame: local, fps: 30, config: {damping: 16, stiffness: 90}});
  return (
    <div
      style={{
        position: 'absolute',
        left: 64,
        right: 64,
        bottom: 92,
        transform: `translateY(${(1 - enter) * 46}px)`,
        opacity: enter,
        backgroundColor: 'rgba(24,20,48,0.72)',
        borderRadius: 36,
        padding: '34px 42px',
        textAlign: 'center',
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontSize: 47,
        lineHeight: 1.32,
        fontWeight: 700,
      }}
    >
      {words.map((w, i) => (
        <span
          key={i}
          style={{
            color: i < active ? '#ffd166' : '#ffffff',
            transition: 'none',
          }}
        >
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </div>
  );
};

export const DongengAnak: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scene = Math.min(5, Math.floor(frame / SCENE));
  const local = frame - scene * SCENE;
  const fadeIn = interpolate(local, [0, 22], [0, 1], {extrapolateRight: 'clamp'});
  const fadeOut = interpolate(local, [SCENE - 22, SCENE], [1, 0], {
    extrapolateLeft: 'clamp',
  });
  const sky = SKIES[scene];
  const night = scene >= 1 && scene <= 4;

  // Posisi Kiki per scene
  let kikiX = 470;
  let kikiY = 1560;
  let walking = false;
  let scared = false;
  let jump = 0;
  if (scene === 0) {
    kikiX = interpolate(local, [0, 210], [-260, 470], {extrapolateRight: 'clamp'});
    walking = local < 215;
    jump = local > 228 && local < 262 ? Math.sin(((local - 228) / 34) * Math.PI) : 0;
  } else if (scene === 1) {
    kikiX = 545;
    scared = true;
  } else if (scene === 2) {
    kikiX = 430;
    scared = local < 150;
    jump = local > 205 && local < 240 ? Math.sin(((local - 205) / 35) * Math.PI) * 0.7 : 0;
  } else if (scene === 3) {
    kikiX = interpolate(local, [0, SCENE], [240, 700]);
    walking = true;
  } else if (scene === 4) {
    kikiX = interpolate(local, [0, SCENE], [210, 760]);
    kikiY = 1520 - Math.sin((local / SCENE) * Math.PI) * 55;
    walking = true;
  } else {
    kikiX = 500;
    kikiY = 1470;
    jump =
      local > 60 && local < 105
        ? Math.sin(((local - 60) / 45) * Math.PI)
        : local > 150 && local < 195
          ? Math.sin(((local - 150) / 45) * Math.PI)
          : 0;
  }

  const titleIn = spring({frame: local - 8, fps, config: {damping: 13, stiffness: 70}});

  return (
    <AbsoluteFill style={{backgroundColor: sky[2], overflow: 'hidden'}}>
      <Audio src={staticFile('music.wav')} volume={0.5} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={sky[0]} />
            <stop offset="55%" stopColor={sky[1]} />
            <stop offset="100%" stopColor={sky[2]} />
          </linearGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#sky)" />
        <Stars
          frame={frame}
          count={90}
          opacity={scene === 0 ? 0.25 : scene === 5 ? 0.35 : 1}
        />
        {(scene === 0 || scene === 5) && (
          <g>
            <circle cx={scene === 0 ? 830 : 540} cy={scene === 0 ? 360 : 520} r={190} fill="#fff0b8" opacity={0.35} />
            <circle cx={scene === 0 ? 830 : 540} cy={scene === 0 ? 360 : 520} r={118} fill="#ffd166" />
          </g>
        )}
        {night && <Moon x={scene === 3 ? 800 : 825} y={330} glow={1} />}

        <g opacity={fadeIn * fadeOut}>
          <Hills
            frame={frame}
            back={night ? '#22355e' : '#5da87e'}
            front={night ? '#1a2c4e' : '#3f8f5f'}
          />
          <Tree x={120} y={1520} s={1.05} dark={night ? '#14213d' : '#6b4a2f'} leaf={night ? '#1e3a34' : '#2f7d4f'} />
          <Tree x={965} y={1500} s={1.2} dark={night ? '#14213d' : '#6b4a2f'} leaf={night ? '#1e3a34' : '#35915c'} />
          {scene !== 1 && (
            <Tree x={330} y={1460} s={0.72} dark={night ? '#16264a' : '#7a5636'} leaf={night ? '#23453c' : '#45a468'} />
          )}

          {scene === 4 && (
            <>
              {/* sungai + jembatan kayu */}
              <path d="M-20 1620 Q 300 1540 560 1610 T 1100 1580 L1100 1920 L-20 1920 Z" fill="#4a90c9" opacity={0.92} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <path
                  key={i}
                  d={`M${60 + i * 170} ${1690 + (i % 2) * 60} q 55 -18 110 0`}
                  stroke="#bfe3ff"
                  strokeWidth={9}
                  fill="none"
                  strokeLinecap="round"
                  opacity={0.55 + 0.3 * Math.sin(frame / 14 + i)}
                />
              ))}
              <path d="M90 1560 Q 540 1400 990 1545" stroke="#8a5a30" strokeWidth={34} fill="none" strokeLinecap="round" />
              <path d="M90 1560 Q 540 1400 990 1545" stroke="#a9743f" strokeWidth={20} fill="none" strokeLinecap="round" strokeDasharray="46 30" />
            </>
          )}

          <Kiki
            x={kikiX}
            y={kikiY}
            frame={frame}
            walking={walking}
            scared={scared}
            jump={jump}
            scale={1.12}
          />

          {scene === 1 && (
            <Tree x={820} y={1600} s={1.5} dark="#101c36" leaf="#1a332c" />
          )}

          {scene >= 2 && (
            <Firefly
              x={scene === 2 ? interpolate(local, [0, 170], [980, 760], {extrapolateRight: 'clamp'}) : kikiX + 330}
              y={scene === 2 ? interpolate(local, [0, 170], [620, 1050], {extrapolateRight: 'clamp'}) : kikiY - 430}
              frame={frame}
              seed={3}
              s={1.55}
            />
          )}
          {scene >= 3 &&
            [0, 1, 2, 3, 4, 5].map((i) => (
              <Firefly
                key={i}
                x={140 + i * 160}
                y={820 + (i % 3) * 190}
                frame={frame}
                seed={i * 1.7 + 1}
                s={0.72}
              />
            ))}

          <Flowers frame={frame} count={scene === 4 || scene === 5 || scene === 0 ? 16 : 6} />
        </g>
      </svg>

      {scene === 0 && (
        <div
          style={{
            position: 'absolute',
            top: 150,
            left: 70,
            right: 70,
            textAlign: 'center',
            transform: `scale(${0.8 + titleIn * 0.2}) translateY(${(1 - titleIn) * -50}px)`,
            opacity: titleIn,
            fontFamily: 'Georgia, "Times New Roman", serif',
          }}
        >
          <div style={{fontSize: 44, letterSpacing: 8, color: '#7a4a21', fontWeight: 700}}>
            DONGENG ANAK
          </div>
          <div
            style={{
              fontSize: 96,
              lineHeight: 1.08,
              color: '#4a2c14',
              fontWeight: 900,
              textShadow: '0 4px 0 rgba(255,255,255,0.45)',
              marginTop: 18,
            }}
          >
            Kiki Kancil
            <br />
            dan Bintang Kecil
          </div>
        </div>
      )}

      {scene === 5 && local > 205 && (
        <div
          style={{
            position: 'absolute',
            top: 190,
            left: 90,
            right: 90,
            textAlign: 'center',
            opacity: interpolate(local, [205, 240], [0, 1], {extrapolateRight: 'clamp'}),
            fontFamily: 'Georgia, "Times New Roman", serif',
            color: '#4a2c14',
          }}
        >
          <div style={{fontSize: 92, fontWeight: 900}}>Tamat</div>
          <div style={{fontSize: 42, fontWeight: 700, marginTop: 10}}>
            Berani itu seperti bintang kecil:
            <br />
            cahayanya cukup untuk melangkah.
          </div>
        </div>
      )}

      <Caption text={CAPTIONS[scene]} local={local} />
    </AbsoluteFill>
  );
};
