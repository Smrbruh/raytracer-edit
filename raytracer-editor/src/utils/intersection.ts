export function screenToWorldRay(
  mouseUV: [number, number],
  camera: { position: [number, number, number]; target: [number, number, number]; fov: number },
  resolution: [number, number]
) {
  const aspect = resolution[0] / resolution[1];
  const fovScale = Math.tan((camera.fov * 0.5 * Math.PI) / 180.0);
  
  const forward: [number, number, number] = [
    camera.target[0] - camera.position[0],
    camera.target[1] - camera.position[1],
    camera.target[2] - camera.position[2]
  ];
  const forwardLen = Math.sqrt(forward[0] ** 2 + forward[1] ** 2 + forward[2] ** 2);
  const dir: [number, number, number] = [
    forward[0] / forwardLen,
    forward[1] / forwardLen,
    forward[2] / forwardLen
  ];
  
  const worldUp: [number, number, number] = [0, 1, 0];
  const right: [number, number, number] = [
    dir[1] * worldUp[2] - dir[2] * worldUp[1],
    dir[2] * worldUp[0] - dir[0] * worldUp[2],
    dir[0] * worldUp[1] - dir[1] * worldUp[0]
  ];
  const rightLen = Math.sqrt(right[0] ** 2 + right[1] ** 2 + right[2] ** 2);
  const rightNorm: [number, number, number] = [
    right[0] / rightLen,
    right[1] / rightLen,
    right[2] / rightLen
  ];
  
  const up: [number, number, number] = [
    rightNorm[1] * dir[2] - rightNorm[2] * dir[1],
    rightNorm[2] * dir[0] - rightNorm[0] * dir[2],
    rightNorm[0] * dir[1] - rightNorm[1] * dir[0]
  ];
  
  const ndcX = (mouseUV[0] * 2 - 1) * aspect * fovScale;
  const ndcY = (mouseUV[1] * 2 - 1) * fovScale;
  
  return {
    origin: camera.position,
    direction: [
      dir[0] + ndcX * rightNorm[0] + ndcY * up[0],
      dir[1] + ndcX * rightNorm[1] + ndcY * up[1],
      dir[2] + ndcX * rightNorm[2] + ndcY * up[2]
    ] as [number, number, number]
  };
}

export function raySphereIntersect(
  rayOrigin: [number, number, number],
  rayDir: [number, number, number],
  sphereCenter: [number, number, number],
  sphereRadius: number
): number | null {
  const oc = [
    rayOrigin[0] - sphereCenter[0],
    rayOrigin[1] - sphereCenter[1],
    rayOrigin[2] - sphereCenter[2]
  ];
  
  const a = rayDir[0] ** 2 + rayDir[1] ** 2 + rayDir[2] ** 2;
  const b = 2 * (oc[0] * rayDir[0] + oc[1] * rayDir[1] + oc[2] * rayDir[2]);
  const c = oc[0] ** 2 + oc[1] ** 2 + oc[2] ** 2 - sphereRadius ** 2;
  
  const discriminant = b ** 2 - 4 * a * c;
  
  if (discriminant < 0) return null;
  
  const sqrtDisc = Math.sqrt(discriminant);
  const t1 = (-b - sqrtDisc) / (2 * a);
  const t2 = (-b + sqrtDisc) / (2 * a);
  
  if (t1 > 0.001) return t1;
  if (t2 > 0.001) return t2;
  
  return null;
}