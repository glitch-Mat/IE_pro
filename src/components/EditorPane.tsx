'use client';

import Editor from "@monaco-editor/react";

interface EditorPaneProps {
  code: string;
  setCode: (val: string) => void;
  activeLine: number | null;
}

export function EditorPane({ code, setCode, activeLine }: EditorPaneProps) {
  const handleEditorDidMount = (editor: any, monaco: any) => {
    // We can define custom themes or use native vs-dark
    monaco.editor.defineTheme('clay-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#1a1c23', // Match our clay surface
        'editor.lineHighlightBackground': '#252830',
        'editorLineNumber.foreground': '#64748b',
        'editorLineNumber.activeForeground': '#10b981',
      }
    });
    monaco.editor.setTheme('clay-dark');
  };

  return (
    <div className="w-full h-full relative rounded-2xl overflow-hidden" style={{ boxShadow: 'var(--shadow-clay-sm)' }}>
        <div className="bg-[#252830] text-gray-400 text-xs px-4 py-2 border-b border-gray-700 font-semibold uppercase tracking-wider flex items-center justify-between shadow-[var(--shadow-clay-sm)]">
           <span>Python Sandbox</span>
           {activeLine !== null && (
             <span className="text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded">Active Line: {activeLine}</span>
           )}
        </div>
        <Editor
          height="calc(100% - 33px)" // subtract header height
          language="python"
          value={code}
          theme="vs-dark" // will be overridden on mount
          onChange={(val) => setCode(val || '')}
          options={{
            minimap: { enabled: false },
            fontSize: 15,
            fontFamily: 'var(--font-mono)',
            padding: { top: 16 },
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            cursorBlinking: "smooth",
            cursorSmoothCaretAnimation: "on"
          }}
          onMount={handleEditorDidMount}
        />
        
        {/* Active Line Highlight Custom Overlay if needed, Monaco supports built in line decorations but an overlay is visually stronger if we just want a visual read. For this MVP, native monaco is okay. */}
    </div>
  );
}
