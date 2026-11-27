import * as THREE from 'three';

/**
 * Night sky dome (shader, no texture): deep blue zenith, warm sodium/LED skyglow over the horizon (a city of millions
 * lights its own sky), faint stars that fade into the glow, and a moon disc with a soft halo in the direction of the
 * moonlight. Drawn first, without fog or depth write.
 */
export function nightSky(moonDir: THREE.Vector3): THREE.Mesh {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uMoon: { value: moonDir.clone().normalize() } },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() { vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uMoon; varying vec3 vDir;
      float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      void main() {
        vec3 d = normalize(vDir); float h = max(d.y, 0.0);
        vec3 zen = vec3(0.004, 0.008, 0.026), mid = vec3(0.016, 0.026, 0.06), glow = vec3(0.20, 0.12, 0.07);
        vec3 col = mix(mid, zen, smoothstep(0.0, 0.6, h));
        col += glow * exp(-h * 9.0) * 0.9 + vec3(0.05, 0.035, 0.03) * exp(-h * 30.0);
        if (d.y < 0.0) col = vec3(0.11, 0.075, 0.05) * exp(d.y * 6.0) + vec3(0.02);
        // stars: hashed cells on the sphere, twinkle-free, hidden by the skyglow near the horizon
        vec3 c = floor(d * 260.0); float s = hash(c);
        vec3 f = fract(d * 260.0) - 0.5; float star = step(0.9965, s) * smoothstep(0.3, 0.0, length(f)) * (0.4 + 2.0 * (s - 0.9965) / 0.0035);
        col += vec3(0.85, 0.9, 1.0) * star * smoothstep(0.08, 0.45, h) * 0.9;
        // moon
        float m = dot(d, uMoon);
        col += vec3(1.0, 0.97, 0.9) * smoothstep(0.99955, 0.99965, m) * 3.0;
        col += vec3(0.55, 0.62, 0.8) * pow(max(m, 0.0), 900.0) * 0.6 + vec3(0.1, 0.12, 0.18) * pow(max(m, 0.0), 40.0) * 0.25;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(4500, 48, 24), mat);
  sky.renderOrder = -10; sky.frustumCulled = false;
  return sky;
}
