import React from 'react';
import { useSceneStore } from '../store/sceneStore';

const RenderSettings: React.FC = () => {
  const store = useSceneStore();
  
  return (
    <div className="mt-3 pt-3 border-t border-[#1e1e2e]">
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm text-gray-400 mb-2">
            Max Bounces: <span className="text-white">{store.maxBounces}</span>
          </label>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={store.maxBounces}
            onChange={(e) => store.setMaxBounces(parseInt(e.target.value))}
            className="w-full accent-indigo-500"
          />
        </div>
        
        <div>
          <label className="block text-sm text-gray-400 mb-2">
            FOV: <span className="text-white">{store.camera.fov}°</span>
          </label>
          <input
            type="range"
            min={30}
            max={120}
            step={1}
            value={store.camera.fov}
            onChange={(e) => store.setCamera({ fov: parseInt(e.target.value) })}
            className="w-full accent-indigo-500"
          />
        </div>
        
        <div className="flex items-end">
          <button
            onClick={() => store.setCamera({ position: [0, 5, 15], target: [0, 2, 0] })}
            className="px-3 py-1.5 bg-[#1e1e2e] hover:bg-[#2a2a3e] text-gray-300 text-sm rounded transition-colors"
          >
            Reset Camera
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4 mt-3">
        <div>
          <label className="block text-sm text-gray-400 mb-2">Sky Color</label>
          <div className="flex items-center space-x-2">
            <input
              type="color"
              value={store.skyColor}
              onChange={(e) => store.setSkyColor(e.target.value)}
              className="w-8 h-8 rounded cursor-pointer border border-[#1e1e2e]"
            />
            <input
              type="text"
              value={store.skyColor}
              onChange={(e) => store.setSkyColor(e.target.value)}
              className="flex-1 bg-[#0a0a0f] border border-[#1e1e2e] rounded px-2 py-1 text-white text-sm font-mono"
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm text-gray-400 mb-2">Ground Color</label>
          <div className="flex items-center space-x-2">
            <input
              type="color"
              value={store.groundColor}
              onChange={(e) => store.setGroundColor(e.target.value)}
              className="w-8 h-8 rounded cursor-pointer border border-[#1e1e2e]"
            />
            <input
              type="text"
              value={store.groundColor}
              onChange={(e) => store.setGroundColor(e.target.value)}
              className="flex-1 bg-[#0a0a0f] border border-[#1e1e2e] rounded px-2 py-1 text-white text-sm font-mono"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RenderSettings;