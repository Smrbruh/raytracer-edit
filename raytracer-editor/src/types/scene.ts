export interface Sphere {
  id: string;
  center: [number, number, number];
  radius: number;
  color: [number, number, number];
  roughness: number;
  metalness: number;
  emission: [number, number, number];
  name: string;
}

export interface Box {
  id: string;
  minCorner: [number, number, number];
  maxCorner: [number, number, number];
  color: [number, number, number];
  roughness: number;
  metalness: number;
  emission: [number, number, number];
  name: string;
}

export interface Light {
  id: string;
  position: [number, number, number];
  color: [number, number, number];
  intensity: number;
  name: string;
}

export interface Camera {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export interface SceneState {
  spheres: Sphere[];
  boxes: Box[];
  lights: Light[];
  selectedObject: { type: 'sphere' | 'box' | 'light'; index: number } | null;
  camera: Camera;
  maxBounces: number;
  skyColor: string;
  groundColor: string;
  mouseUV: [number, number];
  hoveredObject: { type: 'sphere' | 'box' | 'light'; index: number } | null;
  counter: {
    spheres: number;
    boxes: number;
    lights: number;
  };

  addSphere: () => void;
  addBox: () => void;
  addLight: () => void;
  updateSphere: (index: number, props: Partial<Sphere>) => void;
  updateBox: (index: number, props: Partial<Box>) => void;
  updateLight: (index: number, props: Partial<Light>) => void;
  deleteObject: (type: string, index: number) => void;
  selectObject: (obj: { type: string; index: number } | null) => void;
  setCamera: (props: Partial<Camera>) => void;
  setMouseUV: (uv: [number, number]) => void;
  setHoveredObject: (obj: { type: string; index: number } | null) => void;
  setMaxBounces: (bounces: number) => void;
  setSkyColor: (color: string) => void;
  setGroundColor: (color: string) => void;
}