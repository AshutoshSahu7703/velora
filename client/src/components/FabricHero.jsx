import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const VERT = `
uniform float uTime; uniform vec2 uMouse;
varying vec3 vPos; varying vec2 vUv;
void main() {
  vUv = uv; vec3 p = position;
  float w = sin(p.x * 0.9 + uTime * 0.7) * 0.28 + sin(p.y * 1.4 - uTime * 0.55) * 0.2 + sin((p.x * 0.6 + p.y * 0.8) * 1.3 + uTime * 0.4) * 0.18;
  float d = distance(uv, uMouse);
  w += smoothstep(0.4, 0.0, d) * 0.45 * sin(uTime * 2.2 - d * 16.0);
  p.z += w;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vPos = mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;
const FRAG = `
uniform vec3 uBase; uniform vec3 uHi;
varying vec3 vPos; varying vec2 vUv;
void main() {
  vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
  vec3 l = normalize(vec3(-0.4, 0.7, 0.8));
  vec3 v = normalize(-vPos);
  float diff = max(dot(n, l), 0.0);
  float rim = pow(1.0 - max(dot(n, v), 0.0), 2.5);
  float spec = pow(max(dot(n, normalize(l + v)), 0.0), 40.0);
  vec3 col = uBase * (0.25 + 0.75 * diff) + uHi * (spec * 0.8 + rim * 0.35);
  col += sin(vUv.x * 520.0) * sin(vUv.y * 520.0) * 0.012;
  col *= mix(0.55, 1.0, smoothstep(1.2, 0.15, length(vUv - 0.5)));
  gl_FragColor = vec4(col, 1.0);
}`;

// Flowing silk/fabric surface rendered with a custom shader. Reacts to the pointer.
export default function FabricHero() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = window.innerWidth < 768;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: !mobile, powerPreference: 'high-performance' }); } catch { return undefined; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2));
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50); camera.position.set(0, 0, 6);
    const uniforms = { uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(0.5, 0.5) }, uBase: { value: new THREE.Color('#15120c') }, uHi: { value: new THREE.Color('#d9b96f') } };
    const geo = new THREE.PlaneGeometry(11, 6.5, mobile ? 60 : 140, mobile ? 36 : 80);
    const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat); mesh.rotation.set(-0.5, 0, 0.18); mesh.position.set(1.2, -0.3, 0); scene.add(mesh);

    const target = new THREE.Vector2(0.5, 0.5); const clock = new THREE.Clock();
    let raf = 0; let visible = true;
    const frame = () => { uniforms.uTime.value = reduce ? 2 : clock.getElapsedTime(); uniforms.uMouse.value.lerp(target, 0.06); mesh.rotation.z = 0.18 + (uniforms.uMouse.value.x - 0.5) * 0.08; renderer.render(scene, camera); };
    const loop = () => { cancelAnimationFrame(raf); if (!visible) return; frame(); raf = requestAnimationFrame(loop); };
    const size = () => { const w = el.clientWidth || 1; const h = el.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); frame(); };
    size();
    const ro = new ResizeObserver(size); ro.observe(el);
    const onMove = (e) => { const r = el.getBoundingClientRect(); target.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height); };
    window.addEventListener('pointermove', onMove, { passive: true });
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !reduce) loop(); }); io.observe(el);
    if (!reduce) loop();

    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.removeEventListener('pointermove', onMove); geo.dispose(); mat.dispose(); renderer.dispose(); renderer.domElement.remove(); };
  }, []);
  return <div ref={ref} className="absolute inset-0" aria-hidden="true" />;
}
