import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export default function SkillMatchOrb3D({ skills = [], theme = 'daylight' }) {
  const hostRef = useRef(null);
  const [hoveredSkill, setHoveredSkill] = useState(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = Math.max(host.clientWidth, 240);
    const height = 240;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 0.2, 5.2);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const disposables = [];
    const track = (item) => {
      disposables.push(item);
      return item;
    };

    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const dir = new THREE.DirectionalLight(0xfff1e0, 1.6);
    dir.position.set(4, 5, 5);
    scene.add(dir);

    const orbGroup = new THREE.Group();
    scene.add(orbGroup);

    const wireGeo = track(new THREE.IcosahedronGeometry(1.45, 1));
    const wireMat = track(
      new THREE.MeshBasicMaterial({
        color: theme === 'midnight' ? 0x475569 : 0xc2b8a7,
        wireframe: true,
        transparent: true,
        opacity: 0.45,
      })
    );
    orbGroup.add(new THREE.Mesh(wireGeo, wireMat));

    const coreGeo = track(new THREE.SphereGeometry(0.56, 24, 24));
    const coreMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe85d2a,
        emissive: 0xe85d2a,
        emissiveIntensity: 0.28,
        roughness: 0.3,
        metalness: 0.4,
      })
    );
    orbGroup.add(new THREE.Mesh(coreGeo, coreMat));

    // Fibonacci sphere node placement for skills
    const nodeList = skills.length
      ? skills.slice(0, 12)
      : [
          { name: 'React.js', owned: true, count: 5 },
          { name: 'Node.js', owned: true, count: 4 },
          { name: 'MongoDB', owned: true, count: 4 },
          { name: 'Python', owned: true, count: 3 },
          { name: 'SQL', owned: true, count: 3 },
          { name: 'TypeScript', owned: false, count: 2 },
        ];

    const nodeMeshes = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    nodeList.forEach((sk, idx) => {
      const y = 1 - (idx / Math.max(nodeList.length - 1, 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * idx;
      const r = 1.65;

      const geo = track(new THREE.SphereGeometry(0.14 + Math.min(sk.count || 1, 5) * 0.018, 18, 18));
      const color = sk.owned ? 0x059669 : 0xd97706;
      const mat = track(
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.3,
          roughness: 0.22,
          metalness: 0.35,
        })
      );

      const node = new THREE.Mesh(geo, mat);
      node.position.set(Math.cos(theta) * radiusAtY * r, y * r, Math.sin(theta) * radiusAtY * r);
      node.userData = sk;
      orbGroup.add(node);
      nodeMeshes.push(node);
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);
    let dragging = false;
    let prev = { x: 0, y: 0 };

    const onDown = (e) => {
      dragging = true;
      prev = { x: e.clientX, y: e.clientY };
    };
    const onMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (dragging) {
        orbGroup.rotation.y += (e.clientX - prev.x) * 0.01;
        orbGroup.rotation.x += (e.clientY - prev.y) * 0.01;
        prev = { x: e.clientX, y: e.clientY };
      }
    };
    const onUp = () => {
      dragging = false;
    };

    const el = renderer.domElement;
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let rafId = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!dragging && !prefersReducedMotion) {
        orbGroup.rotation.y += 0.0045;
      }

      if (pointer.x > -2) {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(nodeMeshes, false);
        setHoveredSkill(hits.length ? hits[0].object.userData : null);
      }

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      disposables.forEach((d) => d.dispose && d.dispose());
      renderer.dispose();
    };
  }, [skills, theme]);

  return (
    <div style={{ position: 'relative', borderRadius: 16, background: 'var(--bg-stage)', border: '1px solid var(--border-subtle)' }}>
      <div ref={hostRef} style={{ height: 240, cursor: 'grab' }} />
      <div
        style={{
          position: 'absolute',
          bottom: 10,
          left: 12,
          right: 12,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.75rem',
          pointerEvents: 'none',
        }}
      >
        <span className="stage-badge">
          {hoveredSkill
            ? `${hoveredSkill.name} · ${hoveredSkill.owned ? 'On Resume' : 'Growth Target'} (${hoveredSkill.count || 1} roles)`
            : 'Drag 3D Skill Sphere · Hover nodes'}
        </span>
      </div>
    </div>
  );
}
