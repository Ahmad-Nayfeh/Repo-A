import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import type { Stage } from './stage';

/**
 * Museum lighting for the gallery exhibits (D-096 B3, research/PROPOSAL-identity-3d.md §B item 3). Procedural only:
 * - a warm key spot (about 3200 K) from the front and above that leaves a pool of light on the dark floor; it casts the
 *   shadow on the medium and high tiers (the scenes keep their baked contact shadow on every tier);
 * - a cool rim light from behind that draws the silhouette against the dark stage;
 * - a soft floor reflection on the medium and high tiers: three's Reflector at half resolution with a shader that keeps a
 *   faint, distance-faded copy (strength 0.16–0.22), drawn only when the stage draws a frame (on demand). The cutaway caps,
 *   stencil helpers and overlays (`userData.noReflect`) are hidden while the reflection is drawn.
 * The low tier (software GL, weak phones) keeps one directional key, as before: no spot cone, no reflection.
 * Everything here is freed by `Stage.dispose()` (the reflector's render target is owned by the stage).
 */
export interface MuseumOpts {
  /** centre of the exhibit on the floor and its rough radius (metres in the scene's units) */
  center: [number, number, number];
  radius: number;
  /** key light position relative to the centre */
  key?: [number, number, number];
  rim?: [number, number, number];
  keyIntensity?: number;
  rimIntensity?: number;
  /** floor height (the reflector sits a hair above it) */
  floorY?: number;
  /** a floor reflection on medium/high (default true) */
  reflect?: boolean;
}

const WARM = 0xffd7a8, COOL = 0x9fc4ff;

const FadeReflector = {
  name: 'MuseumReflector',
  uniforms: {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    strength: { value: 0.2 }, radius: { value: 1 },
  },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec2 vXY;
    #include <common>
    #include <logdepthbuf_pars_vertex>
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      vXY = position.xy;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      #include <logdepthbuf_vertex>
    }`,
  fragmentShader: /* glsl */`
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    uniform float strength;
    uniform float radius;
    varying vec4 vUv;
    varying vec2 vXY;
    #include <logdepthbuf_pars_fragment>
    void main() {
      #include <logdepthbuf_fragment>
      vec4 base = texture2DProj(tDiffuse, vUv);
      float fade = 1.0 - smoothstep(0.25, 1.0, length(vXY) / radius);
      gl_FragColor = vec4(base.rgb * color, strength * fade);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function museumLights(stage: Stage, scene: THREE.Scene, o: MuseumOpts): { key: THREE.Light; rim: THREE.DirectionalLight; reflector: Reflector | null } {
  const tier = stage.tier, low = tier === 'low';
  const [cx, cy, cz] = o.center, R = o.radius;
  const kp = o.key ?? [R * 0.9, R * 2.6, R * 2.2], rp = o.rim ?? [-R * 1.8, R * 1.4, -R * 1.9];
  const ki = o.keyIntensity ?? 2.3;
  let key: THREE.Light;
  if (low) {
    const d = new THREE.DirectionalLight(WARM, ki * 0.9);
    d.position.set(cx + kp[0], cy + kp[1], cz + kp[2]); d.target.position.set(cx, cy, cz);
    scene.add(d, d.target); key = d;
  } else {
    // decay 0: the spot's brightness does not fall with distance, so it reads like the old key inside its cone
    const s = new THREE.SpotLight(WARM, ki * 1.25, 0, 0.62, 0.55, 0);
    s.position.set(cx + kp[0], cy + kp[1], cz + kp[2]); s.target.position.set(cx, cy + R * 0.15, cz);
    s.castShadow = true;
    const sz = tier === 'high' ? 2048 : 1024;
    s.shadow.mapSize.set(sz, sz);
    s.shadow.camera.near = Math.max(0.2, R * 0.6); s.shadow.camera.far = R * 9;
    s.shadow.bias = -0.0004; s.shadow.normalBias = 0.012; s.shadow.radius = 3;
    scene.add(s, s.target); key = s;
  }
  const rim = new THREE.DirectionalLight(COOL, o.rimIntensity ?? 1.15);
  rim.position.set(cx + rp[0], cy + rp[1], cz + rp[2]); rim.target.position.set(cx, cy, cz);
  scene.add(rim, rim.target);

  let reflector: Reflector | null = null;
  if (!low && o.reflect !== false) {
    const { w, h } = stage.size(), k = tier === 'high' ? 0.75 : 0.5;
    reflector = new Reflector(new THREE.CircleGeometry(R * 2.4, 48), {
      textureWidth: Math.max(256, Math.round(w * k)), textureHeight: Math.max(256, Math.round(h * k)),
      color: 0xffffff, multisample: 0, shader: FadeReflector,
    });
    const m = reflector.material as THREE.ShaderMaterial;
    m.transparent = true; m.depthWrite = false;
    m.uniforms.strength!.value = tier === 'high' ? 0.22 : 0.16;
    m.uniforms.radius!.value = R * 2.4;
    reflector.rotation.x = -Math.PI / 2;
    reflector.position.set(cx, (o.floorY ?? 0) + 0.002, cz);
    reflector.renderOrder = -1;
    reflector.userData.noReflect = true;
    // hide what must not appear in the mirror (cut caps without a stencil buffer, x-ray lines) while it is drawn
    const draw = reflector.onBeforeRender.bind(reflector);
    reflector.onBeforeRender = (r, s, c, g, mat, grp) => {
      const hide: THREE.Object3D[] = [];
      scene.traverse((x) => { if (x.userData.noReflect && x.visible && x !== reflector) { hide.push(x); x.visible = false; } });
      draw(r, s, c, g, mat, grp);
      for (const x of hide) x.visible = true;
    };
    const rf = reflector;
    stage.own({ dispose: () => rf.dispose() });
    scene.add(reflector);
  }
  return { key, rim, reflector };
}
