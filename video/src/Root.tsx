import { Composition } from 'remotion';
import { LENGTH, Sound, Trailer } from './Trailer';

const size = { fps: 30, width: 1920, height: 1080, durationInFrames: LENGTH };

export const Root = () => (
  <>
    <Composition id="Trailer" component={Trailer} {...size} />
    <Composition id="Silent" component={Trailer} defaultProps={{ silent: true }} {...size} />
    <Composition id="Sound" component={Sound} {...size} />
  </>
);
