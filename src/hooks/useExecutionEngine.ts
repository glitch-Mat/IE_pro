import { useState, useEffect, useRef, useCallback } from 'react';

export type VariableSnapshot = Record<string, number | string | boolean | any[]>;

export interface ExecutionStep {
  line: number;
  variables: VariableSnapshot;
}

export interface ExecutionResult {
  error: string | null;
  history: ExecutionStep[];
}

export function useExecutionEngine() {
  const [isCompiling, setIsCompiling] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [history, setHistory] = useState<ExecutionStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    // Initialize Web Worker directly referencing the public path
    workerRef.current = new Worker('/pyodide.worker.js');
    setIsReady(true);
    
    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  const compileCode = useCallback((code: string) => {
    if (!workerRef.current) return;
    
    setIsCompiling(true);
    setError(null);
    setCurrentStepIndex(0);
    setHistory([]);

    const id = Date.now().toString();

    const handleMessage = (e: MessageEvent) => {
      if (e.data.id === id) {
        if (e.data.type === 'success') {
          const result = e.data.result as ExecutionResult;
          if (result.error) {
            setError(result.error);
          }
          setHistory(result.history || []);
          setCurrentStepIndex(0);
        } else {
          setError(e.data.error || 'Unknown error occurred');
        }
        setIsCompiling(false);
        workerRef.current?.removeEventListener('message', handleMessage);
      }
    };

    workerRef.current.addEventListener('message', handleMessage);
    workerRef.current.postMessage({ id, code });
  }, []);

  const scrubToStep = useCallback((index: number) => {
    if (index >= 0 && index < history.length) {
      setCurrentStepIndex(index);
    }
  }, [history]);

  return {
    isReady,
    isCompiling,
    compileCode,
    history,
    currentStepIndex,
    scrubToStep,
    error,
    currentStep: history[currentStepIndex] || null,
  };
}
