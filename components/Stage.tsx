"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export function Stage() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [spin, setSpin] = useState(true);
  const spinning = useRef(true);
  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) setSpin(false); }, []);
  useEffect(() => { spinning.current = spin; }, [spin]);

  useEffect(() => {
    const root = section.current!, el = canvas.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: el, alpha: true, antialias: true }); } catch { root.classList.add("no-webgl"); return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);

    // Jacket: front and back photos on two surfaces, puffed out by a depth map
    const loader = new THREE.TextureLoader();
    const photo = (name: string) => { const t = loader.load(`/jacket/${name}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    const maps = [photo("front"), photo("back")];
    const mats = maps.map((map) => new THREE.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .45, alphaTest: .5, side: THREE.DoubleSide }));
    const geos: THREE.PlaneGeometry[] = [];
    const shirt = new THREE.Group();
    const depth = new Image();
    let gone = false;
    depth.onload = () => {
      if (gone) return;
      const c = document.createElement("canvas"); c.width = depth.width; c.height = depth.height;
      const ctx = c.getContext("2d")!; ctx.drawImage(depth, 0, 0);
      const px = ctx.getImageData(0, 0, c.width, c.height).data;
      const height = 3.5, width = height * c.width / c.height;
      [1, -1].forEach((side, i) => {
        const g = new THREE.PlaneGeometry(width, height, 180, 180);
        const p = g.attributes.position, uv = g.attributes.uv;
        for (let v = 0; v < p.count; v++) {
          const x = Math.round(uv.getX(v) * (c.width - 1)), y = Math.round((1 - uv.getY(v)) * (c.height - 1));
          p.setZ(v, side * px[(y * c.width + x) * 4] / 255 * .42);
        }
        g.computeVertexNormals(); geos.push(g); shirt.add(new THREE.Mesh(g, mats[i]));
      });
    };
    depth.src = "/jacket/depth.png";

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(Float32Array.from({ length: 1500 }, () => (Math.random() - .5) * 18), 3));
    const dustMat = new THREE.PointsMaterial({ color: 0xfa1e4e, size: .035 });
    const dust = new THREE.Points(dustGeo, dustMat);

    const red = new THREE.PointLight(0xfa1e4e, 14); red.position.set(-4, 2, 3);
    const blue = new THREE.PointLight(0x5b5bff, 10); blue.position.set(4, -1, 3);
    const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(1, 2, 4);
    scene.add(shirt, dust, red, blue, key);

    const mouse = new THREE.Vector2(), eased = new THREE.Vector2();
    let frame = 0, angle = -.4, progress = 0, last = performance.now();
    const loop = (t: number) => {
      const dt = Math.min((t - last) / 1000, .05); last = t;
      const max = root.offsetHeight - innerHeight;
      const goal = max > 0 ? THREE.MathUtils.clamp(-root.getBoundingClientRect().top / max, 0, 1) : 0;
      progress += (goal - progress) * .1;
      eased.lerp(mouse, .08);
      if (spinning.current) { angle += dt * .6; dust.rotation.y += dt * .05; }
      const wide = el.clientWidth >= 900;
      shirt.rotation.set(-eased.y * .4, angle + eased.x * .9 + progress * Math.PI * 2, 0);
      shirt.position.set(wide ? 1.8 * (1 - progress) : 0, wide ? 0 : 1.1 * (1 - progress), 0);
      shirt.scale.setScalar((wide ? 1 : .65) * (1 + progress * .35));
      camera.position.set(eased.x * .5, eased.y * .3, 9); camera.lookAt(0, 0, 0);
      root.style.setProperty("--p", progress.toFixed(3));
      renderer.render(scene, camera);
      frame = requestAnimationFrame(loop);
    };
    const resize = () => { renderer.setSize(el.clientWidth, el.clientHeight, false); camera.aspect = el.clientWidth / el.clientHeight; camera.updateProjectionMatrix(); };
    const move = (e: PointerEvent) => mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1));
    addEventListener("resize", resize); addEventListener("pointermove", move);
    resize(); frame = requestAnimationFrame(loop);
    return () => {
      gone = true; cancelAnimationFrame(frame); removeEventListener("resize", resize); removeEventListener("pointermove", move);
      [...geos, ...mats, ...maps, dustGeo, dustMat, renderer].forEach((x) => x.dispose());
    };
  }, []);

  return (
    <section ref={section} className="stage hero">
      <div className="pin">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="wrap intro">
          <h1><span>Wear your</span><span>own mode</span></h1>
          <p>Contemporary clothing by AREF MOMENI.</p>
          <a href="#new" className="cta">Shop new arrivals</a>
        </div>
        <p className="outro">Built to stand out</p>
        <button className="toggle" aria-pressed={spin} onClick={() => setSpin(!spin)}>Auto-spin {spin ? "on" : "off"}</button>
      </div>
    </section>
  );
}
