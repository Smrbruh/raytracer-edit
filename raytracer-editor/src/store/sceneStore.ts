import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { SceneState, Sphere, Box, Light, Camera } from '../types/scene';

interface UndoState {
  past: SceneState[];
  future: SceneState[];
}

const defaultCamera: Camera = {
  position: [0, 5, 15],
  target: [0, 2, 0],
  fov: 60
};

const createDefaultScene = () => ({
  spheres: [
    {
      id: uuidv4(),
      center: [-3, 2, 0] as [number, number, number],
      radius: 1.5,
      color: [0.9, 0.9, 0.95] as [number, number, number],
      roughness: 0,
      metalness: 0,
      emission: [0, 0, 0] as [number, number, number],
      name: 'Mirror Sphere'
    },
    {
      id: uuidv4(),
      center: [0, 2, -1] as [number, number, number],
      radius: 1.3,
      color: [0.8, 0.55, 0.2] as [number, number, number],
      roughness: 0.1,
      metalness: 1,
      emission: [0, 0, 0] as [number, number, number],
      name: 'Gold Sphere'
    },
    {
      id: uuidv4(),
      center: [3, 1.8, 0.5] as [number, number, number],
      radius: 1.4,
      color: [0.8, 0.2, 0.1] as [number, number, number],
      roughness: 1,
      metalness: 0,
      emission: [0, 0, 0] as [number, number, number],
      name: 'Red Sphere'
    },
    {
      id: uuidv4(),
      center: [0, 6, 2] as [number, number, number],
      radius: 0.8,
      color: [1, 1, 1] as [number, number, number],
      roughness: 0.5,
      metalness: 0,
      emission: [8, 7, 5] as [number, number, number],
      name: 'Emissive Sphere'
    }
  ],
  boxes: [
    {
      id: uuidv4(),
      minCorner: [-8, -0.5, -5] as [number, number, number],
      maxCorner: [8, 0, 5] as [number, number, number],
      color: [0.4, 0.4, 0.45] as [number, number, number],
      roughness: 0.8,
      metalness: 0,
      emission: [0, 0, 0] as [number, number, number],
      name: 'Floor'
    }
  ],
  lights: [
    {
      id: uuidv4(),
      position: [8, 10, 3] as [number, number, number],
      color: [1, 0.95, 0.8] as [number, number, number],
      intensity: 150,
      name: 'Key Light'
    },
    {
      id: uuidv4(),
      position: [-7, 4, -3] as [number, number, number],
      color: [0.5, 0.6, 1] as [number, number, number],
      intensity: 80,
      name: 'Fill Light'
    }
  ],
  counter: {
    spheres: 4,
    boxes: 1,
    lights: 2
  }
});

