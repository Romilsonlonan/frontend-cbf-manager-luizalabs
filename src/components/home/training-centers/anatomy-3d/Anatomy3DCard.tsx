'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import type { Athlete } from '@/lib/types';
import {
  AnatomyZoneId,
  evaluateAthleteAnatomy,
} from './anatomy-health';
import styles from './Anatomy3DCard.module.css';

interface Anatomy3DCardProps {
  athlete: Athlete;
}

export const Anatomy3DCard: React.FC<Anatomy3DCardProps> = ({ athlete }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [zoomed, setZoomed] = useState<boolean>(false);
  const [activeZone, setActiveZone] = useState<AnatomyZoneId | null>(null);

  const targetRotYRef = useRef<number>(0);
  const currentRotYRef = useRef<number>(0);
  const autoRotateRef = useRef<boolean>(true);
  const zoomedRef = useRef<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);
  const lastPointerXRef = useRef<number>(0);

  const zones = useMemo(() => evaluateAthleteAnatomy(athlete), [athlete]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    zoomedRef.current = zoomed;
  }, [zoomed]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 340;
    const height = container.clientHeight || 410;

    // Cena, Câmera e Renderer WebGL
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 1.05, 5.4);
    camera.lookAt(0, 0.95, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Iluminação cinematográfica (cyan rim + emerald fill + key light)
    const ambient = new THREE.AmbientLight(0x94c5ff, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.4);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
    rimLight.position.set(-4, 3, -3);
    scene.add(rimLight);

    const bottomGlow = new THREE.PointLight(0x10b981, 1.5, 6);
    bottomGlow.position.set(0, -0.6, 1.2);
    scene.add(bottomGlow);

    // Grupo principal do corpo humano 3D
    const bodyGroup = new THREE.Group();
    scene.add(bodyGroup);

    // Materiais holográficos translúcidos
    const bodyMat = new THREE.MeshPhongMaterial({
      color: 0x38bdf8,
      emissive: 0x0c4a6e,
      emissiveIntensity: 0.45,
      specular: 0xbae6fd,
      shininess: 90,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    });

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    });

    const addPart = (
      geo: THREE.BufferGeometry,
      pos: [number, number, number],
      rot: [number, number, number] = [0, 0, 0],
      scale: [number, number, number] = [1, 1, 1]
    ) => {
      const mesh = new THREE.Mesh(geo, bodyMat);
      mesh.position.set(...pos);
      mesh.rotation.set(...rot);
      mesh.scale.set(...scale);
      bodyGroup.add(mesh);

      const wire = new THREE.Mesh(geo, wireMat);
      wire.position.set(...pos);
      wire.rotation.set(...rot);
      wire.scale.set(scale[0] * 1.01, scale[1] * 1.01, scale[2] * 1.01);
      bodyGroup.add(wire);
    };

    // Cabeça & Pescoço
    addPart(new THREE.SphereGeometry(0.19, 24, 24), [0, 2.18, 0], [0, 0, 0], [0.92, 1.12, 0.96]);
    addPart(new THREE.CylinderGeometry(0.075, 0.09, 0.18, 16), [0, 1.93, 0]);

    // Tronco / Peitoral / Abdômen / Quadril
    addPart(new THREE.CapsuleGeometry(0.24, 0.32, 12, 24), [0, 1.56, 0], [0, 0, 0], [1.22, 1, 0.72]);
    addPart(new THREE.CylinderGeometry(0.22, 0.19, 0.34, 20), [0, 1.15, 0], [0, 0, 0], [1.08, 1, 0.72]);
    addPart(new THREE.CapsuleGeometry(0.2, 0.14, 10, 20), [0, 0.9, 0], [0, 0, 0], [1.14, 1, 0.78]);

    // Ombros, Braços, Antebraços e Mãos
    ([-1, 1] as const).forEach((side) => {
      addPart(new THREE.SphereGeometry(0.11, 16, 16), [side * 0.37, 1.74, 0]);
      addPart(new THREE.CapsuleGeometry(0.072, 0.32, 10, 16), [side * 0.43, 1.46, 0], [0, 0, side * 0.12]);
      addPart(new THREE.CapsuleGeometry(0.058, 0.3, 10, 16), [side * 0.49, 1.08, 0.04], [-0.1, 0, side * 0.08]);
      addPart(new THREE.SphereGeometry(0.06, 12, 12), [side * 0.52, 0.84, 0.06], [0, 0, 0], [0.85, 1.2, 0.6]);
    });

    // Coxas, Joelhos, Panturrilhas e Pés
    ([-1, 1] as const).forEach((side) => {
      addPart(new THREE.CapsuleGeometry(0.11, 0.44, 12, 18), [side * 0.15, 0.52, 0], [0, 0, side * -0.04]);
      addPart(new THREE.SphereGeometry(0.082, 14, 14), [side * 0.16, 0.2, 0.02]);
      addPart(new THREE.CapsuleGeometry(0.075, 0.44, 10, 16), [side * 0.16, -0.14, -0.02]);
      addPart(new THREE.BoxGeometry(0.11, 0.07, 0.24), [side * 0.16, -0.45, 0.06]);
    });

    // Helper para criar nós/órgãos clínicos dinâmicos que pulsam
    const pulsingMeshes: Array<{ mesh: THREE.Mesh; baseScale: number; phase: number }> = [];

    const createZoneMat = (hex: number, opacity = 0.85) =>
      new THREE.MeshPhongMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.9,
        transparent: true,
        opacity,
      });

    const addClinicalNode = (
      geo: THREE.BufferGeometry,
      pos: [number, number, number],
      colorHex: number,
      phase: number,
      opacity = 0.88
    ) => {
      const mat = createZoneMat(colorHex, opacity);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...pos);
      bodyGroup.add(mesh);
      pulsingMeshes.push({ mesh, baseScale: 1, phase });

      // Halo translúcido ao redor do nó
      const haloMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.24,
      });
      const halo = new THREE.Mesh(geo, haloMat);
      halo.position.set(...pos);
      halo.scale.set(1.55, 1.55, 1.55);
      bodyGroup.add(halo);
      pulsingMeshes.push({ mesh: halo, baseScale: 1.55, phase: phase + 0.6 });
    };

    // 1. Cardiovascular — Coração no peito esquerdo
    addClinicalNode(new THREE.SphereGeometry(0.095, 20, 20), [0.07, 1.6, 0.1], zones.cardiovascular.colorHex, 0.0, 0.92);

    // 2. Massa Muscular — Bíceps (esquerdo/direito) + Quadríceps (esquerdo/direito)
    addClinicalNode(new THREE.CapsuleGeometry(0.065, 0.16, 8, 14), [-0.43, 1.48, 0.03], zones.muscular.colorHex, 1.1, 0.78);
    addClinicalNode(new THREE.CapsuleGeometry(0.065, 0.16, 8, 14), [0.43, 1.48, 0.03], zones.muscular.colorHex, 1.4, 0.78);
    addClinicalNode(new THREE.CapsuleGeometry(0.09, 0.24, 10, 16), [-0.15, 0.54, 0.05], zones.muscular.colorHex, 1.8, 0.76);
    addClinicalNode(new THREE.CapsuleGeometry(0.09, 0.24, 10, 16), [0.15, 0.54, 0.05], zones.muscular.colorHex, 2.1, 0.76);

    // 3. Composição Corporal — Core / Abdômen
    addClinicalNode(new THREE.SphereGeometry(0.085, 18, 18), [0, 1.22, 0.12], zones.composition.colorHex, 2.6, 0.9);

    // 4. Gordura & Triglicerídeos — Perfil Metabólico (lateral do quadril / abdômen inferior)
    addClinicalNode(new THREE.SphereGeometry(0.065, 16, 16), [0.16, 0.95, 0.12], zones.metabolic.colorHex, 3.2, 0.88);
    addClinicalNode(new THREE.SphereGeometry(0.065, 16, 16), [-0.16, 0.95, 0.12], zones.metabolic.colorHex, 3.5, 0.88);

    // Pedestal Holográfico Sci-Fi (anéis concêntricos)
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(0, -0.52, 0);
    scene.add(pedestalGroup);

    const ringSpecs = [
      { inner: 0.45, outer: 0.5, opacity: 0.65, color: 0x38bdf8 },
      { inner: 0.72, outer: 0.75, opacity: 0.4, color: 0x10b981 },
      { inner: 0.96, outer: 1.0, opacity: 0.22, color: 0x38bdf8 },
    ];
    const rings: THREE.Mesh[] = [];
    ringSpecs.forEach((spec) => {
      const geo = new THREE.RingGeometry(spec.inner, spec.outer, 64);
      const mat = new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: spec.opacity,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(geo, mat);
      ring.rotation.x = -Math.PI / 2;
      pedestalGroup.add(ring);
      rings.push(ring);
    });

    // Interação de Arraste (Mouse & Touch)
    const onPointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      lastPointerXRef.current = e.clientX;
      setAutoRotate(false);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const deltaX = e.clientX - lastPointerXRef.current;
      lastPointerXRef.current = e.clientX;
      targetRotYRef.current += deltaX * 0.012;
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // ResizeObserver para responsividade perfeita
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    // Loop de Animação
    let animFrameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animFrameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (autoRotateRef.current && !isDraggingRef.current) {
        targetRotYRef.current += 0.0055;
      }

      currentRotYRef.current += (targetRotYRef.current - currentRotYRef.current) * 0.1;
      bodyGroup.rotation.y = currentRotYRef.current;
      bodyGroup.position.y = Math.sin(t * 1.4) * 0.025;

      const desiredZ = zoomedRef.current ? 3.85 : 5.4;
      camera.position.z += (desiredZ - camera.position.z) * 0.08;

      pulsingMeshes.forEach(({ mesh, baseScale, phase }) => {
        const pulse = 1 + Math.sin(t * 3.2 + phase) * 0.1;
        mesh.scale.setScalar(baseScale * pulse);
      });

      rings.forEach((ring, idx) => {
        ring.rotation.z = t * (idx % 2 === 0 ? 0.25 : -0.18);
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animFrameId);
      resizeObserver.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, [zones]);

  const handleFrontView = () => {
    setAutoRotate(false);
    targetRotYRef.current = 0;
  };

  const handleBackView = () => {
    setAutoRotate(false);
    targetRotYRef.current = Math.PI;
  };

  const handleFocusZone = (zoneId: AnatomyZoneId) => {
    setActiveZone((prev) => (prev === zoneId ? null : zoneId));
    setAutoRotate(false);
    if (zoneId === 'cardiovascular') targetRotYRef.current = -0.25;
    if (zoneId === 'muscular') targetRotYRef.current = 0.35;
    if (zoneId === 'composition') targetRotYRef.current = 0;
    if (zoneId === 'metabolic') targetRotYRef.current = -0.35;
  };

  const renderCallout = (zoneId: AnatomyZoneId) => {
    const z = zones[zoneId];
    return (
      <button
        type="button"
        onClick={() => handleFocusZone(zoneId)}
        className={`${styles.calloutPill} ${activeZone === zoneId ? styles.calloutPillActive : ''}`}
      >
        <div className={styles.calloutTop}>
          <span className={styles.statusDot} style={{ backgroundColor: z.colorCss }} />
          <span className={styles.calloutTitle}>{z.title}</span>
        </div>
        <p className={styles.calloutDetail}>
          {z.detail} · <strong style={{ color: z.colorCss }}>{z.statusLabel}</strong>
        </p>
      </button>
    );
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>Anatomia e Condições 3D</h3>
          <p className={styles.subtitle}>Mapeamento biomecânico · WebGL (Three.js)</p>
        </div>
        <span className={styles.badge3d}>
          <span className={styles.badgeDot} />
          Interativo 3D
        </span>
      </div>

      <div className={styles.stageWrapper}>
        <div ref={mountRef} className={styles.canvasMount} />

        {/* Callouts clínicos interativos */}
        <div className={styles.calloutsLayer}>
          <div className={styles.calloutsRow}>
            {renderCallout('muscular')}
            {renderCallout('cardiovascular')}
          </div>
          <div className={styles.calloutsRow}>
            {renderCallout('composition')}
            {renderCallout('metabolic')}
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        <div className={styles.controlsRow}>
          <button type="button" onClick={handleFrontView} className={styles.controlBtn}>
            Frente
          </button>
          <button type="button" onClick={handleBackView} className={styles.controlBtn}>
            Costas
          </button>
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={`${styles.controlBtn} ${autoRotate ? styles.controlBtnActive : ''}`}
          >
            <RotateCw className="h-3.5 w-3.5" />
            Rotação
          </button>
          <button
            type="button"
            onClick={() => setZoomed((v) => !v)}
            className={`${styles.controlBtn} ${zoomed ? styles.controlBtnActive : ''}`}
          >
            {zoomed ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
            Zoom
          </button>
        </div>

        <div className={styles.legendRow}>
          <span className={styles.legendItem}>
            <span className={styles.statusDot} style={{ backgroundColor: '#22c55e' }} />
            Bom
          </span>
          <span className={styles.legendItem}>
            <span className={styles.statusDot} style={{ backgroundColor: '#f59e0b' }} />
            Alerta
          </span>
          <span className={styles.legendItem}>
            <span className={styles.statusDot} style={{ backgroundColor: '#ef4444' }} />
            Crítico
          </span>
        </div>

        <p className={styles.hintText}>
          Clique e arraste para rotacionar o modelo · Three.js
        </p>
      </div>
    </div>
  );
};
