import React from 'react';
import Editor from '@monaco-editor/react';

export default function CodeEditorPane({ code, language, onCodeChange, onLanguageChange, isReadOnly, onRunCode, executionOutput }) {
  return (
    <div className="flex flex-col h-full w-full bg-[#1e1e1e] overflow-hidden">
      {/* Header / Tools */}
      <div className="flex items-center justify-between px-5 py-3 bg-[#1e1e1e] border-b border-white/5 shadow-sm relative z-10">
        <select 
          className="bg-[#2d2d2d] text-gray-200 text-sm px-4 py-1.5 rounded-md outline-none border border-white/10 hover:border-white/20 focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all cursor-pointer shadow-sm"
          value={language}
          onChange={(e) => onLanguageChange(e.target.value)}
          disabled={isReadOnly}
        >
          <option value="javascript">JavaScript</option>
          <option value="typescript">TypeScript</option>
          <option value="python">Python</option>
          <option value="java">Java</option>
          <option value="cpp">C++</option>
          <option value="csharp">C#</option>
          <option value="go">Go</option>
          <option value="rust">Rust</option>
          <option value="ruby">Ruby</option>
          <option value="php">PHP</option>
          <option value="swift">Swift</option>
          <option value="sql">SQL</option>
        </select>
        
        <button 
          onClick={onRunCode}
          className="flex items-center space-x-2 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white px-5 py-1.5 rounded-md text-sm font-semibold transition-all shadow-lg shadow-emerald-900/20 disabled:opacity-50 disabled:grayscale"
          disabled={isReadOnly}
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
          <span>Run Code</span>
        </button>
      </div>

      {/* Editor */}
      <div className="flex-1 min-h-0 relative">
        <Editor
          height="100%"
          theme="vs-dark"
          language={language}
          value={code}
          onChange={(value) => onCodeChange(value)}
          options={{
            readOnly: isReadOnly,
            minimap: { enabled: false },
            fontSize: 14,
            wordWrap: 'on',
            scrollBeyondLastLine: false,
            padding: { top: 16 }
          }}
        />
      </div>

      {/* Execution Output */}
      {executionOutput !== undefined && (
        <div className="h-56 border-t border-white/10 bg-[#0d0d0d] flex flex-col shadow-inner">
          <div className="flex-none px-5 py-2 bg-black/40 border-b border-white/5 flex items-center justify-between">
            <h4 className="text-gray-400 text-[11px] uppercase tracking-wider font-bold flex items-center">
              <svg className="w-3.5 h-3.5 mr-1.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l3 3-3 3m5 0h3M4 17h16a2 2 0 002-2V9a2 2 0 00-2-2H4a2 2 0 00-2 2v6a2 2 0 002 2z"></path></svg>
              Terminal Output
            </h4>
          </div>
          <div className="flex-1 p-5 overflow-y-auto">
            <pre className="text-green-400 text-sm font-mono whitespace-pre-wrap leading-relaxed">
              {executionOutput || <span className="text-gray-600">Waiting for execution...</span>}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
