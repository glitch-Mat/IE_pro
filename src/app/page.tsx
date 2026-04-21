'use client';

import { useState } from 'react';
import { EditorPane } from '@/components/EditorPane';
import { VisualizerPane } from '@/components/VisualizerPane';
import { PlaybackControls } from '@/components/PlaybackControls';
import { useExecutionEngine } from '@/hooks/useExecutionEngine';
import { Code, Play, RefreshCw, Cpu, Workflow } from 'lucide-react';

const DEFAULT_CODE = `arr = [5, 2, 9, 1, 5, 6]

# Bubble Sort Example
n = len(arr)
for i in range(n):
    for j in range(0, n-i-1):
        if arr[j] > arr[j+1]:
            # swap
            arr[j], arr[j+1] = arr[j+1], arr[j]
`;

export default function Home() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const { 
    isReady, 
    isCompiling, 
    compileCode, 
    history, 
    currentStepIndex, 
    scrubToStep, 
    error, 
    currentStep 
  } = useExecutionEngine();

  const handleCompile = () => {
    compileCode(code);
  };

  return (
    <main className="h-screen p-6 md:p-8 flex flex-col gap-6 overflow-hidden">
      
      {/* Header */}
      <header className="flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-indigo-500/20 text-indigo-400 rounded-xl" style={{ boxShadow: 'var(--shadow-clay-sm)' }}>
             <Workflow className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white">Bird's<span className="text-indigo-400"> Eye</span></h1>
            <p className="text-gray-400 text-sm font-medium">Dynamic AST Instrumentation Sandbox</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {!isReady && (
            <div className="flex items-center text-amber-500 font-mono text-sm">
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Defaulting Pyodide Runtime...
            </div>
          )}
          <button 
            onClick={handleCompile}
            disabled={!isReady || isCompiling}
            className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-500 text-white font-bold tracking-wide disabled:opacity-50 hover:from-indigo-500 hover:to-indigo-400 transition-all active:shadow-[var(--shadow-clay-pressed)]"
            style={{ boxShadow: 'var(--shadow-clay)' }}
          >
            {isCompiling ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <Play className="w-5 h-5 fill-current" />
            )}
            <span>{isCompiling ? 'Compiling...' : 'Run Pipeline'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Splite */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0">
        
        {/* Left Column: Editor */}
        <section className="flex flex-col h-full rounded-2xl p-2 bg-[var(--color-clay-bg)] min-h-0" style={{ boxShadow: 'var(--shadow-clay)' }}>
           <EditorPane 
             code={code} 
             setCode={setCode} 
             activeLine={currentStep?.line ?? null} 
           />
           {error && (
             <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 font-mono text-sm shrink-0 overflow-y-auto max-h-32">
               Error: {error}
             </div>
           )}
        </section>

        {/* Right Column: Visualizer & Controls */}
        <section className="flex flex-col gap-6 min-h-0">
          <div className="flex-1 rounded-2xl p-2 bg-[var(--color-clay-bg)] min-h-0" style={{ boxShadow: 'var(--shadow-clay)' }}>
             <VisualizerPane variables={currentStep?.variables ?? null} />
          </div>
          
          <div className="h-32 rounded-2xl p-2 bg-[var(--color-clay-bg)]" style={{ boxShadow: 'var(--shadow-clay)' }}>
            <PlaybackControls 
              totalSteps={history.length}
              currentStepIndex={currentStepIndex}
              onScrub={scrubToStep}
              disabled={history.length === 0}
            />
          </div>
        </section>
        
      </div>
    </main>
  );
}
