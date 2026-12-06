import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useReducedMotion } from '../../hooks/useAppHooks';
import { ContentType } from '../../types/domain';

interface ThreeHeroSculptureProps {
  activeType: ContentType;
  onSelectType: (type: ContentType) => void;
}

interface OrbitNodeMeta {
  type: ContentType;
  label: string;
  subtitle: string;
  accent: string;
  angleOffset: number;
  radius: number;
  yAmp: number;
}

const ORBIT_NODES: OrbitNodeMeta[] = [
  {
    type: 'pdf',
    label: 'PDF',
    subtitle: 'Reports',
    accent: '#2675E8',
    angleOffset: 0,
    radius: 2.38,
    yAmp: 0.35,
  },
  {
    type: 'image',
    label: 'IMG',
    subtitle: 'Photos',
    accent: '#65B5FF',
    angleOffset: (Math.PI * 2) / 5,
    radius: 2.45,
    yAmp: 0.42,
  },
  {
    type: 'video',
    label: 'VID',
    subtitle: 'Clips',
    accent: '#3B82F6',
    angleOffset: ((Math.PI * 2) / 5) * 2,
    radius: 2.32,
    yAmp: 0.3,
  },
  {
    type: 'document',
    label: 'DOC',
    subtitle: 'Specs',
    accent: '#1D4ED8',
    angleOffset: ((Math.PI * 2) / 5) * 3,
    radius: 2.48,
    yAmp: 0.38,
  },
  {
    type: 'link',
    label: 'URL',
    subtitle: 'Links',
    accent: '#65B5FF',
    angleOffset: ((Math.PI * 2) / 5) * 4,
    radius: 2.35,
    yAmp: 0.34,
  },
];

function detectSoftwareRenderer(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Software Rasterizer|ANGLE \(.*Software/i.test(
      renderer
    );
  } catch {
    return false;
  }
}

function createPlaqueTexture(
  label: string,
  subtitle: string,
  accent: string,
  active: boolean,
  anisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 160);

    // Crisp card fill
    ctx.fillStyle = active ? '#2675E8' : '#0B1730';
    ctx.beginPath();
    ctx.roundRect(8, 8, 240, 144, 24);
    ctx.fill();

    // Rim stroke
    ctx.lineWidth = active ? 5 : 3;
    ctx.strokeStyle = active ? '#FFFFFF' : accent;
    ctx.stroke();

    // Accent strip
    ctx.fillStyle = active ? '#FFFFFF' : accent;
    ctx.beginPath();
    ctx.roundRect(28, 30, 56, 10, 5);
    ctx.fill();

    // Bold type code
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 54px Manrope, sans-serif';
    ctx.fillText(label, 28, 100);

    // Subtitle
    ctx.fillStyle = active ? '#DCEBFF' : '#94B3DB';
    ctx.font = '600 22px Manrope, sans-serif';
    ctx.fillText(subtitle, 28, 132);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
}

