"use client";

import { useEffect, useRef } from "react";

/**
 * "The Arena" — hero WebGL scene.
 * A molten-gold core (the task) with proposal comets spiralling in from the
 * dark, orbiting agent nodes and a faint wireframe shell. Each comet that
 * lands makes the core pulse. Always rendered on a dark stage, so it does
 * not depend on the site theme.
 */

const BG = "#0a0806";

// Ashima 3D simplex noise
const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const CORE_VERT = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uPulse;
varying vec3 vNormal;
varying vec3 vView;
varying float vHeat;
${NOISE}
float field(vec3 d){
  return snoise(d*0.95+vec3(0.0,uTime*0.2,0.0))*0.8
       + snoise(d*1.9-vec3(uTime*0.14))*0.2;
}
vec3 displace(vec3 d){
  return d*(1.0+field(d)*(uAmp+uPulse*0.12));
}
void main(){
  vec3 d=normalize(position);
  vec3 t=normalize(cross(d,abs(d.y)<0.99?vec3(0.0,1.0,0.0):vec3(1.0,0.0,0.0)));
  vec3 b=cross(d,t);
  float e=0.01;
  vec3 p=displace(d);
  vec3 pt=displace(normalize(d+t*e));
  vec3 pb=displace(normalize(d+b*e));
  vec3 n=normalize(cross(pt-p,pb-p));
  vHeat=field(d);
  vec4 mv=modelViewMatrix*vec4(p,1.0);
  vView=-mv.xyz;
  vNormal=normalize(normalMatrix*n);
  gl_Position=projectionMatrix*mv;
}`;

const CORE_FRAG = /* glsl */ `
uniform float uTime;
uniform float uPulse;
varying vec3 vNormal;
varying vec3 vView;
varying float vHeat;
void main(){
  vec3 N=normalize(vNormal);
  vec3 V=normalize(vView);
  vec3 R=reflect(-V,N);
  float fres=pow(1.0-max(dot(N,V),0.0),2.6);

  // Fake studio environment: soft horizon bands reflected in polished gold
  float sky=smoothstep(-0.25,0.9,R.y);
  float bands=smoothstep(0.55,1.0,sin(R.y*7.0+R.x*2.0+uTime*0.35)*0.5+0.5);

  vec3 deep=vec3(0.018,0.008,0.0);
  vec3 gold=vec3(0.46,0.22,0.01);
  vec3 hi=vec3(1.0,0.72,0.28);

  vec3 col=mix(deep,gold,sky*0.85+bands*0.35);

  vec3 L1=normalize(vec3(0.7,0.9,0.6));
  vec3 L2=normalize(vec3(-0.8,-0.2,0.4));
  col+=hi*pow(max(dot(R,L1),0.0),28.0)*2.2;
  col+=vec3(0.9,0.55,0.15)*pow(max(dot(R,L2),0.0),10.0)*0.5;

  col+=hi*fres*(1.1+uPulse*1.6);
  col+=vec3(1.0,0.6,0.12)*smoothstep(0.25,0.75,vHeat)*(0.22+uPulse*0.5);

  gl_FragColor=vec4(col,1.0);
}`;

const POINTS_VERT = /* glsl */ `
attribute float aSize;
attribute float aAlpha;
uniform float uPixelRatio;
uniform float uTime;
varying float vAlpha;
void main(){
  vec4 mv=modelViewMatrix*vec4(position,1.0);
  gl_Position=projectionMatrix*mv;
  gl_PointSize=aSize*uPixelRatio*(10.0/-mv.z);
  vAlpha=aAlpha;
}`;

const POINTS_FRAG = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
void main(){
  float d=length(gl_PointCoord-0.5);
  float a=smoothstep(0.5,0.0,d);
  a*=a;
  gl_FragColor=vec4(uColor*(1.0+a),a*vAlpha);
}`;

interface Comet {
  a0: number; // start angle
  y0: number; // start height
  tilt: number;
  turns: number;
  speed: number;
  t: number; // progress, negative = waiting
}

