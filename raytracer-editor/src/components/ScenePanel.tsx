import React, { useState } from 'react';
import { useSceneStore } from '../store/sceneStore';
import { rgbToHex } from '../utils/color';

const ScenePanel: React.FC = () => {
  const store = useSceneStore();
  const spheres = store.spheres;
  const boxes = store.boxes;
  const lights = store.lights;
  const selectedObject = store.selectedObject;
  const hoveredObject = store.hoveredObject;
  
  const [expandedSections, setExpandedSections] = useState({
    spheres: true,
    boxes: true,
    lights: true
  });
  
  const toggleSection = (section: 'spheres' | 'boxes' | 'lights') => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };
  
  return (
    <div className="w-[280px] bg-[#141419] border-r border-[#1e1e2e] overflow-y-auto">
      <div className="p-4">
        <h2 className="text-lg font-semibold text-white mb-4">Scene Objects</h2>
        
        {/* Spheres Section */}
        <div className="mb-4">
          <div
            className="flex items-center justify-between cursor-pointer hover:bg-[#1e1e2e] rounded p-2 transition-colors"
            onClick={() => toggleSection('spheres')}
          >
            <div className="flex items-center">
              <span className="text-gray-400 mr-2">{expandedSections.spheres ? '▼' : '▶'}</span>
              <span className="text-white font-medium">Spheres</span>
              <span className="ml-2 px-2 py-0.5 bg-[#1e1e2e] rounded text-xs text-gray-400">
                {spheres.length}
              </span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                store.addSphere();
              }}
              className="text-gray-400 hover:text-white transition-colors"
              title="Add Sphere"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="2" fill="none"/>
              </svg>
            </button>
          </div>
          
          {expandedSections.spheres && spheres.map((sphere, index) => (
            <div
              key={sphere.id}
              className={`flex items-center p-2 ml-4 rounded cursor-pointer transition-colors ${
                selectedObject?.type === 'sphere' && selectedObject.index === index
                  ? 'bg-indigo-500/20 border border-indigo-500/50'
                  : hoveredObject?.type === 'sphere' && hoveredObject.index === index
                  ? 'bg-[#1e1e2e] border border-gray-600'
                  : 'hover:bg-[#1e1e2e] border border-transparent'
              }`}
              onClick={() => store.selectObject({ type: 'sphere', index })}
            >
              <div
                className="w-4 h-4 rounded-full mr-3 flex-shrink-0"
                style={{ backgroundColor: rgbToHex(sphere.color[0], sphere.color[1], sphere.color[2]) }}
              />
              <span className="text-sm text-gray-300 flex-1 truncate">{sphere.name}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  store.deleteObject('sphere', index);
                }}
                className="text-gray-600 hover:text-red-400 transition-colors ml-2 opacity-0 group-hover:opacity-100"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                  <path d="M2 4h10M4 4V2h6v2M5 6v5M9 6v5" stroke="currentColor" strokeWidth="1" fill="none"/>
                </svg>
              </button>
            </div>
          ))}
        </div>
        
        {/* Boxes Section */}
        <div className="mb-4">
          <div
            className="flex items-center justify-between cursor-pointer hover:bg-[#1e1e2e] rounded p-2 transition-colors"
            onClick={() => toggleSection('boxes')}
          >
            <div className="flex items-center">
              <span className="text-gray-400 mr-2">{expandedSections.boxes ? '▼' : '▶'}</span>
              <span className="text-white font-medium">Boxes</span>
              <span className="ml-2 px-2 py-0.5 bg-[#1e1e2e] rounded text-xs text-gray-400">
                {boxes.length}
              </span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                store.addBox();
              }}
              className="text-gray-400 hover:text-white transition-colors"
              title="Add Box"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="2" fill="none"/>
              </svg>
            </button>
          </div>
          
          {expandedSections.boxes && boxes.map((box, index) => (
            <div
              key={box.id}
              className={`flex items-center p-2 ml-4 rounded cursor-pointer transition-colors ${
                selectedObject?.type === 'box' && selectedObject.index === index
                  ? 'bg-indigo-500/20 border border-indigo-500/50'
                  : hoveredObject?.type === 'box' && hoveredObject.index === index
                  ? 'bg-[#1e1e2e] border border-gray-600'
                  : 'hover:bg-[#1e1e2e] border border-transparent'
              }`}
              onClick={() => store.selectObject({ type: 'box', index })}
            >
              <div className="w-4 h-4 rounded mr-3 flex-shrink-0 bg-gray-600"
                style={{ backgroundColor: rgbToHex(box.color[0], box.color[1], box.color[2]) }}
              />
              <span className="text-sm text-gray-300 flex-1 truncate">{box.name}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  store.deleteObject('box', index);
                }}
                className="text-gray-600 hover:text-red-400 transition-colors ml-2"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                  <path d="M2 4h10M4 4V2h6v2M5 6v5M9 6v5" stroke="currentColor" strokeWidth="1" fill="none"/>
                </svg>
              </button>
            </div>
          ))}
        </div>
        
        {/* Lights Section */}
        <div className="mb-4">
          <div
            className="flex items-center justify-between cursor-pointer hover:bg-[#1e1e2e] rounded p-2 transition-colors"
            onClick={() => toggleSection('lights')}
          >
            <div className="flex items-center">
              <span className="text-gray-400 mr-2">{expandedSections.lights ? '▼' : '▶'}</span>
              <span className="text-white font-medium">Lights</span>
              <span className="ml-2 px-2 py-0.5 bg-[#1e1e2e] rounded text-xs text-gray-400">
                {lights.length}
              </span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                store.addLight();
              }}
              className="text-gray-400 hover:text-white transition-colors"
              title="Add Light"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="2" fill="none"/>
              </svg>
            </button>
          </div>
          
          {expandedSections.lights && lights.map((light, index) => (
            <div
              key={light.id}
              className={`flex items-center p-2 ml-4 rounded cursor-pointer transition-colors ${
                selectedObject?.type === 'light' && selectedObject.index === index
                  ? 'bg-indigo-500/20 border border-indigo-500/50'
                  : hoveredObject?.type === 'light' && hoveredObject.index === index
                  ? 'bg-[#1e1e2e] border border-gray-600'
                  : 'hover:bg-[#1e1e2e] border border-transparent'
              }`}
              onClick={() => store.selectObject({ type: 'light', index })}
            >
              <div className="w-4 h-4 rounded-full mr-3 flex-shrink-0"
                style={{ backgroundColor: 'yellow', boxShadow: '0 0 6px rgba(255,255,0,0.5)' }}
              />
              <span className="text-sm text-gray-300 flex-1 truncate">{light.name}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  store.deleteObject('light', index);
                }}
                className="text-gray-600 hover:text-red-400 transition-colors ml-2"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                  <path d="M2 4h10M4 4V2h6v2M5 6v5M9 6v5" stroke="currentColor" strokeWidth="1" fill="none"/>
                </svg>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ScenePanel;