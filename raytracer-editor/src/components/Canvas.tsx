import React, { useRef, useEffect, useCallback } from 'react';
import { Canvas as ThreeCanvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../store/sceneStore';
import { buildUniforms } from '../utils/uniforms';
import { raySphereIntersect, screenToWorldRay } from '../utils/intersection';
import raytracerShader from '../shaders/raytracer.frag';

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const RayTracingPlane: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const mousePos = useRef<THREE.Vector2>(new THREE.Vector2());
  const isDragging = useRef(false);
  const lastMouse = useRef<THREE.Vector2>(new THREE.Vector2());
  const { size, camera: threeCamera } = useThree();
  
  const store = useSceneStore;
  
  useEffect(() => {
    if (!materialRef.current) return;
    
    const material = materialRef.current;
    material.uniforms = {
      u_sphereData: { value: new Float32Array(64 * 12) },
      u_boxData: { value: new Float32Array(32 * 16) },
      u_lightData: { value: new Float32Array(16 * 8) },
      u_sphereCount: { value: 0 },
      u_boxCount: { value: 0 },
      u_lightCount: { value: 0 },
      u_cameraPos: { value: new THREE.Vector3() },
      u_cameraDir: { value: new THREE.Vector3() },
      u_cameraUp: { value: new THREE.Vector3() },
      u_cameraRight: { value: new THREE.Vector3() },
      u_fov: { value: 60 },
      u_maxBounces: { value: 6 },
      u_skyColor: { value: new THREE.Vector3() },
      u_groundColor: { value: new THREE.Vector3() },
      u_resolution: { value: new THREE.Vector2() },
      u_time: { value: 0 },
      u_mouseUV: { value: new THREE.Vector2() },
      u_hoveredObjectIndex: { value: -1 },
      u_hoveredObjectType: { value: 0 }
    };
  }, []);
  
  useFrame((state) => {
    if (!materialRef.current) return;
    
    const sceneState = store.getState();
    const uniforms = buildUniforms(sceneState);
    
    const material = materialRef.current;
    material.uniforms.u_sphereData.value = uniforms.sphereData;
    material.uniforms.u_boxData.value = uniforms.boxData;
    material.uniforms.u_lightData.value = uniforms.lightData;
    material.uniforms.u_sphereCount.value = uniforms.sphereCount;
    material.uniforms.u_boxCount.value = uniforms.boxCount;
    material.uniforms.u_lightCount.value = uniforms.lightCount;
    material.uniforms.u_cameraPos.value.set(...uniforms.cameraPos);
    material.uniforms.u_cameraDir.value.set(...uniforms.cameraDir);
    material.uniforms.u_cameraUp.value.set(...uniforms.cameraUp);
    material.uniforms.u_cameraRight.value.set(...uniforms.cameraRight);
    material.uniforms.u_fov.value = uniforms.fov;
    material.uniforms.u_maxBounces.value = uniforms.maxBounces;
    material.uniforms.u_skyColor.value.set(...uniforms.skyColor);
    material.uniforms.u_groundColor.value.set(...uniforms.groundColor);
    material.uniforms.u_resolution.value.set(
      size.width * window.devicePixelRatio,
      size.height * window.devicePixelRatio
    );
    material.uniforms.u_time.value = state.clock.elapsedTime;
    material.uniforms.u_mouseUV.value.set(...uniforms.mouseUV);
    material.uniforms.u_hoveredObjectIndex.value = uniforms.hoveredObjectIndex;
    material.uniforms.u_hoveredObjectType.value = uniforms.hoveredObjectType;
  });
  
  const handlePointerMove = useCallback((e: THREE.Event) => {
    if (!meshRef.current) return;
    
    const uv = (e as any).uv;
    if (!uv) return;
    
    const mouseUV: [number, number] = [uv.x, uv.y];
    store.getState().setMouseUV(mouseUV);
    
    // CPU-side ray-sphere intersection for mouse picking
    const state = store.getState();
    const ray = screenToWorldRay(
      mouseUV,
      state.camera,
      [size.width, size.height]
    );
    
    let closestT = Infinity;
    let closestObj: { type: 'sphere' | 'box' | 'light'; index: number } | null = null;
    
    state.spheres.forEach((sphere, index) => {
      const t = raySphereIntersect(
        ray.origin,
        ray.direction,
        sphere.center,
        sphere.radius
      );
      if (t !== null && t < closestT) {
        closestT = t;
        closestObj = { type: 'sphere', index };
      }
    });
    
    store.getState().setHoveredObject(closestObj);
    
    // Orbit controls
    if (isDragging.current) {
      const deltaX = (uv.x - lastMouse.current.x) * 2;
      const deltaY = (uv.y - lastMouse.current.y) * 2;
      
      const camera = state.camera;
      const dir: [number, number, number] = [
        camera.target[0] - camera.position[0],
        camera.target[1] - camera.position[1],
        camera.target[2] - camera.position[2]
      ];
      
      // Rotate around target
      const angle = Math.atan2(dir[2], dir[0]) - deltaX;
      const dist = Math.sqrt(dir[0] ** 2 + dir[2] ** 2);
      
      const newX = camera.target[0] + Math.cos(angle) * dist;
      const newZ = camera.target[2] + Math.sin(angle) * dist;
      
      state.setCamera({
        position: [newX, camera.position[1] + deltaY, newZ]
      });
      
      lastMouse.current.set(uv.x, uv.y);
    }
  }, [size]);
  
  const handlePointerDown = useCallback((e: THREE.Event) => {
    const uv = (e as any).uv;
    if (uv) {
      isDragging.current = true;
      lastMouse.current.set(uv.x, uv.y);
    }
  }, []);
  
  const handlePointerUp = useCallback(() => {
    isDragging.current = false;
  }, []);
  
  const handleWheel = useCallback((e: THREE.Event) => {
    const wheelEvent = (e as any).nativeEvent as WheelEvent;
    const state = store.getState();
    const camera = state.camera;
    
    const dir: [number, number, number] = [
      camera.target[0] - camera.position[0],
      camera.target[1] - camera.position[1],
      camera.target[2] - camera.position[2]
    ];
    
    const dist = Math.sqrt(dir[0] ** 2 + dir[1] ** 2 + dir[2] ** 2);
    const norm: [number, number, number] = [
      dir[0] / dist,
      dir[1] / dist,
      dir[2] / dist
    ];
    
    const zoomSpeed = 0.1;
    const newDist = Math.max(1, dist - wheelEvent.deltaY * zoomSpeed);
    
    state.setCamera({
      position: [
        camera.target[0] - norm[0] * newDist,
        camera.target[1] - norm[1] * newDist,
        camera.target[2] - norm[2] * newDist
      ]
    });
  }, []);
  
  return (
    <mesh
      ref={meshRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onWheel={handleWheel}
    >
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={raytracerShader}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
};

const Canvas: React.FC = () => {
  return (
    <div className="flex-1 bg-[#0a0a0f]">
      <ThreeCanvas
        orthographic
        camera={{ zoom: 1, position: [0, 0, 1] }}
        gl={{ preserveDrawingBuffer: true }}
        style={{ width: '100%', height: '100%' }}
      >
        <RayTracingPlane />
      </ThreeCanvas>
    </div>
  );
};

export default Canvas;