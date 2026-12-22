import { describe, expect, it, vi } from 'vitest';
import { selectTurnMode, type TurnEnvironment } from '../../src/features/magazine/transition/turnCapability';
import { createTurnController, type TurnPlayer } from '../../src/features/magazine/transition/usePageTurn';
import type { PageSnapshot } from '../../src/features/magazine/transition/pageTexture';

const capable: TurnEnvironment = {
  reducedMotion: false,
  webglAvailable: true,
  contextLost: false,
  saveData: false,
  deviceMemory: 8,
  hardwareConcurrency: 8,
};

describe('turnCapability', () => {
  it('selects webgl on a capable device', () => {
    expect(selectTurnMode(capable)).toBe('webgl');
  });
  it('selects instant under reduced motion, before any other rule', () => {
    expect(selectTurnMode({ ...capable, reducedMotion: true, webglAvailable: false })).toBe('instant');
  });
  it.each([
    ['no WebGL', { webglAvailable: false }],
    ['context lost this session', { contextLost: true }],
    ['Save-Data', { saveData: true }],
    ['deviceMemory < 4', { deviceMemory: 2 }],
    ['hardwareConcurrency < 4', { hardwareConcurrency: 2 }],
  ])('selects hinge with %s', (_label, patch) => {
    expect(selectTurnMode({ ...capable, ...patch })).toBe('hinge');
  });
});

const snapshot = {} as PageSnapshot;

function makePlayer() {
  const finishes: Array<ReturnType<typeof vi.fn>> = [];
  const resolvers: Array<() => void> = [];
  const player: TurnPlayer = {
    play: vi.fn(() => {
      const finish = vi.fn();
      finishes.push(finish);
      const done = new Promise<void>((resolve) => resolvers.push(resolve));
      return { done, finish };
    }),
  };
  return { player, finishes, resolvers };
}

describe('usePageTurn controller', () => {
  it('plays one webgl turn and focuses the target after it ends', async () => {
    const { player, resolvers } = makePlayer();
    const focusTarget = vi.fn();
    const controller = createTurnController({ detect: () => 'webgl', player, focusTarget });
    expect(controller.request(0, 1, snapshot)).toBe('webgl');
    expect(player.play).toHaveBeenCalledWith('webgl', snapshot, 1, undefined);
    expect(focusTarget).not.toHaveBeenCalled();
    resolvers[0]();
    await Promise.resolve();
    await Promise.resolve();
    expect(focusTarget).toHaveBeenCalledWith(1);
  });

  it('plays the hinge flip backwards with direction -1', () => {
    const { player } = makePlayer();
    const controller = createTurnController({ detect: () => 'hinge', player, focusTarget: vi.fn() });
    expect(controller.request(3, 2, snapshot)).toBe('hinge');
    expect(player.play).toHaveBeenCalledWith('hinge', snapshot, -1, undefined);
  });

  it('swaps instantly and focuses at once under reduced motion', () => {
    const { player } = makePlayer();
    const focusTarget = vi.fn();
    const controller = createTurnController({ detect: () => 'instant', player, focusTarget });
    expect(controller.request(0, 4, snapshot)).toBe('instant');
    expect(player.play).not.toHaveBeenCalled();
    expect(focusTarget).toHaveBeenCalledWith(4);
  });

  it('ignores a duplicate request for the current target', () => {
    const { player } = makePlayer();
    const controller = createTurnController({ detect: () => 'webgl', player, focusTarget: vi.fn() });
    expect(controller.request(2, 2, snapshot)).toBeNull();
    expect(player.play).not.toHaveBeenCalled();
  });

  it('finishes the running turn at once when a new request arrives', async () => {
    const { player, finishes, resolvers } = makePlayer();
    const focusTarget = vi.fn();
    const controller = createTurnController({ detect: () => 'webgl', player, focusTarget });
    controller.request(0, 1, snapshot);
    controller.request(1, 2, snapshot);
    expect(finishes[0]).toHaveBeenCalledTimes(1);
    expect(player.play).toHaveBeenCalledTimes(2);
    resolvers[0]();
    resolvers[1]();
    await Promise.resolve();
    await Promise.resolve();
    expect(focusTarget).toHaveBeenCalledTimes(1);
    expect(focusTarget).toHaveBeenCalledWith(2);
  });
});

describe('drag-to-turn', () => {
  function dragPlayer() {
    const release = vi.fn(async () => undefined);
    const update = vi.fn();
    const player: TurnPlayer = {
      play: vi.fn(() => ({ done: Promise.resolve(), finish: vi.fn() })),
      drag: vi.fn(() => ({ update, release })),
    };
    return { player, update, release };
  }

  it('scrubs, then focuses the target when the drag commits', async () => {
    const { player, update, release } = dragPlayer();
    const focusTarget = vi.fn();
    const controller = createTurnController({ detect: () => 'webgl', player, focusTarget });
    const drag = controller.beginDrag(0, 1, snapshot)!;
    drag.update(0.5);
    expect(update).toHaveBeenCalledWith(0.5);
    await drag.release(true);
    expect(release).toHaveBeenCalledWith(true);
    expect(focusTarget).toHaveBeenCalledWith(1);
  });

  it('snaps back without moving focus', async () => {
    const { player } = dragPlayer();
    const focusTarget = vi.fn();
    const controller = createTurnController({ detect: () => 'hinge', player, focusTarget });
    await controller.beginDrag(2, 1, snapshot)!.release(false);
    expect(focusTarget).not.toHaveBeenCalled();
  });

  it('returns no drag under reduced motion', () => {
    const { player } = dragPlayer();
    const controller = createTurnController({ detect: () => 'instant', player, focusTarget: vi.fn() });
    expect(controller.beginDrag(0, 1, snapshot)).toBeNull();
  });
});
