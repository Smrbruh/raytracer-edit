import { SceneState } from '../types/scene';
import { hexToRgb } from './color';

export function buildUniforms(state: SceneState) {
  const MAX_SPHERES = 64;
  const MAX_BOXES = 32;
  const MAX_LIGHTS = 16;

  // Build sphere data: 3 vec4s per sphere
  const sphereData = new Float32Array(MAX_SPHERES * 3 * 4);
  state.spheres.forEach((sphere, i) => {
    if (i >= MAX_SPHERES) return;
    const offset = i * 12;
    // vec4 0: center + radius
    sphereData[offset + 0] = sphere.center[0];
    sphereData[offset + 1] = sphere.center[1];
    sphereData[offset + 2] = sphere.center[2];
    sphereData[offset + 3] = sphere.radius;
    // vec4 1: color + roughness
    sphereData[offset + 4] = sphere.color[0];
    sphereData[offset + 5] = sphere.color[1];
    sphereData[offset + 6] = sphere.color[2];
    sphereData[offset + 7] = sphere.roughness;
    // vec4 2: metalness + emission
    sphereData[offset + 8] = sphere.metalness;
    sphereData[offset + 9] = sphere.emission[0];
    sphereData[offset + 10] = sphere.emission[1];
    sphereData[offset + 11] = sphere.emission[2];
  });

  // Build box data: 4 vec4s per box
  const boxData = new Float32Array(MAX_BOXES * 4 * 4);
  state.boxes.forEach((box, i) => {
    if (i >= MAX_BOXES) return;
    const offset = i * 16;
    // vec4 0: minCorner
    boxData[offset + 0] = box.minCorner[0];
    boxData[offset + 1] = box.minCorner[1];
    boxData[offset + 2] = box.minCorner[2];
    boxData[offset + 3] = 0; // padding
    // vec4 1: maxCorner
    boxData[offset + 4] = box.maxCorner[0];
    boxData[offset + 5] = box.maxCorner[1];
    boxData[offset + 6] = box.maxCorner[2];
    boxData[offset + 7] = 0; // padding
    // vec4 2: color + roughness
    boxData[offset + 8] = box.color[0];
    boxData[offset + 9] = box.color[1];
    boxData[offset + 10] = box.color[2];
    boxData[offset + 11] = box.roughness;
    // vec4 3: metalness + emission
    boxData[offset + 12] = box.metalness;
    boxData[offset + 13] = box.emission[0];
    boxData[offset + 14] = box.emission[1];
    boxData[offset + 15] = box.emission[2];
  });

  // Build light data: 2 vec4s per light
  const lightData = new Float32Array(MAX_LIGHTS * 2 * 4);
  state.lights.forEach((light, i) => {
    if (i >= MAX_LIGHTS) return;
    const offset = i * 8;
    // vec4 0: position
    lightData[offset + 0] = light.position[0];
    lightData[offset + 1] = light.position[1];
    lightData[offset + 2] = light.position[2];
    lightData[offset + 3] = 0; // padding
    // vec4 1: color + intensity
    lightData[offset + 4] = light.color[0];
    lightData[offset + 5] = light.color[1];
    lightData[offset + 6] = light.color[2];
    lightData[offset + 7] = light.intensity;
  });

  // Calculate camera vectors
  const forward: [number, number, number] = [
    state.camera.target[0] - state.camera.position[0],
    state.camera.target[1] - state.camera.position[1],
    state.camera.target[2] - state.camera.position[2]
  ];
  const forwardLen = Math.sqrt(forward[0] ** 2 + forward[1] ** 2 + forward[2] ** 2);
  const cameraDir: [number, number, number] = [
    forward[0] / forwardLen,
    forward[1] / forwardLen,
    forward[2] / forwardLen
  ];

  const worldUp: [number, number, number] = [0, 1, 0];
  const cameraRight: [number, number, number] = [
    cameraDir[1] * worldUp[2] - cameraDir[2] * worldUp[1],
    cameraDir[2] * worldUp[0] - cameraDir[0] * worldUp[2],
    cameraDir[0] * worldUp[1] - cameraDir[1] * worldUp[0]
  ];
  const rightLen = Math.sqrt(cameraRight[0] ** 2 + cameraRight[1] ** 2 + cameraRight[2] ** 2);
  const cameraRightNorm: [number, number, number] = [
    cameraRight[0] / rightLen,
    cameraRight[1] / rightLen,
    cameraRight[2] / rightLen
  ];

  const cameraUp: [number, number, number] = [
    cameraRightNorm[1] * cameraDir[2] - cameraRightNorm[2] * cameraDir[1],
    cameraRightNorm[2] * cameraDir[0] - cameraRightNorm[0] * cameraDir[2],
    cameraRightNorm[0] * cameraDir[1] - cameraRightNorm[1] * cameraDir[0]
  ];

  const skyRgb = hexToRgb(state.skyColor);
  const groundRgb = hexToRgb(state.groundColor);

  return {
    sphereData,
    boxData,
    lightData,
    sphereCount: state.spheres.length,
    boxCount: state.boxes.length,
    lightCount: state.lights.length,
    cameraPos: state.camera.position,
    cameraDir,
    cameraUp,
    cameraRight: cameraRightNorm,
    fov: state.camera.fov,
    maxBounces: state.maxBounces,
    skyColor: skyRgb,
    groundColor: groundRgb,
    mouseUV: state.mouseUV,
    hoveredObjectIndex: state.hoveredObject?.index ?? -1,
    hoveredObjectType: state.hoveredObject
      ? state.hoveredObject.type === 'sphere'
        ? 1
        : state.hoveredObject.type === 'box'
        ? 2
        : 3
      : 0
  };
}