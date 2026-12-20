import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const INK = '#17233B';
const CREAM = '#FFF6E5';
const BLUE = '#2563EB';
const ORANGE = '#F59E0B';
const TEAL = '#0F766E';
const PINK = '#DB2777';
const SERIF = "Georgia, 'Noto Serif', serif";
const SANS = "Arial, 'Noto Sans', sans-serif";

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const useIn = (delay = 0) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - delay, fps, config: {damping: 16, mass: 0.9, stiffness: 110}});
  return {
    opacity: interpolate(frame - delay, [0, 10], [0, 1], clamp),
    transform: `translateY(${(1 - s) * 70}px) scale(${0.96 + s * 0.04})`,
  } as React.CSSProperties;
};

const Backdrop: React.FC<{bg: string; accent: string}> = ({bg, accent}) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 28) * 26;
  const drift2 = Math.cos(frame / 34) * 34;
  return (
    <AbsoluteFill style={{background: `linear-gradient(160deg, ${bg} 0%, #FFFFFF 78%)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', width: 620, height: 620, borderRadius: '50%', background: accent, opacity: 0.14, right: -220 + drift, top: -160}} />
      <div style={{position: 'absolute', width: 420, height: 420, borderRadius: '50%', background: ORANGE, opacity: 0.16, left: -180, bottom: 240 + drift2}} />
      <div style={{position: 'absolute', left: 72, right: 72, top: 84, display: 'flex', justifyContent: 'space-between', fontFamily: SANS, fontSize: 27, letterSpacing: 5, fontWeight: 700, color: INK}}>
        <span>OMOIDEV</span><span>VIDEO WORKFLOW</span>
      </div>
      <div style={{position: 'absolute', left: 72, right: 72, top: 138, height: 3, background: INK, opacity: 0.75}} />
    </AbsoluteFill>
  );
};

const Caption: React.FC<{text: string; duration: number; accent: string}> = ({text, duration, accent}) => {
  const frame = useCurrentFrame();
  const words = text.split(' ');
  const active = Math.min(words.length - 1, Math.floor((frame / duration) * words.length));
  return (
    <div style={{position: 'absolute', left: 72, right: 72, bottom: 96, textAlign: 'center', fontFamily: SANS, fontSize: 44, lineHeight: 1.3, fontWeight: 800}}>
      {words.map((w, i) => (
        <span key={i} style={{color: i <= active ? accent : 'rgba(23,35,59,0.35)', transition: 'none'}}>{w} </span>
      ))}
    </div>
  );
};

const Headline: React.FC<{top: string; accentWord: string; accent: string; sub?: string}> = ({top, accentWord, accent, sub}) => {
  const style = useIn(0);
  return (
    <div style={{position: 'absolute', left: 72, right: 72, top: 210, ...style}}>
      <div style={{fontFamily: SERIF, fontSize: 112, lineHeight: 1.02, fontWeight: 700, color: INK}}>{top}</div>
      <div style={{fontFamily: SERIF, fontSize: 112, lineHeight: 1.05, fontStyle: 'italic', fontWeight: 700, color: accent}}>{accentWord}</div>
      {sub ? <div style={{marginTop: 34, fontFamily: SANS, fontSize: 40, lineHeight: 1.35, color: 'rgba(23,35,59,0.78)'}}>{sub}</div> : null}
    </div>
  );
};

const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const card = useIn(18);
  const barW = interpolate(frame, [24, 62], [0, 760], clamp);
  const playScale = 1 + Math.sin(frame / 9) * 0.05;
  return (
    <AbsoluteFill>
      <Backdrop bg="#EAF0FF" accent={BLUE} />
      <Headline top="Boone sekarang" accentWord="editor video." accent={BLUE} sub="Create, edit, dan otomasi video — langsung dari chat ini." />
      <div style={{position: 'absolute', left: 72, right: 72, top: 900, background: INK, borderRadius: 44, padding: '56px 60px', color: '#fff', ...card}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 36}}>
          <div style={{width: 132, height: 132, borderRadius: '50%', background: ORANGE, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${playScale})`}}>
            <div style={{width: 0, height: 0, borderTop: '30px solid transparent', borderBottom: '30px solid transparent', borderLeft: '48px solid #fff', marginLeft: 12}} />
          </div>
          <div style={{fontFamily: SANS}}>
            <div style={{fontSize: 48, fontWeight: 800}}>Preview dulu</div>
            <div style={{fontSize: 36, opacity: 0.8, marginTop: 8}}>Approve, baru export.</div>
          </div>
        </div>
        <div style={{marginTop: 48, height: 16, borderRadius: 8, background: 'rgba(255,255,255,0.22)'}}>
          <div style={{height: 16, borderRadius: 8, background: ORANGE, width: barW}} />
        </div>
      </div>
      <Caption text="Boone sekarang editor video kamu." duration={90} accent={BLUE} />
    </AbsoluteFill>
  );
};

const ToolCard: React.FC<{name: string; desc: string; color: string; delay: number; top: number}> = ({name, desc, color, delay, top}) => {
  const style = useIn(delay);
  return (
    <div style={{position: 'absolute', left: 72, right: 72, top, background: '#fff', borderRadius: 36, padding: '42px 52px', boxShadow: '0 24px 60px rgba(23,35,59,0.12)', ...style}}>
      <div style={{fontFamily: SERIF, fontSize: 62, fontWeight: 700, color}}>{name}</div>
      <div style={{fontFamily: SANS, fontSize: 37, lineHeight: 1.35, color: 'rgba(23,35,59,0.78)', marginTop: 10}}>{desc}</div>
    </div>
  );
};

