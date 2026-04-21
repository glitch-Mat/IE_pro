'use client';

import { motion } from 'framer-motion';
import { VariableSnapshot } from '@/hooks/useExecutionEngine';

interface VisualizerPaneProps {
  variables: VariableSnapshot | null;
}

export function VisualizerPane({ variables }: VisualizerPaneProps) {
  if (!variables) {
    return (
      <div className="w-full h-full rounded-2xl flex items-center justify-center bg-[var(--color-clay-bg)] border border-gray-800" style={{ boxShadow: 'var(--shadow-clay-pressed)' }}>
        <p className="text-gray-500 italic">Compile code to see visualization...</p>
      </div>
    );
  }

  const keys = Object.keys(variables);

  return (
    <div className="w-full h-full rounded-2xl p-6 bg-[var(--color-clay-bg)] overflow-y-auto" style={{ boxShadow: 'var(--shadow-clay-pressed)' }}>
      <h2 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent mb-6">Live Memory State</h2>
      
      {keys.length === 0 ? (
        <p className="text-gray-500">No active local variables tracked.</p>
      ) : (
        <div className="flex flex-col gap-8">
          {keys.map((key) => {
            const val = variables[key];
            const isArray = Array.isArray(val);

            return (
              <div key={key} className="p-5 rounded-2xl bg-[var(--color-clay-surface)]" style={{ boxShadow: 'var(--shadow-clay-sm)' }}>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-emerald-400 font-semibold">{key}</span>
                  <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">{isArray ? 'list' : typeof val}</span>
                </div>
                
                {isArray ? (
                  <div className="flex flex-wrap gap-3">
                    {(() => {
                      const occurences = new Map<string, number>();
                      return (val as any[]).map((item, index) => {
                        const itemStr = String(item);
                        const count = occurences.get(itemStr) || 0;
                        occurences.set(itemStr, count + 1);
                        const animKey = `val-${itemStr}-${count}`;

                        return (
                          <motion.div
                            layout
                            key={animKey}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                            className="min-w-[3rem] h-[3rem] px-3 font-mono text-lg font-bold flex items-center justify-center rounded-xl bg-gradient-to-br from-[#3b82f6] to-[#6366f1] text-white"
                            style={{ boxShadow: 'var(--shadow-clay)' }}
                          >
                            {itemStr}
                          </motion.div>
                        );
                      });
                    })()}
                  </div>
                ) : (
                  <div className="text-xl font-mono text-gray-200">
                    {String(val)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
