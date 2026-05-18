import React, { useState, useEffect } from 'react';
import Canvas from './components/Canvas';
import ScenePanel from './components/ScenePanel';
import InspectorPanel from './components/InspectorPanel';
import Toolbar from './components/Toolbar';
import RenderSettings from './components/RenderSettings';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0a0a0f]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h1 className="text-2xl font-semibold text-white font-inter">Compiling Shaders...</h1>
          <p className="text-gray-400 mt-2 font-inter">Preparing ray tracing engine</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0f] font-inter">
      <Toolbar />
      <div className="flex flex-1 overflow-hidden">
        <ScenePanel />
        <Canvas />
        <InspectorPanel />
      </div>
    </div>
  );
};

export default App;