/** Cylinder-bend page curl shaders (plan v1.2 "Rule 1 decision"). */
export const PAGE_CURL_VERTEX = /* glsl */ `
uniform float uProgress;
uniform float uRadius;
uniform float uWidth;
uniform float uDir;
varying vec2 vUv;
varying float vShade;
varying float vLocalX;

const float PI = 3.141592653589793;

void main() {
  vUv = uv;
  vec3 p = position;
  // Local x runs from the spine (0) to the free edge (uWidth).
  float x = uDir > 0.0 ? p.x : uWidth - p.x;
  float fold = mix(uWidth, -uRadius * 1.2, uProgress);
  float outX = x;
  float z = 0.0;
  float shade = 1.0;
  if (x > fold) {
    float d = x - fold;
    float theta = d / uRadius;
    if (theta < PI) {
      outX = fold + uRadius * sin(theta);
      z = uRadius * (1.0 - cos(theta));
      shade = 0.72 + 0.28 * cos(theta);
    } else {
      outX = fold - (d - PI * uRadius);
      z = 2.0 * uRadius;
      shade = 0.86;
    }
  }
  p.x = uDir > 0.0 ? outX : uWidth - outX;
  p.z = z;
  vShade = shade;
  vLocalX = outX;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

export const PAGE_CURL_FRAGMENT = /* glsl */ `
uniform sampler2D uMap;
uniform vec3 uBack;
uniform float uFade;
varying vec2 vUv;
varying float vShade;
varying float vLocalX;

void main() {
  // The sheet never crosses the spine: past it, the page has left the reader's view.
  if (vLocalX < 0.0) discard;
  vec3 base = gl_FrontFacing ? texture2D(uMap, vUv).rgb : uBack;
  gl_FragColor = vec4(base * vShade, uFade);
}
`;

/** Shadow cast by the lifted sheet on the page beneath; strongest at the fold. */
export const PAGE_SHADOW_VERTEX = /* glsl */ `
uniform float uWidth;
uniform float uDir;
varying float vX;
void main() {
  vX = uDir > 0.0 ? position.x : uWidth - position.x;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const PAGE_SHADOW_FRAGMENT = /* glsl */ `
uniform float uProgress;
uniform float uRadius;
uniform float uWidth;
uniform vec3 uShade;
varying float vX;
void main() {
  float fold = mix(uWidth, -uRadius * 1.2, uProgress);
  float d = vX - fold;
  if (d < 0.0 || uProgress <= 0.0) discard;
  float strength = 0.38 * (1.0 - uProgress) * exp(-d / (uWidth * 0.22));
  gl_FragColor = vec4(uShade, strength);
}
`;
