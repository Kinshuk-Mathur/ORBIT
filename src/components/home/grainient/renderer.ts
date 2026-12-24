// Adapted from React Bits Grainient by David Haz. See LICENSE.md.
import { createPointerEffect } from "./pointer";
import { COMPOSITE, FIELD } from "./shaders";
import { link, toLab } from "./webgl";

// Background Studio's Dusk preset with the ORBIT palette and texture settings.
export const dusk = {
  colors: ["#120f17", "#3f0d1a", "#9b011c", "#d10b0b", "#120f17"],
  angle: 150,
  scale: 1.35,
  silk: 0.15,
  grainSize: 1.3,
  grainAmount: 0.08,
  flow: 0.8,
} as const;

const angle = (dusk.angle * Math.PI) / 180;
const directionX = Math.sin(angle);
const directionY = Math.cos(angle);
const palette = new Float32Array(
  dusk.colors.flatMap((hex) =>
    toLab([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)),
  ),
);

// Limit fill rate and framebuffer memory on Retina and ultrawide displays.
const PIXEL_BUDGET = 2560 * 1440;

export function createRenderer(canvas: HTMLCanvasElement, reducedMotion: boolean) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;

  const field = link(gl, FIELD);
  const composite = link(gl, COMPOSITE);
  const texture = gl.createTexture();
  const buffer = gl.createFramebuffer();

  function disposeResources() {
    gl?.deleteTexture(texture);
    gl?.deleteFramebuffer(buffer);
    if (field) gl?.deleteProgram(field.program);
    if (composite) gl?.deleteProgram(composite.program);
  }

  if (!field || !composite || !texture || !buffer) {
    disposeResources();
    return null;
  }

  const input = reducedMotion ? null : createPointerEffect(canvas);
  const fu = field.uniforms;
  const cu = composite.uniforms;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

  gl.useProgram(field.program);
  gl.uniform3fv(fu.uRamp, palette);
  gl.uniform1i(fu.uCount, dusk.colors.length);
  gl.uniform2f(fu.uDir, directionX, directionY);
  gl.uniform1f(fu.uBands, 1);
  gl.uniform1f(fu.uSoftness, 1);
  gl.uniform1f(fu.uFlow, dusk.flow);
  gl.uniform1f(fu.uScale, dusk.scale);
  gl.uniform1f(fu.uSilk, dusk.silk);
  gl.uniform1f(fu.uContrast, 1);
  gl.uniform1f(fu.uSaturation, 1);
  gl.useProgram(composite.program);
  gl.uniform1f(cu.uGrain, dusk.grainAmount);

  let aspect = 1;
  let fieldWidth = 0;
  let fieldHeight = 0;
  let elapsed = 0;
  let introElapsed = 0;

  const resize = () => {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    const ratio = Math.min(window.devicePixelRatio, 2, Math.sqrt(PIXEL_BUDGET / (width * height)));
    aspect = width / height;
    const pixelWidth = Math.max(1, Math.round(width * ratio));
    const pixelHeight = Math.max(1, Math.round(height * ratio));
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;

    // The field is smooth, so only the grain pass needs full resolution.
    fieldWidth = Math.max(1, Math.round(canvas.width / 2));
    fieldHeight = Math.max(1, Math.round(canvas.height / 2));
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, fieldWidth, fieldHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return false;
    gl.useProgram(field.program);
    gl.uniform1f(fu.uAspect, aspect);
    gl.uniform1f(fu.uExtent, aspect * Math.abs(directionX) + Math.abs(directionY));
    gl.useProgram(composite.program);
    gl.uniform1f(cu.uGrainSize, dusk.grainSize * ratio);
    return true;
  };

  const draw = (dt: number, introDelta = dt) => {
    elapsed += dt;
    introElapsed += introDelta;
    // Start with a hint of color, then let it spread across the background.
    const reveal = reducedMotion ? 1 : 0.3 + 0.7 * Math.min(1, introElapsed / 1.1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    gl.viewport(0, 0, fieldWidth, fieldHeight);
    gl.useProgram(field.program);
    gl.uniform1f(fu.uTime, elapsed * 0.16);
    gl.uniform1f(fu.uSettle, reveal * reveal * (3 - 2 * reveal));
    gl.uniform1f(fu.uReveal, reveal);
    if (input && dt > 0) {
      input.updateTouches(dt, aspect);
      gl.uniform4fv(fu.uStir, input.stirs);
      gl.uniform1fv(fu.uStirWeight, input.stirWeights);
      gl.uniform4fv(fu.uTwirl, input.twirls);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(composite.program);
    gl.uniform1f(cu.uFrame, Math.floor(elapsed * 24) % 97);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return {
    resize,
    draw,
    dispose() {
      input?.dispose();
      disposeResources();
    },
  };
}