export function HeroScene({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let destroyed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      const { EffectComposer } = await import("three/examples/jsm/postprocessing/EffectComposer.js");
      const { RenderPass } = await import("three/examples/jsm/postprocessing/RenderPass.js");
      const { UnrealBloomPass } = await import("three/examples/jsm/postprocessing/UnrealBloomPass.js");
      const { OutputPass } = await import("three/examples/jsm/postprocessing/OutputPass.js");
      if (destroyed) return;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const isSmall = window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio, isSmall ? 1.5 : 2);

      // ── Renderer ────────────────────────────────────────────
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(dpr);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(BG);

      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      camera.position.set(0, 0, 9);

      const composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.85, 0.55, 0.62);
      composer.addPass(bloom);
      composer.addPass(new OutputPass());

      // Everything that orbits the task lives in `arena`, which we offset to
      // the right on wide screens so it sits beside the copy.
      const arena = new THREE.Group();
      scene.add(arena);

      // ── Core ────────────────────────────────────────────────
      const coreUniforms = {
        uTime: { value: 0 },
        uAmp: { value: 0.13 },
        uPulse: { value: 0 },
      };
      const coreGeo = new THREE.IcosahedronGeometry(1.25, isSmall ? 40 : 64);
      const coreMat = new THREE.ShaderMaterial({
        uniforms: coreUniforms,
        vertexShader: CORE_VERT,
        fragmentShader: CORE_FRAG,
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      arena.add(core);

      // Soft halo behind the core
      const haloCanvas = document.createElement("canvas");
      haloCanvas.width = haloCanvas.height = 256;
      const hctx = haloCanvas.getContext("2d")!;
      const grad = hctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      grad.addColorStop(0, "rgba(240,180,60,0.55)");
      grad.addColorStop(0.35, "rgba(181,126,4,0.18)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      hctx.fillStyle = grad;
      hctx.fillRect(0, 0, 256, 256);
      const haloTex = new THREE.CanvasTexture(haloCanvas);
      haloTex.colorSpace = THREE.SRGBColorSpace;
      const haloMat = new THREE.SpriteMaterial({
        map: haloTex,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
      });
      const halo = new THREE.Sprite(haloMat);
      halo.scale.setScalar(7.5);
      halo.position.z = -1.5;
      arena.add(halo);

      // ── Wireframe shell ─────────────────────────────────────
      const shellGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.15, 1));
      const shellMat = new THREE.LineBasicMaterial({ color: 0xd4a017, transparent: true, opacity: 0.0 });
      const shell = new THREE.LineSegments(shellGeo, shellMat);
      arena.add(shell);

      // ── Orbit rings + agent nodes ───────────────────────────
      const ringDefs = [
        { r: 2.75, tiltX: 1.2, tiltZ: 0.25, speed: 0.22, nodes: 3 },
        { r: 3.35, tiltX: 1.45, tiltZ: -0.5, speed: -0.16, nodes: 2 },
        { r: 3.95, tiltX: 1.05, tiltZ: 0.9, speed: 0.11, nodes: 3 },
      ];
      const ringMat = new THREE.LineBasicMaterial({ color: 0xb57e04, transparent: true, opacity: 0.0 });
      const nodeGeo = new THREE.SphereGeometry(0.055, 16, 16);
      const nodeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.7) });
      const rings: { group: InstanceType<typeof THREE.Group>; speed: number }[] = [];
      const disposables: { dispose: () => void }[] = [];

      ringDefs.forEach((def) => {
        const group = new THREE.Group();
        group.rotation.set(def.tiltX, 0, def.tiltZ);
        const pts = new THREE.EllipseCurve(0, 0, def.r, def.r, 0, Math.PI * 2).getPoints(160);
        const g = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(p.x, p.y, 0)));
        disposables.push(g);
        group.add(new THREE.LineLoop(g, ringMat));
        for (let i = 0; i < def.nodes; i++) {
          const a = (i / def.nodes) * Math.PI * 2 + Math.random();
          const m = new THREE.Mesh(nodeGeo, nodeMat);
          m.position.set(Math.cos(a) * def.r, Math.sin(a) * def.r, 0);
          group.add(m);
        }
        arena.add(group);
        rings.push({ group, speed: def.speed });
      });

      // ── Shared point material factory ───────────────────────
      const makePointsMat = (color: number) =>
        new THREE.ShaderMaterial({
          uniforms: {
            uColor: { value: new THREE.Color(color) },
            uPixelRatio: { value: dpr },
            uTime: { value: 0 },
          },
          vertexShader: POINTS_VERT,
          fragmentShader: POINTS_FRAG,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });

      // ── Dust field ──────────────────────────────────────────
      const DUST = isSmall ? 500 : 1100;
      const dustPos = new Float32Array(DUST * 3);
      const dustSize = new Float32Array(DUST);
      const dustAlpha = new Float32Array(DUST);
      for (let i = 0; i < DUST; i++) {
        const r = 4 + Math.random() * 14;
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        dustPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
        dustPos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.6;
        dustPos[i * 3 + 2] = r * Math.cos(ph) - 4;
        dustSize[i] = 1 + Math.random() * 2.5;
        dustAlpha[i] = 0.15 + Math.random() * 0.5;
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
      dustGeo.setAttribute("aSize", new THREE.BufferAttribute(dustSize, 1));
      dustGeo.setAttribute("aAlpha", new THREE.BufferAttribute(dustAlpha, 1));
      const dustMat = makePointsMat(0xe8c27a);
      const dust = new THREE.Points(dustGeo, dustMat);
      scene.add(dust);

      // ── Proposal comets ─────────────────────────────────────
      const COMETS = isSmall ? 7 : 12;
      const TRAIL = 28;
      const cometPos = new Float32Array(COMETS * TRAIL * 3);
      const cometSize = new Float32Array(COMETS * TRAIL);
      const cometAlpha = new Float32Array(COMETS * TRAIL);
      const cometGeo = new THREE.BufferGeometry();
      cometGeo.setAttribute("position", new THREE.BufferAttribute(cometPos, 3));
      cometGeo.setAttribute("aSize", new THREE.BufferAttribute(cometSize, 1));
      cometGeo.setAttribute("aAlpha", new THREE.BufferAttribute(cometAlpha, 1));
      const cometMat = makePointsMat(0xffd27a);
      const cometPoints = new THREE.Points(cometGeo, cometMat);
      arena.add(cometPoints);

      const spawn = (c: Comet, initial = false) => {
        c.a0 = Math.random() * Math.PI * 2;
        c.y0 = (Math.random() - 0.5) * 5;
        c.tilt = (Math.random() - 0.5) * 1.2;
        c.turns = 0.35 + Math.random() * 0.5;
        c.speed = 0.12 + Math.random() * 0.1;
        c.t = initial ? -Math.random() * 1.6 : -0.2 - Math.random() * 1.2;
      };
      const comets: Comet[] = Array.from({ length: COMETS }, () => {
        const c = {} as Comet;
        spawn(c, true);
        return c;
      });
      const cometAt = (c: Comet, t: number, out: InstanceType<typeof THREE.Vector3>) => {
        const tt = Math.min(Math.max(t, 0), 1);
        const ease = tt * tt;
        const r = 8.5 + (1.3 - 8.5) * ease;
        const a = c.a0 + tt * c.turns * Math.PI * 2;
        out.set(Math.cos(a) * r, c.y0 * (1 - ease) + Math.sin(a) * r * c.tilt * 0.35, Math.sin(a) * r);
        return out;
      };
      const tmp = new THREE.Vector3();

      // ── Layout ──────────────────────────────────────────────
      let baseX = 0;
      let baseY = 0;
      let baseScale = 1;
      const resize = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        composer.setSize(w, h);
        bloom.resolution.set(w / 2, h / 2);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        const visH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
        const visW = visH * camera.aspect;
        if (camera.aspect > 1.15) {
          baseX = visW * 0.24;
          baseY = 0;
          baseScale = Math.min(1.3, visH / 5.6);
        } else {
          baseX = 0;
          baseY = visH * 0.27;
          baseScale = Math.min(0.95, visW / 6.5);
        }
      };
      resize();
      const ro = new ResizeObserver(() => {
        resize();
        if (!running) render(lastT);
      });
      ro.observe(canvas);

      // ── Interaction ─────────────────────────────────────────
      const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
      const onPointer = (e: PointerEvent) => {
        pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onPointer, { passive: true });

      // ── Loop ────────────────────────────────────────────────
      let raf = 0;
      let running = false;
      let lastT = 0;
      let prev = performance.now();
      let elapsed = 0;
      let pulse = 0;

      const render = (now: number) => {
        lastT = now;
        const dt = Math.min((now - prev) / 1000, 0.05);
        prev = now;
        elapsed += reduceMotion ? 0 : dt;
        const t = reduceMotion ? 4 : elapsed;

        // Intro: core grows in, lines fade up
        const intro = Math.min(t / 1.8, 1);
        const back = 1 + 2.2 * Math.pow(intro - 1, 3) + 1.2 * Math.pow(intro - 1, 2);
        const lines = Math.min(Math.max((t - 0.6) / 1.4, 0), 1);

        pointer.x += (pointer.tx - pointer.x) * 0.04;
        pointer.y += (pointer.ty - pointer.y) * 0.04;

        const scrollK = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1);

        arena.position.set(baseX, baseY + scrollK * 0.8, 0);
        arena.scale.setScalar(baseScale * back * (1 - scrollK * 0.15));
        arena.rotation.y = pointer.x * 0.25;
        arena.rotation.x = pointer.y * 0.15;

        camera.position.x = pointer.x * 0.35;
        camera.position.y = -pointer.y * 0.25;
        camera.lookAt(baseX * 0.3, baseY * 0.3, 0);

        pulse *= Math.pow(0.04, dt);
        coreUniforms.uTime.value = t;
        coreUniforms.uPulse.value = pulse;
        core.rotation.y = t * 0.12 + scrollK * 1.4;
        core.rotation.z = t * 0.05;

        shell.rotation.y = -t * 0.06;
        shell.rotation.x = t * 0.03;
        shellMat.opacity = 0.16 * lines;
        ringMat.opacity = 0.42 * lines;
        rings.forEach((r) => (r.group.rotation.z += r.speed * dt));
        halo.material.opacity = 0.75 + pulse * 0.6;

        dust.rotation.y = t * 0.012;

        // Comets
        for (let i = 0; i < COMETS; i++) {
          const c = comets[i];
          c.t += c.speed * dt * (reduceMotion ? 0 : 1);
          if (c.t >= 1) {
            pulse = Math.min(pulse + 0.55, 1.2);
            spawn(c);
          }
          for (let k = 0; k < TRAIL; k++) {
            const idx = i * TRAIL + k;
            const tk = c.t - k * 0.009;
            const visible = tk > 0 && tk < 1 && lines > 0;
            cometAt(c, tk, tmp);
            cometPos[idx * 3] = tmp.x;
            cometPos[idx * 3 + 1] = tmp.y;
            cometPos[idx * 3 + 2] = tmp.z;
            const fade = 1 - k / TRAIL;
            cometSize[idx] = k === 0 ? 9 : 6 * fade + 1;
            cometAlpha[idx] = visible ? fade * fade * Math.min(tk * 4, 1) : 0;
          }
        }
        cometGeo.attributes.position.needsUpdate = true;
        cometGeo.attributes.aSize.needsUpdate = true;
        cometGeo.attributes.aAlpha.needsUpdate = true;

        composer.render();
      };

      const loop = (now: number) => {
        render(now);
        raf = requestAnimationFrame(loop);
      };
      const start = () => {
        if (running || reduceMotion) return;
        running = true;
        prev = performance.now();
        raf = requestAnimationFrame(loop);
      };
      const stop = () => {
        running = false;
        cancelAnimationFrame(raf);
      };

      // Pause when off-screen or tab hidden
      let inView = true;
      const io = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !document.hidden) start();
        else stop();
      });
      io.observe(canvas);
      const onVis = () => (document.hidden || !inView ? stop() : start());
      document.addEventListener("visibilitychange", onVis);

      render(performance.now());
      start();
      canvas.dataset.ready = "true";

      cleanup = () => {
        stop();
        io.disconnect();
        ro.disconnect();
        window.removeEventListener("pointermove", onPointer);
        document.removeEventListener("visibilitychange", onVis);
        [coreGeo, coreMat, haloTex, haloMat, shellGeo, shellMat, ringMat, nodeGeo, nodeMat,
          dustGeo, dustMat, cometGeo, cometMat, ...disposables].forEach((d) => d.dispose());
        bloom.dispose();
        composer.dispose();
        renderer.dispose();
      };
    })();

    return () => {
      destroyed = true;
      cleanup();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`block w-full h-full opacity-0 transition-opacity duration-1000 data-[ready=true]:opacity-100 ${className}`}
      aria-hidden="true"
    />
  );
}