export const ThreeHeroSculpture: React.FC<ThreeHeroSculptureProps> = ({
  activeType,
  onSelectType,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  const activeTypeRef = useRef<ContentType>(activeType);
  activeTypeRef.current = activeType;

  const onSelectTypeRef = useRef(onSelectType);
  onSelectTypeRef.current = onSelectType;

  const refreshTexturesRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    refreshTexturesRef.current?.();
  }, [activeType]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareRenderer();
    const width = container.clientWidth || 520;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0, 1.1, 6.9);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Studio IBL environment reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    // 3-point + hemisphere studio lighting
    const hemi = new THREE.HemisphereLight(0x65b5ff, 0x123b75, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff8ef, 2.2);
    keyLight.position.set(4.5, 5.5, 5.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x65b5ff, 1.8);
    rimLight.position.set(-5, -2, -4);
    scene.add(rimLight);

    const coreGlowLight = new THREE.PointLight(0x2675e8, 3.6, 10);
    coreGlowLight.position.set(0, 0, 0);
    scene.add(coreGlowLight);

    // OrbitControls for interactive drag-to-rotate
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.autoRotate = !reducedMotion;
    controls.autoRotateSpeed = 0.85;
    controls.minPolarAngle = Math.PI * 0.28;
    controls.maxPolarAngle = Math.PI * 0.72;

    // Central GroupLens Discovery Crystal Assembly
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    const crystalGeo = new THREE.IcosahedronGeometry(1.12, 1);
    const crystalMat = isSoftwareGl
      ? new THREE.MeshStandardMaterial({
          color: 0x2675e8,
          emissive: 0x123b75,
          emissiveIntensity: 0.45,
          roughness: 0.18,
          metalness: 0.45,
          transparent: true,
          opacity: 0.88,
          flatShading: true,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0x65b5ff,
          emissive: 0x123b75,
          emissiveIntensity: 0.35,
          roughness: 0.12,
          metalness: 0.1,
          transmission: 0.72,
          thickness: 1.4,
          ior: 1.45,
          flatShading: true,
        });
    const crystalMesh = new THREE.Mesh(crystalGeo, crystalMat);
    heroGroup.add(crystalMesh);

    const innerCoreGeo = new THREE.OctahedronGeometry(0.48, 0);
    const innerCoreMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x65b5ff,
      emissiveIntensity: 1.45,
      roughness: 0.2,
      metalness: 0.2,
    });
    const innerCore = new THREE.Mesh(innerCoreGeo, innerCoreMat);
    heroGroup.add(innerCore);

    const wireGeo = new THREE.IcosahedronGeometry(1.26, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x65b5ff,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    heroGroup.add(wireMesh);

    // Dual gyroscopic orbital rings
    const ringGeo1 = new THREE.TorusGeometry(1.75, 0.024, 16, 84);
    const ringMat1 = new THREE.MeshStandardMaterial({
      color: 0x65b5ff,
      emissive: 0x2675e8,
      emissiveIntensity: 0.75,
      roughness: 0.25,
      metalness: 0.8,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI / 3;
    heroGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.04, 0.018, 16, 96);
    const ringMat2 = new THREE.MeshStandardMaterial({
      color: 0xdcebff,
      emissive: 0x2675e8,
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.85,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.y = Math.PI / 4;
    ring2.rotation.x = -Math.PI / 4;
    heroGroup.add(ring2);

    // 64 instanced micro-particles orbiting the lens core
    const particleCount = 64;
    const pGeo = new THREE.SphereGeometry(0.032, 8, 8);
    const pMat = new THREE.MeshBasicMaterial({
      color: 0x65b5ff,
      transparent: true,
      opacity: 0.8,
    });
    const particles = new THREE.InstancedMesh(pGeo, pMat, particleCount);
    heroGroup.add(particles);

    const particleSeeds = Array.from({ length: particleCount }, (_, i) => ({
      radius: 1.55 + (i % 7) * 0.22,
      speed: 0.25 + (i % 5) * 0.09,
      phase: (i / particleCount) * Math.PI * 2,
      tilt: ((i % 9) - 4) * 0.16,
    }));

    // 5 interactive orbiting format plaques (PDF, IMG, VID, DOC, URL)
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const plaqueGeo = new THREE.PlaneGeometry(0.95, 0.6);
    const plaqueEntries = ORBIT_NODES.map((meta) => {
      const tex = createPlaqueTexture(
        meta.label,
        meta.subtitle,
        meta.accent,
        meta.type === activeTypeRef.current,
        maxAnisotropy
      );
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(plaqueGeo, mat);
      mesh.userData = { nodeType: meta.type, nodeLabel: `${meta.label} · ${meta.subtitle}` };
      scene.add(mesh);
      return { meta, mesh, mat, tex };
    });

    refreshTexturesRef.current = () => {
      for (const entry of plaqueEntries) {
        const nextTex = createPlaqueTexture(
          entry.meta.label,
          entry.meta.subtitle,
          entry.meta.accent,
          entry.meta.type === activeTypeRef.current,
          maxAnisotropy
        );
        entry.tex.dispose();
        entry.tex = nextTex;
        entry.mat.map = nextTex;
        entry.mat.needsUpdate = true;
      }
    };

    // Pointer raycasting for clickable orbiting format plaques
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const hitMeshes = plaqueEntries.map((e) => e.mesh);
    let pointerDownPos = { x: 0, y: 0 };

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        renderer.domElement.style.cursor = 'pointer';
        setHoveredLabel(String(hits[0].object.userData.nodeLabel || ''));
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredLabel(null);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 8) return; // Ignore orbit drag releases
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const chosen = hits[0].object.userData.nodeType as ContentType;
        onSelectTypeRef.current(chosen);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const dummy = new THREE.Object3D();
    const glCtx = isSoftwareGl ? renderer.getContext() : null;
    const isWebGL2 =
      typeof WebGL2RenderingContext !== 'undefined' &&
      glCtx instanceof WebGL2RenderingContext;

    const afterDraw = (cb: () => void) => {
      if (!glCtx || !isWebGL2) {
        requestAnimationFrame(cb);
        return;
      }
      const sync = (glCtx as WebGL2RenderingContext).fenceSync(
        (glCtx as WebGL2RenderingContext).SYNC_GPU_COMMANDS_COMPLETE,
        0
      );
      if (!sync) {
        requestAnimationFrame(cb);
        return;
      }
      glCtx.flush();
      const started = performance.now();
      const poll = () => {
        const res = (glCtx as WebGL2RenderingContext).clientWaitSync(sync, 0, 0);
        if (
          res !== (glCtx as WebGL2RenderingContext).TIMEOUT_EXPIRED ||
          performance.now() - started > 80
        ) {
          (glCtx as WebGL2RenderingContext).deleteSync(sync);
          requestAnimationFrame(cb);
        } else {
          setTimeout(poll, 16);
        }
      };
      setTimeout(poll, 0);
    };

    let rafId = 0;
    let disposed = false;
    let elapsed = 0;
    let lastTime = performance.now();

    const tick = (now = performance.now()) => {
      if (disposed) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!reducedMotion) {
        elapsed += dt;
      }

      crystalMesh.rotation.y = elapsed * 0.38;
      crystalMesh.rotation.x = Math.sin(elapsed * 0.45) * 0.22;
      wireMesh.rotation.y = -elapsed * 0.25;
      wireMesh.rotation.z = elapsed * 0.16;
      innerCore.rotation.y = -elapsed * 0.85;
      ring1.rotation.z = elapsed * 0.55;
      ring2.rotation.z = -elapsed * 0.42;

      // Update orbiting particles without allocations
      for (let i = 0; i < particleCount; i += 1) {
        const s = particleSeeds[i];
        const a = s.phase + elapsed * s.speed;
        dummy.position.set(
          Math.cos(a) * s.radius,
          Math.sin(a * 1.4) * s.tilt,
          Math.sin(a) * s.radius
        );
        dummy.updateMatrix();
        particles.setMatrixAt(i, dummy.matrix);
      }
      particles.instanceMatrix.needsUpdate = true;

      // Update orbiting clickable format plaques & keep facing camera
      for (const entry of plaqueEntries) {
        const { meta, mesh } = entry;
        const angle = meta.angleOffset + elapsed * 0.28;
        mesh.position.set(
          Math.cos(angle) * meta.radius,
          Math.sin(angle * 1.5) * meta.yAmp,
          Math.sin(angle) * meta.radius
        );
        mesh.quaternion.copy(camera.quaternion);
        const isCurrent = meta.type === activeTypeRef.current;
        const targetScale = isCurrent ? 1.18 : 0.96;
        mesh.scale.setScalar(targetScale);
      }

      controls.update();
      renderer.render(scene, camera);

      if (!reducedMotion) {
        if (isSoftwareGl) {
          afterDraw(() => tick(performance.now()));
        } else {
          rafId = requestAnimationFrame(tick);
        }
      }
    };

    tick(performance.now());

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      controls.dispose();

      crystalGeo.dispose();
      crystalMat.dispose();
      innerCoreGeo.dispose();
      innerCoreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      pGeo.dispose();
      pMat.dispose();
      plaqueGeo.dispose();
      for (const entry of plaqueEntries) {
        entry.tex.dispose();
        entry.mat.dispose();
      }
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return (
    <div className="relative w-full h-[360px] sm:h-[410px] rounded-2xl border border-white/15 bg-[#071124]/90 overflow-hidden">
      <div
        ref={mountRef}
        className="w-full h-full"
        aria-label="Interactive 3D GroupLens optical crystal and orbiting shared format plaques"
      />
      {/* Non-blurred HUD instructions for Three.js scene */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between gap-2 text-[11px] font-semibold">
        <span className="rounded-lg bg-[#050A15]/90 border border-white/15 px-2.5 py-1 text-[#94B3DB]">
          Drag 3D Lens · Click orbiting format node
        </span>
        {hoveredLabel && (
          <span className="rounded-lg bg-[#2675E8] px-2.5 py-1 text-white">
            Focus {hoveredLabel}
          </span>
        )}
      </div>
    </div>
  );
};
