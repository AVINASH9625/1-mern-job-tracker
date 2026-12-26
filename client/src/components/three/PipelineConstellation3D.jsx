import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCcw } from 'lucide-react';
import { PIPELINE_STAGES, STAGE_COLORS } from '../../utils/formatters.js';

const STAGE_POSITIONS = {
  Wishlist: new THREE.Vector3(-4.4, -0.75, 0.7),
  Applied: new THREE.Vector3(-2.2, -0.3, -0.25),
  Screening: new THREE.Vector3(0.0, 0.15, -0.7),
  Interview: new THREE.Vector3(2.2, 0.6, -0.15),
  Offer: new THREE.Vector3(4.4, 1.05, 0.75),
};

export default function PipelineConstellation3D({
  jobs = [],
  activeStatus = '',
  theme = 'daylight',
  onSelectJob,
  onSelectStatus,
  compact = false,
}) {
  const containerRef = useRef(null);
  const resetCamRef = useRef(null);
  const [hoveredInfo, setHoveredInfo] = useState(null);

  const callbacksRef = useRef({ onSelectJob, onSelectStatus });
  callbacksRef.current = { onSelectJob, onSelectStatus };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, compact ? 240 : 300);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = theme === 'midnight' ? 1.15 : 1.05;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting tailored to theme
    const ambientLight = new THREE.AmbientLight(
      theme === 'midnight' ? 0x9fb4ff : 0xfff5e8,
      theme === 'midnight' ? 0.9 : 1.15
    );
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, theme === 'midnight' ? 1.6 : 1.9);
    keyLight.position.set(6, 10, 8);
    scene.add(keyLight);

    const warmRim = new THREE.PointLight(0xe85d2a, 1.5, 22);
    warmRim.position.set(-5, 4, -4);
    scene.add(warmRim);

    const coolRim = new THREE.PointLight(0x2563eb, 1.3, 22);
    coolRim.position.set(5, -2, 5);
    scene.add(coolRim);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    const disposables = [];
    const track = (obj) => {
      disposables.push(obj);
      return obj;
    };

    // Connecting rising trajectory arc
    const curvePoints = PIPELINE_STAGES.map((stage) => STAGE_POSITIONS[stage].clone());
    const trajectoryCurve = new THREE.CatmullRomCurve3(curvePoints);
    const tubeGeo = track(new THREE.TubeGeometry(trajectoryCurve, 72, 0.032, 10, false));
    const tubeMat = track(
      new THREE.MeshStandardMaterial({
        color: theme === 'midnight' ? 0x64748b : 0xb8aa96,
        emissive: theme === 'midnight' ? 0x334155 : 0xd6cbb9,
        emissiveIntensity: 0.45,
        roughness: 0.35,
        metalness: 0.4,
        transparent: true,
        opacity: 0.65,
      })
    );
    worldGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

    // Pedestals and Orbital Rings for each stage
    const stageMeshes = [];
    const stageRings = [];

    PIPELINE_STAGES.forEach((stage, idx) => {
      const pos = STAGE_POSITIONS[stage];
      const colorHex = new THREE.Color(STAGE_COLORS[stage]);
      const isDimmed = Boolean(activeStatus && activeStatus !== stage);

      const baseGeo = track(new THREE.CylinderGeometry(0.76, 0.9, 0.14, 36));
      const baseMat = track(
        new THREE.MeshStandardMaterial({
          color: colorHex,
          roughness: 0.28,
          metalness: 0.35,
          transparent: true,
          opacity: isDimmed ? 0.25 : 0.88,
        })
      );
      const baseMesh = new THREE.Mesh(baseGeo, baseMat);
      baseMesh.position.copy(pos);
      baseMesh.userData = { kind: 'stage', stage };
      worldGroup.add(baseMesh);
      stageMeshes.push(baseMesh);

      const ringGeo = track(new THREE.TorusGeometry(0.95, 0.018, 12, 56));
      const ringMat = track(
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: isDimmed ? 0.14 : 0.48,
        })
      );
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.set(pos.x, pos.y + 0.05, pos.z);
      ringMesh.rotation.x = Math.PI / 2 - 0.15;
      ringMesh.userData = { speed: 0.35 + idx * 0.08 };
      worldGroup.add(ringMesh);
      stageRings.push(ringMesh);
    });

    // Job Application 3D Tokens floating above each stage
    const tokenMeshes = [];
    const jobsByStage = Object.fromEntries(PIPELINE_STAGES.map((s) => [s, []]));
    jobs.forEach((job) => {
      if (jobsByStage[job.status]) {
        jobsByStage[job.status].push(job);
      }
    });

    PIPELINE_STAGES.forEach((stage) => {
      const stageJobs = jobsByStage[stage];
      const basePos = STAGE_POSITIONS[stage];
      const colorHex = new THREE.Color(STAGE_COLORS[stage]);
      const isDimmed = Boolean(activeStatus && activeStatus !== stage);

      stageJobs.forEach((job, i) => {
        const count = stageJobs.length;
        const angle = (i / Math.max(count, 1)) * Math.PI * 2 + 0.4;
        const radius = count === 1 ? 0 : 0.44 + (i % 2) * 0.18;
        const elevation = 0.65 + (i % 3) * 0.34;

        const isHigh = job.priority === 'High';
        const geo = track(
          isHigh
            ? new THREE.OctahedronGeometry(0.24, 0)
            : job.priority === 'Medium'
              ? new THREE.DodecahedronGeometry(0.2, 0)
              : new THREE.BoxGeometry(0.28, 0.28, 0.28)
        );
        const mat = track(
          new THREE.MeshStandardMaterial({
            color: colorHex,
            emissive: colorHex,
            emissiveIntensity: isHigh ? 0.32 : 0.15,
            roughness: 0.2,
            metalness: 0.45,
            transparent: true,
            opacity: isDimmed ? 0.24 : 0.96,
          })
        );

        const mesh = new THREE.Mesh(geo, mat);
        const homePos = new THREE.Vector3(
          basePos.x + Math.cos(angle) * radius,
          basePos.y + elevation,
          basePos.z + Math.sin(angle) * radius
        );
        mesh.position.copy(homePos);
        mesh.userData = {
          kind: 'job',
          job,
          homeY: homePos.y,
          phase: i * 1.3 + basePos.x,
          baseScale: isHigh ? 1.08 : 0.95,
        };
        mesh.scale.setScalar(mesh.userData.baseScale);
        worldGroup.add(mesh);
        tokenMeshes.push(mesh);
      });
    });

    // Soft ambient particles
    const particleCount = 65;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6 + 0.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    const particleGeo = track(new THREE.BufferGeometry());
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = track(
      new THREE.PointsMaterial({
        size: 0.055,
        color: theme === 'midnight' ? 0xfbbf24 : 0xe85d2a,
        transparent: true,
        opacity: 0.42,
      })
    );
    const particles = new THREE.Points(particleGeo, particleMat);
    worldGroup.add(particles);

    // Camera Orbit State (spherical coordinates around target)
    const target = new THREE.Vector3(0, 0.2, 0);
    const defaultOrbit = { theta: 0.14, phi: 1.18, radius: compact ? 10.6 : 9.4 };
    const orbit = { ...defaultOrbit };
    const desiredOrbit = { ...defaultOrbit };

    if (activeStatus && STAGE_POSITIONS[activeStatus]) {
      target.lerp(STAGE_POSITIONS[activeStatus], 0.32);
      desiredOrbit.theta = (STAGE_POSITIONS[activeStatus].x / 5) * 0.28;
    }

    resetCamRef.current = () => {
      desiredOrbit.theta = defaultOrbit.theta;
      desiredOrbit.phi = defaultOrbit.phi;
      desiredOrbit.radius = defaultOrbit.radius;
    };

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-99, -99);
    let hoveredMesh = null;
    let isDragging = false;
    let downPos = { x: 0, y: 0 };
    let prevPos = { x: 0, y: 0 };

    const updateTooltipFromMesh = (mesh) => {
      if (!mesh) {
        setHoveredInfo(null);
        return;
      }
      const projected = mesh.position.clone().project(camera);
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      const left = ((projected.x + 1) / 2) * cw;
      const top = ((-projected.y + 1) / 2) * ch;
      setHoveredInfo({
        job: mesh.userData.job,
        left: Math.min(Math.max(left, 105), cw - 105),
        top: Math.max(top, 70),
      });
    };

    const onPointerDown = (e) => {
      isDragging = true;
      downPos = { x: e.clientX, y: e.clientY };
      prevPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - prevPos.x;
        const dy = e.clientY - prevPos.y;
        prevPos = { x: e.clientX, y: e.clientY };
        desiredOrbit.theta = Math.max(-1.15, Math.min(1.15, desiredOrbit.theta - dx * 0.0065));
        desiredOrbit.phi = Math.max(0.62, Math.min(1.48, desiredOrbit.phi - dy * 0.005));
      }
    };

    const onPointerUp = (e) => {
      if (!isDragging) return;
      isDragging = false;
      const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (moved < 6) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects([...tokenMeshes, ...stageMeshes], false);
        if (hits.length > 0) {
          const hitData = hits[0].object.userData;
          if (hitData.kind === 'job' && callbacksRef.current.onSelectJob) {
            callbacksRef.current.onSelectJob(hitData.job);
          } else if (hitData.kind === 'stage' && callbacksRef.current.onSelectStatus) {
            callbacksRef.current.onSelectStatus(hitData.stage);
          }
        }
      }
    };

    const onPointerLeave = () => {
      isDragging = false;
      pointerNdc.set(-99, -99);
      hoveredMesh = null;
      setHoveredInfo(null);
      renderer.domElement.style.cursor = 'grab';
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('pointerleave', onPointerLeave);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, compact ? 240 : 300);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      orbit.theta += (desiredOrbit.theta - orbit.theta) * 0.08;
      orbit.phi += (desiredOrbit.phi - orbit.phi) * 0.08;
      orbit.radius += (desiredOrbit.radius - orbit.radius) * 0.08;

      const gentleDrift = prefersReducedMotion || isDragging ? 0 : Math.sin(t * 0.35) * 0.05;
      const thetaNow = orbit.theta + gentleDrift;

      camera.position.x = target.x + orbit.radius * Math.sin(orbit.phi) * Math.sin(thetaNow);
      camera.position.y = target.y + orbit.radius * Math.cos(orbit.phi);
      camera.position.z = target.z + orbit.radius * Math.sin(orbit.phi) * Math.cos(thetaNow);
      camera.lookAt(target);

      if (!prefersReducedMotion) {
        stageRings.forEach((ring) => {
          ring.rotation.z += 0.004 * ring.userData.speed;
        });
        particles.rotation.y = t * 0.025;
      }

      tokenMeshes.forEach((mesh) => {
        if (!prefersReducedMotion) {
          mesh.position.y = mesh.userData.homeY + Math.sin(t * 1.6 + mesh.userData.phase) * 0.07;
          mesh.rotation.y += 0.009;
          mesh.rotation.x = Math.sin(t * 0.9 + mesh.userData.phase) * 0.14;
        }
        const targetScale = mesh === hoveredMesh ? mesh.userData.baseScale * 1.32 : mesh.userData.baseScale;
        mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14);
      });

      // Raycast hover check
      if (!isDragging && pointerNdc.x > -2) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(tokenMeshes, false);
        const nextHit = hits.length > 0 ? hits[0].object : null;
        if (nextHit !== hoveredMesh) {
          hoveredMesh = nextHit;
          domEl.style.cursor = hoveredMesh ? 'pointer' : 'grab';
          updateTooltipFromMesh(hoveredMesh);
        } else if (hoveredMesh) {
          updateTooltipFromMesh(hoveredMesh);
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('pointerleave', onPointerLeave);
      disposables.forEach((item) => {
        if (item.dispose) item.dispose();
      });
      renderer.dispose();
    };
  }, [jobs, activeStatus, theme, compact]);

  const countByStage = PIPELINE_STAGES.reduce((acc, s) => {
    acc[s] = jobs.filter((j) => j.status === s).length;
    return acc;
  }, {});

  return (
    <div className="stage-card">
      <div className="stage-overlay-top">
        <span className="stage-badge">
          <span className="stage-pulse" aria-hidden="true" />
          3D Career Orbit · Drag to rotate · Click any token
        </span>
        <button
          type="button"
          className="stage-badge"
          onClick={() => resetCamRef.current && resetCamRef.current()}
          title="Reset 3D Camera"
        >
          <RotateCcw size={13} />
          Reset view
        </button>
      </div>

      <div ref={containerRef} className="stage-canvas-wrap" aria-label="Interactive 3D Job Pipeline" />

      {hoveredInfo && (
        <div
          className="stage-tooltip"
          style={{ left: `${hoveredInfo.left}px`, top: `${hoveredInfo.top}px` }}
        >
          <div className="stage-tooltip-company">{hoveredInfo.job.company}</div>
          <div className="stage-tooltip-role">{hoveredInfo.job.role}</div>
          <div className="stage-tooltip-meta">
            <span>{hoveredInfo.job.status}</span>
            <span>{hoveredInfo.job.matchScore ?? 80}% match</span>
          </div>
        </div>
      )}

      {!compact && (
        <div className="stage-legend">
          <div className="stage-chips">
            <button
              type="button"
              className={`stage-chip ${activeStatus === '' ? 'active' : ''}`}
              onClick={() => onSelectStatus && onSelectStatus('')}
            >
              All ({jobs.filter((j) => j.status !== 'Archived').length})
            </button>
            {PIPELINE_STAGES.map((stage) => (
              <button
                key={stage}
                type="button"
                className={`stage-chip ${activeStatus === stage ? 'active' : ''}`}
                onClick={() => onSelectStatus && onSelectStatus(activeStatus === stage ? '' : stage)}
              >
                <span className="stage-dot" style={{ background: STAGE_COLORS[stage] }} />
                {stage} ({countByStage[stage] || 0})
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
