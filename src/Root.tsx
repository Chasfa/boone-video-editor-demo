import React from 'react';
import {Composition} from 'remotion';
import {BooneVideoEditor} from './BooneVideoEditor';

export const Root: React.FC = () => (
  <Composition
    id="BooneVideoEditor"
    component={BooneVideoEditor}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={450}
  />
);
