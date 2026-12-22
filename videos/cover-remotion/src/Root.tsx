import { Composition } from 'remotion';
import { Cover } from './Cover';

export const Root = () => (
  <Composition id="Cover" component={Cover} durationInFrames={135} fps={30} width={720} height={900} />
);
