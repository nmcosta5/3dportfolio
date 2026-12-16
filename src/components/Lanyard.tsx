import { useEffect, useRef } from "react";
import * as THREE from "three";
import "./Lanyard.css";

type LanyardProps = {
  frontImage: string;
  className?: string;
};

export default function Lanyard({ frontImage, className = "" }: LanyardProps) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = host.current;
    if (!root) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setSize(root.clientWidth || 420, root.clientHeight || 560);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.className = "lanyard-canvas";
    renderer.domElement.style.touchAction = "pan-y";
    renderer.domElement.setAttribute("aria-label", "Interactive 3D hanging profile photo");
    root.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    camera.position.set(0, 0.1, 8.8);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x718078, 2.1));
    const key = new THREE.DirectionalLight(0xffffff, 3.2);
    key.position.set(-3, 5, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xb9d8ce, 1.8);
    rim.position.set(4, 1, -3);
    scene.add(rim);

    const silver = new THREE.MeshStandardMaterial({ color: 0xd9e0df, metalness: 0.88, roughness: 0.2 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x26332e, metalness: 0.72, roughness: 0.3 });
    const strapMaterial = new THREE.MeshStandardMaterial({ color: 0x263d35, metalness: 0.16, roughness: 0.72 });
    const cardMaterial = new THREE.MeshPhysicalMaterial({ color: 0xf7faf7, roughness: 0.34, metalness: 0.05, clearcoat: 0.8, clearcoatRoughness: 0.12 });
    const card = new THREE.Group();
    scene.add(card);

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.68, 2.34, 0.075), cardMaterial);
    card.add(body);

    const loader = new THREE.TextureLoader();
    let photoTexture: THREE.Texture | null = null;
    loader.load(frontImage, texture => {
      photoTexture = texture;
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      const imageAspect = texture.image.width / texture.image.height;
      const planeAspect = 1.48 / 1.93;
      if (imageAspect > planeAspect) {
        texture.repeat.set(1, planeAspect / imageAspect);
        texture.offset.set(0, (1 - texture.repeat.y) / 2);
      } else {
        texture.repeat.set(imageAspect / planeAspect, 1);
        texture.offset.set((1 - texture.repeat.x) / 2, 0);
      }
      const portrait = new THREE.Mesh(
        new THREE.PlaneGeometry(1.48, 1.93),
        new THREE.MeshBasicMaterial({ map: texture })
      );
      portrait.position.set(0, -0.08, 0.041);
      card.add(portrait);
    });

    const back = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 1.93), new THREE.MeshStandardMaterial({ color: 0x263d35, roughness: 0.5 }));
    back.position.set(0, -0.08, -0.041);
    back.rotation.y = Math.PI;
    card.add(back);

    const topSlot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.012), darkMetal);
    topSlot.position.set(0, 1.03, 0.045);
    card.add(topSlot);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.018, 12, 36), silver);
    ring.position.set(0, 1.19, 0);
    ring.rotation.x = Math.PI / 2;
    card.add(ring);

    const clasp = new THREE.Group();
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.1), silver);
    const clipBar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.035, 0.13), darkMetal);
    clipBar.position.y = -0.035;
    clasp.add(clip, clipBar);
    clasp.position.set(0, 2.12, 0);
    scene.add(clasp);

    const strapCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.21, 2.15, 0),
      new THREE.Vector3(-0.54, 3.0, -0.08),
      new THREE.Vector3(-0.55, 4.35, -0.12),
      new THREE.Vector3(0.55, 4.35, -0.12),
      new THREE.Vector3(0.54, 3.0, -0.08),
      new THREE.Vector3(0.21, 2.15, 0)
    ]);
    const strap = new THREE.Mesh(new THREE.TubeGeometry(strapCurve, 80, 0.065, 8, false), strapMaterial);
    scene.add(strap);

    const pivot = new THREE.Group();
    scene.add(pivot);
    pivot.add(card);
    card.position.y = -0.12;
    clasp.position.y = 1.98;

    let targetX = 0;
    let targetY = 0;
    let velocityX = 0;
    let velocityY = 0;
    let rotationY = 0;
    let targetRotationY = 0;
    let dragging = false;
    let moved = false;
    let lastX = 0;
    let lastY = 0;
    let pointerStart = 0;
    let raf = 0;
    let alive = true;

    const pointerDown = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      if (Math.abs(x) < 0.9 && Math.abs(y) < 0.92) {
        dragging = true;
        moved = false;
        lastX = event.clientX;
        lastY = event.clientY;
        pointerStart = performance.now();
        renderer.domElement.setPointerCapture(event.pointerId);
      }
    };
    const pointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      targetX = THREE.MathUtils.clamp(targetX + dx * 0.005, -0.62, 0.62);
      targetY = THREE.MathUtils.clamp(targetY - dy * 0.004, -0.35, 0.35);
      velocityX += dx * 0.0007;
      velocityY -= dy * 0.0005;
      lastX = event.clientX;
      lastY = event.clientY;
    };
    const pointerUp = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (!moved && performance.now() - pointerStart < 420) targetRotationY += Math.PI;
      renderer.domElement.releasePointerCapture?.(event.pointerId);
    };
    renderer.domElement.addEventListener("pointerdown", pointerDown);
    renderer.domElement.addEventListener("pointermove", pointerMove);
    renderer.domElement.addEventListener("pointerup", pointerUp);
    renderer.domElement.addEventListener("pointercancel", pointerUp);

    const resize = () => {
      const width = Math.max(1, root.clientWidth);
      const height = Math.max(1, root.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = width / height < 0.72 ? 12.4 : 11.8;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    resize();

    const clock = new THREE.Clock();
    const animate = () => {
      if (!alive) return;
      const dt = Math.min(clock.getDelta(), 0.04);
      velocityX += -targetX * 2.1 * dt;
      velocityY += -targetY * 2.1 * dt;
      velocityX *= Math.pow(0.91, dt * 60);
      velocityY *= Math.pow(0.91, dt * 60);
      if (!dragging) {
        targetX += velocityX;
        targetY += velocityY;
      }
      pivot.rotation.z += (targetX - pivot.rotation.z) * Math.min(1, dt * 7);
      pivot.rotation.x += (targetY - pivot.rotation.x) * Math.min(1, dt * 7);
      rotationY += (targetRotationY - rotationY) * Math.min(1, dt * 5);
      card.rotation.y = rotationY;
      card.rotation.z = Math.sin(clock.elapsedTime * 0.9) * 0.025;
      clasp.rotation.z = pivot.rotation.z * 0.45;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown", pointerDown);
      renderer.domElement.removeEventListener("pointermove", pointerMove);
      renderer.domElement.removeEventListener("pointerup", pointerUp);
      renderer.domElement.removeEventListener("pointercancel", pointerUp);
      scene.traverse(object => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => {
            if ("map" in material && material.map) material.map.dispose();
            material.dispose();
          });
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === root) root.removeChild(renderer.domElement);
    };
  }, [frontImage]);

  return <div ref={host} className={`lanyard ${className}`.trim()} />;
}
