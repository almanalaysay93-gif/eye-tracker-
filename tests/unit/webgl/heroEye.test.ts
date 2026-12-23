import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { heroEyePhases } from '../../../src/features/magazine/webgl/heroEyeProgress';
import { parseCssColor } from '../../../src/features/magazine/webgl/heroEyeTokens';
import {
  bindThree,
  createPaperEyeModel, setAssembly, setIrisUnfurl, setLidOpen, triangleCount,
} from '../../../src/features/magazine/webgl/paperEye';
import { mountHeroEye } from '../../../src/features/magazine/webgl/HeroEye';

const PAL = { forest: 1, forestMid: 2, leaf: 3, sage: 4, cream: 5, gold: 6, ink: 7 };

describe('heroEyePhases', () => {
  it('is closed and exploded at 0, complete at 1', () => {
    expect(heroEyePhases(0)).toEqual({ assembly: 0, lidOpen: 0, irisUnfurl: 0 });
    expect(heroEyePhases(1)).toEqual({ assembly: 1, lidOpen: 1, irisUnfurl: 1 });
  });
  it('orders phases: assemble before lids before iris', () => {
    const m = heroEyePhases(0.5);
    expect(m.assembly).toBe(1);
    expect(m.lidOpen).toBeGreaterThan(0);
    expect(m.lidOpen).toBeLessThan(1);
    expect(m.irisUnfurl).toBe(0);
  });
  it('clamps bad input', () => {
    expect(heroEyePhases(Number.NaN).assembly).toBe(0);
    expect(heroEyePhases(5).irisUnfurl).toBe(1);
  });
});

describe('parseCssColor', () => {
  it('parses hex and rgb, rejects empty', () => {
    expect(parseCssColor(' #103F33 ')).toBe(0x103f33);
    expect(parseCssColor('#fff')).toBe(0xffffff);
    expect(parseCssColor('rgb(16, 63, 51)')).toBe(0x103f33);
    expect(parseCssColor('')).toBeNull();
  });
});

describe('paperEye model', () => {
  beforeAll(() => bindThree(THREE));
  it('stays under the R4 budget of 20k triangles', () => {
    expect(triangleCount(createPaperEyeModel(PAL))).toBeLessThan(20000);
  });
  it('assembly moves layers to rest Z', () => {
    const eye = createPaperEyeModel(PAL);
    const lid = eye.userData.layers.upperLid;
    setAssembly(eye, 0);
    expect(lid.position.z).toBeGreaterThan(lid.userData.restZ);
    setAssembly(eye, 1);
    expect(lid.position.z).toBeCloseTo(lid.userData.restZ);
  });
  it('lids and iris respond', () => {
    const eye = createPaperEyeModel(PAL);
    setIrisUnfurl(eye, 0);
    const petal = eye.userData.layers.irisOuterPetals.userData.petals[0];
    expect(petal.scale.x).toBeLessThan(0.01);
    setIrisUnfurl(eye, 1);
    expect(petal.scale.x).toBeCloseTo(1);
    const band = eye.userData.layers.upperLid.userData.bands[2];
    setLidOpen(eye, 0);
    const closedY = band.geometry.attributes.position.getY(LID_MID);
    setLidOpen(eye, 1);
    expect(band.geometry.attributes.position.getY(LID_MID)).toBeGreaterThan(closedY);
  });
});

const LID_MID = 49; // inner vertex at x = 0

describe('mountHeroEye', () => {
  it('returns null under reduced motion', async () => {
    const canvas = { clientWidth: 10, clientHeight: 10 } as unknown as HTMLCanvasElement;
    expect(await mountHeroEye(canvas, { reducedMotion: true })).toBeNull();
  });
});