const SceneToolkit: React.FC = () => (
  <AbsoluteFill>
    <Backdrop bg="#F1E9FF" accent="#7C3AED" />
    <Headline top="Toolkit-nya" accentWord="sudah terpasang." accent="#7C3AED" />
    <ToolCard name="Remotion" desc="Motion graphics frame-accurate di React." color="#7C3AED" delay={10} top={640} />
    <ToolCard name="FFmpeg" desc="Trim, gabung, mix audio, encode MP4." color={TEAL} delay={24} top={960} />
    <ToolCard name="Caption timing" desc="Karaoke mengikuti tempo voiceover." color={PINK} delay={38} top={1280} />
    <Caption text="Remotion, FFmpeg, dan caption timing siap." duration={90} accent="#7C3AED" />
  </AbsoluteFill>
);

const STEPS = ['Script', 'Assets', 'Editing', 'Animation', 'Captions', 'Audio', 'Render'];

const SceneWorkflow: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Backdrop bg="#E6F4F1" accent={TEAL} />
      <Headline top="Satu workflow," accentWord="tujuh tahap." accent={TEAL} sub="Dari naskah sampai render, tanpa bolak-balik file." />
      <div style={{position: 'absolute', left: 72, right: 72, top: 880, display: 'flex', flexWrap: 'wrap', gap: 26}}>
        {STEPS.map((s, i) => {
          const local = frame - 12 - i * 9;
          const o = interpolate(local, [0, 10], [0, 1], clamp);
          const y = interpolate(local, [0, 14], [44, 0], clamp);
          const last = i === STEPS.length - 1;
          return (
            <div key={s} style={{opacity: o, transform: `translateY(${y}px)`, background: last ? TEAL : '#fff', color: last ? '#fff' : INK, borderRadius: 28, padding: '30px 42px', fontFamily: SANS, fontSize: 44, fontWeight: 800, boxShadow: '0 18px 44px rgba(23,35,59,0.10)'}}>
              {s}
            </div>
          );
        })}
      </div>
      <Caption text="Script sampai render, satu alur rapi." duration={90} accent={TEAL} />
    </AbsoluteFill>
  );
};

const SceneRaw: React.FC = () => {
  const before = useIn(8);
  const after = useIn(26);
  const frame = useCurrentFrame();
  const arrowX = interpolate(frame, [30, 52], [-16, 16], clamp);
  return (
    <AbsoluteFill>
      <Backdrop bg="#FFF0DC" accent={ORANGE} />
      <Headline top="Footage mentah" accentWord="jadi rapi." accent="#B45309" />
      <div style={{position: 'absolute', left: 72, right: 72, top: 700, background: '#fff', borderRadius: 36, padding: '46px 54px', ...before}}>
        <div style={{fontFamily: SANS, fontSize: 30, letterSpacing: 4, fontWeight: 800, color: '#B45309'}}>SEBELUM</div>
        <div style={{fontFamily: SANS, fontSize: 44, lineHeight: 1.35, color: INK, marginTop: 16}}>Clip mentah, jeda panjang, audio belum seimbang.</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1046, textAlign: 'center', fontSize: 72, color: '#B45309', transform: `translateY(${arrowX}px)`}}>↓</div>
      <div style={{position: 'absolute', left: 72, right: 72, top: 1160, background: INK, borderRadius: 36, padding: '46px 54px', ...after}}>
        <div style={{fontFamily: SANS, fontSize: 30, letterSpacing: 4, fontWeight: 800, color: ORANGE}}>SESUDAH</div>
        <div style={{fontFamily: SANS, fontSize: 44, lineHeight: 1.35, color: '#fff', marginTop: 16}}>Cut bersih, caption, transisi, siap posting.</div>
      </div>
      <Caption text="Footage asli tetap utuh, edit di salinannya." duration={90} accent="#B45309" />
    </AbsoluteFill>
  );
};

const SceneCta: React.FC = () => {
  const card = useIn(16);
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame / 10) * 0.02;
  return (
    <AbsoluteFill>
      <Backdrop bg="#EAF0FF" accent={BLUE} />
      <Headline top="Kirim naskah" accentWord="atau footage." accent={BLUE} sub="Sebut topiknya, atau kirim clip mentahnya. Sisanya Boone yang kerjakan." />
      <div style={{position: 'absolute', left: 72, right: 72, top: 1010, background: BLUE, borderRadius: 44, padding: '58px 60px', color: '#fff', textAlign: 'center', transform: `scale(${pulse})`, ...card}}>
        <div style={{fontFamily: SERIF, fontSize: 68, fontWeight: 700, lineHeight: 1.15}}>Preview dulu, baru export 1080 × 1920</div>
        <div style={{fontFamily: SANS, fontSize: 38, marginTop: 24, opacity: 0.9}}>OmoiDev · Build • Innovate • Grow</div>
      </div>
      <Caption text="Kirim naskah atau footage, mulai sekarang." duration={90} accent={BLUE} />
    </AbsoluteFill>
  );
};

export const BooneVideoEditor: React.FC = () => (
  <AbsoluteFill style={{background: CREAM}}>
    <Audio src={staticFile('music.wav')} volume={0.32} />
    <Sequence from={0} durationInFrames={90}><SceneHook /></Sequence>
    <Sequence from={90} durationInFrames={90}><SceneToolkit /></Sequence>
    <Sequence from={180} durationInFrames={90}><SceneWorkflow /></Sequence>
    <Sequence from={270} durationInFrames={90}><SceneRaw /></Sequence>
    <Sequence from={360} durationInFrames={90}><SceneCta /></Sequence>
  </AbsoluteFill>
);