export const useSceneStore = create<SceneState & UndoState>((set, get) => {
  const initialState = {
    ...createDefaultScene(),
    selectedObject: null as { type: 'sphere' | 'box' | 'light'; index: number } | null,
    camera: defaultCamera,
    maxBounces: 6,
    skyColor: '#87CEEB',
    groundColor: '#8B7355',
    mouseUV: [0, 0] as [number, number],
    hoveredObject: null as { type: 'sphere' | 'box' | 'light'; index: number } | null,
    past: [] as SceneState[],
    future: [] as SceneState[]
  };

  const saveState = (state: SceneState & UndoState) => ({
    spheres: [...state.spheres],
    boxes: [...state.boxes],
    lights: [...state.lights],
    selectedObject: state.selectedObject,
    camera: { ...state.camera },
    maxBounces: state.maxBounces,
    skyColor: state.skyColor,
    groundColor: state.groundColor,
    mouseUV: state.mouseUV,
    hoveredObject: state.hoveredObject,
    past: state.past,
    future: state.future,
    counter: { ...state.counter }
  });

  return {
    ...initialState,

    addSphere: () => {
      const state = get();
      const past = [...state.past, saveState(state)];
      const spheres = [...state.spheres];
      spheres.push({
        id: uuidv4(),
        center: [0, 2, 0],
        radius: 1,
        color: [1, 1, 1],
        roughness: 0.5,
        metalness: 0,
        emission: [0, 0, 0],
        name: `Sphere ${state.counter.spheres + 1}`
      });
      set({
        spheres,
        counter: { ...state.counter, spheres: state.counter.spheres + 1 },
        past,
        future: []
      });
    },

    addBox: () => {
      const state = get();
      const past = [...state.past, saveState(state)];
      const boxes = [...state.boxes];
      boxes.push({
        id: uuidv4(),
        minCorner: [-1, 0, -1],
        maxCorner: [1, 2, 1],
        color: [0.7, 0.7, 0.7],
        roughness: 0.5,
        metalness: 0,
        emission: [0, 0, 0],
        name: `Box ${state.counter.boxes + 1}`
      });
      set({
        boxes,
        counter: { ...state.counter, boxes: state.counter.boxes + 1 },
        past,
        future: []
      });
    },

    addLight: () => {
      const state = get();
      const past = [...state.past, saveState(state)];
      const lights = [...state.lights];
      lights.push({
        id: uuidv4(),
        position: [0, 5, 0],
        color: [1, 1, 1],
        intensity: 50,
        name: `Light ${state.counter.lights + 1}`
      });
      set({
        lights,
        counter: { ...state.counter, lights: state.counter.lights + 1 },
        past,
        future: []
      });
    },

    updateSphere: (index: number, props: Partial<Sphere>) => {
      const state = get();
      const past = [...state.past, saveState(state)];
      const spheres = [...state.spheres];
      spheres[index] = { ...spheres[index], ...props };
      set({ spheres, past, future: [] });
    },

    updateBox: (index: number, props: Partial<Box>) => {
      const state = get();
      const past = [...state.past, saveState(state)];
      const boxes = [...state.boxes];
      boxes[index] = { ...boxes[index], ...props };
      set({ boxes, past, future: [] });
    },

    updateLight: (index: number, props: Partial<Light>) => {
      const state = get();
      const past = [...state.past, saveState(state)];
      const lights = [...state.lights];
      lights[index] = { ...lights[index], ...props };
      set({ lights, past, future: [] });
    },

    deleteObject: (type: string, index: number) => {
      const state = get();
      const past = [...state.past, saveState(state)];
      if (type === 'sphere') {
        const spheres = state.spheres.filter((_, i) => i !== index);
        set({ spheres, selectedObject: null, past, future: [] });
      } else if (type === 'box') {
        const boxes = state.boxes.filter((_, i) => i !== index);
        set({ boxes, selectedObject: null, past, future: [] });
      } else if (type === 'light') {
        const lights = state.lights.filter((_, i) => i !== index);
        set({ lights, selectedObject: null, past, future: [] });
      }
    },

    selectObject: (obj: { type: string; index: number } | null) => {
      if (!obj) {
        set({ selectedObject: null });
      } else {
        set({
          selectedObject: obj as { type: 'sphere' | 'box' | 'light'; index: number }
        });
      }
    },

    setCamera: (props: Partial<Camera>) => {
      const state = get();
      set({ camera: { ...state.camera, ...props } });
    },

    setMouseUV: (uv: [number, number]) => {
      set({ mouseUV: uv });
    },

    setHoveredObject: (obj: { type: string; index: number } | null) => {
      if (!obj) {
        set({ hoveredObject: null });
      } else {
        set({
          hoveredObject: obj as { type: 'sphere' | 'box' | 'light'; index: number }
        });
      }
    },

    setMaxBounces: (bounces: number) => {
      set({ maxBounces: bounces });
    },

    setSkyColor: (color: string) => {
      set({ skyColor: color });
    },

    setGroundColor: (color: string) => {
      set({ groundColor: color });
    }
  };
});

// Keyboard event listener
if (typeof window !== 'undefined') {
  window.addEventListener('keydown', (e) => {
    const state = useSceneStore.getState();
    
    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (state.selectedObject) {
        state.deleteObject(state.selectedObject.type, state.selectedObject.index);
      }
    }
    
    if (e.key === 'Escape') {
      state.selectObject(null);
    }
    
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
      e.preventDefault();
      if (e.shiftKey) {
        // Redo
        if (state.future.length > 0) {
          const future = [...state.future];
          const next = future.pop()!;
          const past = [...state.past, { ...state }];
          useSceneStore.setState({ ...next, past, future });
        }
      } else {
        // Undo
        if (state.past.length > 0) {
          const past = [...state.past];
          const previous = past.pop()!;
          const future = [...state.future, { ...state }];
          useSceneStore.setState({ ...previous, past, future });
        }
      }
    }
  });
}