import React from 'react';
import {Composition} from 'remotion';
import {BooneVideoEditor} from './BooneVideoEditor';
import {DongengAnak} from './DongengAnak';

export const Root: React.FC = () => (
  <>
    {/* Komposisi utama yang dirender workflow GitHub Actions:
        dongeng anak 60 detik. */}
    <Composition
      id="BooneVideoEditor"
      component={DongengAnak}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={1800}
    />
    {/* Demo video editor 15 detik (benchmark pertama). */}
    <Composition
      id="BooneVideoEditorDemo"
      component={BooneVideoEditor}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={450}
    />
  </>
);
