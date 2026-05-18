import React, { useState, useRef } from 'react';
import { useSceneStore } from '../store/sceneStore';
import RenderSettings from './RenderSettings';

const Toolbar: React.FC = () => {
  const store = useSceneStore();
  const [showRenderSettings, setShowRenderSettings] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleExport = () => {
    const state = store;
    const sceneData = {
      spheres: state.spheres,
      boxes: state.boxes,
      lights: state.lights,
      camera: state.camera,
      maxBounces: state.maxBounces,
      skyColor: state.skyColor,
      groundColor: state.groundColor
    };
    
    const json = JSON.stringify(sceneData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'scene.json';
    a.click();
    
    URL.revokeObjectURL(url);
  };
  
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        
        if (data.spheres) data.spheres.forEach((s: any) => store.addSphere());
        if (data.boxes) data.boxes.forEach((b: any) => store.addBox());
        if (data.lights) data.lights.forEach((l: any) => store.addLight());
        
        if (data.camera) store.setCamera(data.camera);
        if (data.maxBounces) store.setMaxBounces(data.maxBounces);
        if (data.skyColor) store.setSkyColor(data.skyColor);
        if (data.groundColor) store.setGroundColor(data.groundColor);
      } catch (err) {
        console.error('Failed to parse scene file:', err);
      }
    };
    reader.readAsText(file);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  return (
    <div className="bg-[#141419] border-b border-[#1e1e2e] px-4 py-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => store.addSphere()}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm rounded transition-colors"
          >
            + Sphere
          </button>
          <button
            onClick={() => store.addBox()}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm rounded transition-colors"
          >
            + Box
          </button>
          <button
            onClick={() => store.addLight()}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm rounded transition-colors"
          >
            + Light
          </button>
          
          <div className="w-px h-6 bg-[#1e1e2e] mx-2"></div>
          
          <button
            onClick={() => setShowRenderSettings(!showRenderSettings)}
            className="px-3 py-1.5 bg-[#1e1e2e] hover:bg-[#2a2a3e] text-gray-300 text-sm rounded transition-colors"
          >
            Render Settings
          </button>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={handleExport}
            className="px-3 py-1.5 bg-[#1e1e2e] hover:bg-[#2a2a3e] text-gray-300 text-sm rounded transition-colors"
          >
            Export
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 bg-[#1e1e2e] hover:bg-[#2a2a3e] text-gray-300 text-sm rounded transition-colors"
          >
            Import
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
        </div>
      </div>
      
      {showRenderSettings && <RenderSettings />}
    </div>
  );
};

export default Toolbar;