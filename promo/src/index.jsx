import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {Promo} from './Promo';
registerRoot(() => <Composition id="Promo" component={Promo} durationInFrames={3600} fps={60} width={1920} height={1080} />);
