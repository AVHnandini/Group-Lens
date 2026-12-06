import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useAppHooks';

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

export const ThreeHeroField: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareRenderer();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 680;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050a15, 0.032);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
    camera.position.set(0, 6.2, 17.5);
    camera.lookAt(0, -0.4, 0);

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
    renderer.toneMappingExposure = 1.1;

    container.appendChild(renderer.domElement);

    // Architectural studio lighting
    const ambient = new THREE.AmbientLight(0x65b5ff, 0.55);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(6, 12, 8);
    scene.add(keyLight);

    const royalLight = new THREE.PointLight(0x2675e8, 3.2, 30);
    royalLight.position.set(-5, 3, 4);
    scene.add(royalLight);

    // Wireframe architectural terrain mesh
    const cols = 28;
    const rows = 18;
    const planeGeo = new THREE.PlaneGeometry(34, 22, cols, rows);
    planeGeo.rotateX(-Math.PI / 2.35);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x2675e8,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const wireMesh = new THREE.Mesh(planeGeo, wireMat);
    wireMesh.position.set(0, -2.5, -2);
    scene.add(wireMesh);

    // Instanced floating sky-blue nodes along the lattice
    const nodeCols = 22;
    const nodeRows = 14;
    const totalNodes = nodeCols * nodeRows;
    const nodeGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0x65b5ff,
      emissive: 0x2675e8,
      emissiveIntensity: 0.7,
      roughness: 0.25,
      metalness: 0.65,
    });
    const instancedNodes = new THREE.InstancedMesh(nodeGeo, nodeMat, totalNodes);
    instancedNodes.position.set(0, -2.4, -2);
    scene.add(instancedNodes);

    // Pre-allocated math helpers for zero-allocation render loop
    const dummy = new THREE.Object3D();
    const posAttr = planeGeo.attributes.position;
    const baseY = new Float32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i += 1) {
      baseY[i] = posAttr.getY(i);
    }

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 680;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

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

      // Gently deform lattice plane
      for (let i = 0; i < posAttr.count; i += 1) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        const wave =
          Math.sin(x * 0.35 + elapsed * 1.15) * 0.42 +
          Math.cos(z * 0.42 + elapsed * 0.85) * 0.32;
        posAttr.setY(i, baseY[i] + wave);
      }
      posAttr.needsUpdate = true;

      // Update instanced nodes with zero per-frame allocations
      let idx = 0;
      for (let r = 0; r < nodeRows; r += 1) {
        for (let c = 0; c < nodeCols; c += 1) {
          const x = (c - (nodeCols - 1) / 2) * 1.45;
          const z = (r - (nodeRows - 1) / 2) * 1.25;
          const y =
            Math.sin(x * 0.35 + elapsed * 1.15) * 0.45 +
            Math.cos(z * 0.42 + elapsed * 0.85) * 0.35;
          dummy.position.set(x, y, z * 0.85);
          const s = 0.85 + Math.sin(elapsed * 1.6 + idx * 0.25) * 0.32;
          dummy.scale.setScalar(s);
          dummy.updateMatrix();
          instancedNodes.setMatrixAt(idx, dummy.matrix);
          idx += 1;
        }
      }
      instancedNodes.instanceMatrix.needsUpdate = true;

      // Smooth camera parallax
      camera.position.x += (pointerX * 1.15 - camera.position.x) * 0.04;
      camera.position.y += (6.2 - pointerY * 0.65 - camera.position.y) * 0.04;
      camera.lookAt(0, -0.4, 0);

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
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      planeGeo.dispose();
      wireMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  );
};
