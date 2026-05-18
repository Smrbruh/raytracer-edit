import React from 'react';
import { useSceneStore } from '../store/sceneStore';
import { rgbToHex, hexToRgb } from '../utils/color';

const InspectorPanel: React.FC = () => {
  const store = useSceneStore();
  const selectedObject = store.selectedObject;
  
  if (!selectedObject) {
    return (
      <div className="w-[300px] bg-[#141419] border-l border-[#1e1e2e] p-4">
        <div className="text-center text-gray-500 mt-20">
          <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
          </svg>
          <p className="text-lg font-medium">No Selection</p>
          <p className="text-sm mt-2">Select an object to edit its properties</p>
        </div>
      </div>
    );
  }
  
  const renderSphereInspector = (index: number) => {
    const sphere = store.spheres[index];
    if (!sphere) return null;
    
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-sm text-gray-400 mb-2">Name</label>
          <input
            type="text"
            value={sphere.name}
            onChange={(e) => store.updateSphere(index, { name: e.target.value })}
            className="w-full bg-[#0a0a0f] border border-[#1e1e2e] rounded px-3 py-1.5 text-white text-sm"
          />
        </div>
        
        <div>
          <label className="block text-sm text-gray-400 mb-2">Position</label>
          <div className="grid grid-cols-3 gap-2">
            {['X', 'Y', 'Z'].map((axis, i) => (
              <div key={axis}>
                <label className="block text-xs text-gray-500 mb-1">{axis}</label>
                <input
                  type="number"
                  value={sphere.center[i]}
                  onChange={(e) => {
                    const newCenter = [...sphere.center] as [number, number, number];
                    newCenter[i] = parseFloat(e.target.value) || 0;
                    store.updateSphere(index, { center: newCenter });
                  }}
                  step={0.1}
                  className="w-full bg-[#0a0a0f] border border-[#1e1e2e] rounded px-2 py-1 text-white text-sm"
                />
              </div>
            ))}
          </div>
        </div>
        
        <div>
          <label className="block text-sm text-gray-400 mb-2">
            Radius: <span className="text-white">{sphere.radius.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min={0.1}
            max={10}
            step={0.1}
            value={sphere.radius}
            onChange={(e) => store.updateSphere(index, { radius: parseFloat(e.target.value) })}
            className="w-full accent-indigo-500"
          />
        </div>
        
        <div>
          <label className="block text-sm text-gray-400 mb-2">Color</label>
          <div className="flex items-center space-x-3">
            <input
              type="color"
              value={rgbToHex(sphere.color[0], sphere.color[1], sphere.color[2])}
              onChange={(e) => {
                const rgb = hexToRgb(e.target.value);
                store.updateSphere(index, { color: rgb });
              }}
              className="w-8 h-8 rounded cursor-pointer border border-[#1e1e2e]"
            />
            <div className="flex-1 grid grid-cols-3 gap-2">
              {['R', 'G', 'B'].map((channel, i) => (
                <div key={channel}>
                  <label className="block text-xs text-gray-500 mb-1">{channel}</label>
                  <input
                    type="number"
                    value={Math.round(sphere.color[i] * 255)}
                    onChange={(e) => {
                      const newColor = [...sphere.color] as [number, number, number];
                      newColor[i] = Math.max(0, Math.min(255, parseInt(e.target.value) || 0)) / 255;
                      store.updateSphere(index, { color: newColor });
                    }}
                    min={0}
                    max={255}
                    className="w-full bg-[#0a0a0f] border border-[#1e1e2e] rounded px-2 py-1 text-white text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div>
          <label className="block text-sm text-gray-400 mb-2">
            Roughness: <span className="text-white">{sphere.roughness.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={sphere.roughness}
            onChange={(e) => store.updateSphere(index, { roughness: parseFloat(e.target.value) })}
            className="w-full accent-indigo-500"
          />
        </div>
        
        <div>
          <label className="block text-sm text-gray-400 mb-2">
            Metalness: <span className="text-white">{sphere.metalness.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={sphere.metalness}
            onChange={(e) => store.updateSphere(index, { metalness: parseFloat(e.target.value) })}
            className="w-full accent-indigo-500"
          />
        </div>
        
        <div>
          <label className="block text-sm text-gray-400 mb-2">Emission</label>
          <div className="flex items-center space-x-3 mb-2">
            <input
              type="color"
              value={rgbToHex(sphere.emission[0] > 0 ? sphere.emission[0] * 0.1 : 0, sphere.emission[1] > 0 ? sphere.emission[1] * 0.1 : 0, sphere.emission[2] > 0 ? sphere.emission[2] * 0.1 : 0)}
              onChange={(e) => {
                const rgb = hexToRgb(e.target.value);
                const intensity = Math.max(sphere.emission[0], sphere.emission[1], sphere.emission[2]) || 1;
                store.updateSphere(index, { emission: [rgb[0] * intensity * 10, rgb[1] * intensity * 10, rgb[2] * intensity * 10] as [number, number, number] });
              }}
              className="w-8 h-8 rounded cursor-pointer border border-[#1e1e2e]"
            />
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">
                Intensity: <span className="text-white">{Math.max(sphere.emission[0], sphere.emission[1], sphere.emission[2]).toFixed(1)}</span>
              </label>
              <input
                type="range"
                min={0}
                max={20}
                step={0.1}
                value={Math.max(sphere.emission[0], sphere.emission[1], sphere.emission[2])}
                onChange={(e) => {
                  const intensity = parseFloat(e.target.value);
                  const color = sphere.color;
                  store.updateSphere(index, { emission: [color[0] * intensity, color[1] * intensity, color[2] * intensity] as [number, number, number] });
                }}
                className="w-full accent-indigo-500"
              />
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  const renderBoxInspector = (index: number) => {
    const box = store.boxes[index];
    if (!box) return null;
    
    const size: [number, number, number] = [
      box.maxCorner[0] - box.minCorner[0],
      box.maxCorner[1] - box.minCorner[1],
      box.maxCorner[2] - box.minCorner[2]
    ];
    
    const center: [number, number, number] = [
      (box.minCorner[0] + box.maxCorner[0]) / 2,
      (box.minCorner[1] + box.maxCorner[1]) / 2,
      (box.minCorner[2] + box.maxCorner[2]) / 2
    ];
    
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-sm text-gray-400 mb-2">Name</label>
          <input
            type="text"
            value={box.name}
            onChange={(e) => store.updateBox(index, { name: e.target.value })}
            className="w-full bg-[#0a0a0f] border border-[#1e1e2e] rounded px-3 py-1.5 text-white text-sm"
          />
        </div>
        
        <div>
          <label className="block text-sm text-gray-400 mb-2">Position</label>
          <div className="grid grid-cols-3 gap-2">
            {['X', 'Y', 'Z'].map((axis, i) => (
              <div key={axis}>
                <label className="block text-xs text-gray-500 mb-1">{axis}</label>
                <input
                  type="number"
                  value={center[i]}
                  onChange={(e) => {
                    const newCenter = [...center] as [number, number, number];
                    newCenter[i] = parseFloat(e.target.value) || 0;
                    store.updateBox(index, {
                      minCorner: [newCenter[0] - size[0] / 2, newCenter[1] - size[1] / 2, newCenter[2] - size[2] / 2] as [number, number, number],
                      maxCorner: [newCenter[0] + size[0] / 2, newCenter[1] + size[1] / 2, newCenter[2] + size[2] / 2] as [number, number, number]
                    });
                  }}
                  step={0.1}
                  className="w-full bg-[#0a0a0f] border border-[#1e1e2e] rounded px-2 py-1 text-white text-sm"
                />
              </div>
            ))}
          </div>
        </div>
        
        <div>
          <label className="block text-sm text-gray-400 mb-2">Size</label>
          <div className="grid grid-cols-3 gap-2">
            {['W', 'H', 'D'].map((dim, i) => (
              <div key={dim}>
                <label className="block text-xs text-gray-500 mb-1">{dim}</label>
                <input
                  type="number"
                  value={size[i]}
                  onChange={(e) => {
                    const newSize = [...size] as [number, number, number];
                    newSize[i] = Math.max(0.1, parseFloat(e.target.value) || 0);
                    store.updateBox(index, {
                      minCorner: [center[0] - newSize[0] / 2, center[1] - newSize[1] / 2, center[2] - newSize[2] / 2] as [number, number, number],
                      maxCorner: [center[0] + newSize[0] / 2, center[1] + newSize[1] / 2, center[2] + newSize[2] / 2] as [number, number, number]
                    });
                  }}
                  step={0.1}
                  min={0.1}
                  className="w-full bg-[#0a0a0f] border border-[#1e1e2e] rounded px-2 py-1 text-white text-sm"
                />
              </div>
            ))}
          </div>
        </div>
        
        <div>
          <label className="block text-sm text-gray-400 mb-2">Color</label>
          <div className="flex items-center space-x-3">
            <input
              type="color"
              value={rgbToHex(box.color[0], box.color[1], box.color[2])}
              onChange={(e) => {
                const rgb = hexToRgb(e.target.value);
                store.updateBox(index, { color: rgb });
              }}
              className="w-8 h-8 rounded cursor-pointer border border-[#1e1e2e]"
            />
            <div className="flex-1 grid grid-cols-3 gap-2">
              {['R', 'G', 'B'].map((channel, i) => (
                <div key={channel}>
                  <label className="block text-xs text-gray-500 mb-1">{channel}</label>
                  <input
                    type="number"
                    value={Math.round(box.color[i] * 255)}
                    onChange={(e) => {
                      const newColor = [...box.color] as [number, number, number];
                      newColor[i] = Math.max(0, Math.min(255, parseInt(e.target.value) || 0)) / 255;
                      store.updateBox(index, { color: newColor });
                    }}
                    min={0}
                    max={255}
                    className="w-full bg-[#0a0a0f] border border-[#1e1e2e] rounded px-2 py-1 text-white text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div>
          <label className="block text-sm text-gray-400 mb-2">
            Roughness: <span className="text-white">{box.roughness.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={box.roughness}
            onChange={(e) => store.updateBox(index, { roughness: parseFloat(e.target.value) })}
            className="w-full accent-indigo-500"
          />
        </div>
        
        <div>
          <label className="block text-sm text-gray-400 mb-2">
            Metalness: <span className="text-white">{box.metalness.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={box.metalness}
            onChange={(e) => store.updateBox(index, { metalness: parseFloat(e.target.value) })}
            className="w-full accent-indigo-500"
          />
        </div>
        
        <div>
          <label className="block text-sm text-gray-400 mb-2">Emission</label>
          <div className="flex items-center space-x-3">
            <input
              type="color"
              value={rgbToHex(box.emission[0] > 0 ? box.emission[0] * 0.1 : 0, box.emission[1] > 0 ? box.emission[1] * 0.1 : 0, box.emission[2] > 0 ? box.emission[2] * 0.1 : 0)}
              onChange={(e) => {
                const rgb = hexToRgb(e.target.value);
                const intensity = Math.max(box.emission[0], box.emission[1], box.emission[2]) || 1;
                store.updateBox(index, { emission: [rgb[0] * intensity * 10, rgb[1] * intensity * 10, rgb[2] * intensity * 10] as [number, number, number] });
              }}
              className="w-8 h-8 rounded cursor-pointer border border-[#1e1e2e]"
            />
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">
                Intensity: <span className="text-white">{Math.max(box.emission[0], box.emission[1], box.emission[2]).toFixed(1)}</span>
              </label>
              <input
                type="range"
                min={0}
                max={20}
                step={0.1}
                value={Math.max(box.emission[0], box.emission[1], box.emission[2])}
                onChange={(e) => {
                  const intensity = parseFloat(e.target.value);
                  const color = box.color;
                  store.updateBox(index, { emission: [color[0] * intensity, color[1] * intensity, color[2] * intensity] as [number, number, number] });
                }}
                className="w-full accent-indigo-500"
              />
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  const renderLightInspector = (index: number) => {
    const light = store.lights[index];
    if (!light) return null;
    
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-sm text-gray-400 mb-2">Name</label>
          <input
            type="text"
            value={light.name}
            onChange={(e) => store.updateLight(index, { name: e.target.value })}
            className="w-full bg-[#0a0a0f] border border-[#1e1e2e] rounded px-3 py-1.5 text-white text-sm"
          />
        </div>
        
        <div>
          <label className="block text-sm text-gray-400 mb-2">Position</label>
          <div className="grid grid-cols-3 gap-2">
            {['X', 'Y', 'Z'].map((axis, i) => (
              <div key={axis}>
                <label className="block text-xs text-gray-500 mb-1">{axis}</label>
                <input
                  type="number"
                  value={light.position[i]}
                  onChange={(e) => {
                    const newPos = [...light.position] as [number, number, number];
                    newPos[i] = parseFloat(e.target.value) || 0;
                    store.updateLight(index, { position: newPos });
                  }}
                  step={0.1}
                  className="w-full bg-[#0a0a0f] border border-[#1e1e2e] rounded px-2 py-1 text-white text-sm"
                />
              </div>
            ))}
          </div>
        </div>
        
        <div>
          <label className="block text-sm text-gray-400 mb-2">Color</label>
          <div className="flex items-center space-x-3">
            <input
              type="color"
              value={rgbToHex(light.color[0], light.color[1], light.color[2])}
              onChange={(e) => {
                const rgb = hexToRgb(e.target.value);
                store.updateLight(index, { color: rgb });
              }}
              className="w-8 h-8 rounded cursor-pointer border border-[#1e1e2e]"
            />
            <div className="flex-1 grid grid-cols-3 gap-2">
              {['R', 'G', 'B'].map((channel, i) => (
                <div key={channel}>
                  <label className="block text-xs text-gray-500 mb-1">{channel}</label>
                  <input
                    type="number"
                    value={Math.round(light.color[i] * 255)}
                    onChange={(e) => {
                      const newColor = [...light.color] as [number, number, number];
                      newColor[i] = Math.max(0, Math.min(255, parseInt(e.target.value) || 0)) / 255;
                      store.updateLight(index, { color: newColor });
                    }}
                    min={0}
                    max={255}
                    className="w-full bg-[#0a0a0f] border border-[#1e1e2e] rounded px-2 py-1 text-white text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div>
          <label className="block text-sm text-gray-400 mb-2">
            Intensity: <span className="text-white">{light.intensity.toFixed(1)}</span>
          </label>
          <input
            type="range"
            min={0}
            max={200}
            step={1}
            value={light.intensity}
            onChange={(e) => store.updateLight(index, { intensity: parseFloat(e.target.value) })}
            className="w-full accent-indigo-500"
          />
        </div>
      </div>
    );
  };
  
  return (
    <div className="w-[300px] bg-[#141419] border-l border-[#1e1e2e] p-4 overflow-y-auto">
      <h2 className="text-lg font-semibold text-white mb-4">Inspector</h2>
      
      {selectedObject.type === 'sphere' && renderSphereInspector(selectedObject.index)}
      {selectedObject.type === 'box' && renderBoxInspector(selectedObject.index)}
      {selectedObject.type === 'light' && renderLightInspector(selectedObject.index)}
    </div>
  );
};

export default InspectorPanel;