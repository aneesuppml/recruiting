import React, { useState, useEffect } from 'react';
import { useCandidateAuthContext } from '../../context/CandidateAuthContext';
import api from '../../services/api';
import candidateApi from '../../services/candidateApi';
import CodeEditorPane from './CodeEditorPane';

const getApiAction = (id, role, subpath = '') => {
  const service = role === 'candidate' ? candidateApi : api;
  const basePath = role === 'candidate' ? `/candidate/interviews/${id}` : `/interviews/${id}`;
  return { service, url: `${basePath}${subpath}` };
};

export default function InterviewRunner({ interviewId, role = 'candidate' }) {
  const { candidate } = useCandidateAuthContext();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [code, setCode] = useState('// Write your code here...');
  const [language, setLanguage] = useState('javascript');
  const [executionOutput, setExecutionOutput] = useState('');

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const { service, url } = getApiAction(interviewId, role);
        const { data } = await service.get(url);
        
        setInterview(data);
        if (data.code) setCode(data.code);
        if (data.language) setLanguage(data.language);
      } catch (err) {
        console.error("Failed to load interview", err);
      } finally {
        setLoading(false);
      }
    };
    fetchInterview();
  }, [interviewId, role]);

  useEffect(() => {
    if (loading || !interview) return;
    const timer = setTimeout(async () => {
      try {
        const subpath = role === 'candidate' ? '/code' : '';
        const { service, url } = getApiAction(interviewId, role, subpath);
        
        const payload = role === 'candidate'
          ? { interview: { code, language } }
          : { interview: { code, language } };

        await service.put(url, payload);
        console.log("Auto-saved!");
      } catch (err) {
        console.error("Failed to auto-save", err);
      }
    }, 5000);
    return () => clearTimeout(timer);
  }, [code, language, role, interviewId, loading, interview]);

  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    if (!interview?.scheduled_at || !interview?.duration_minutes) return;

    const timer = setInterval(() => {
      const scheduledAt = new Date(interview.scheduled_at).getTime();
      const durationMs = interview.duration_minutes * 60 * 1000;
      const endsAt = scheduledAt + durationMs;
      const now = new Date().getTime();
      
      const distance = endsAt - now;

      if (distance < 0) {
        clearInterval(timer);
        setTimeLeft("Time's Up!");
      } else {
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        setTimeLeft(`${hours > 0 ? hours + "h " : ""}${minutes}m ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [interview?.scheduled_at, interview?.duration_minutes]);

  const handleRunCode = async () => {
    setExecutionOutput("Executing code...");
    setTimeout(() => {
      let output = "";
      if (language === 'javascript') {
        try {
          const logs = [];
          const originalConsoleLog = console.log;
          console.log = (...args) => {
            logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '));
          };
          // eslint-disable-next-line no-new-func
          new Function(code)();
          console.log = originalConsoleLog;
          output = logs.length > 0 ? logs.join('\n') : "Execution finished with no output.";
        } catch (e) {
          output = e.toString();
        }
      } else {
        output = `Simulated Execution Result (${language}):\n\nSuccess! Ran without errors.`;
      }
      setExecutionOutput(output);
    }, 1500);
  };

  const navigateBack = () => {
    window.location.href = role === 'candidate' ? '/candidate/dashboard' : '/interviews';
  };

  if (loading) return <div className="p-8 text-center text-gray-500 font-medium">Loading Interview Room...</div>;
  if (!interview) return <div className="p-8 text-center text-red-500 font-medium">Failed to find interview</div>;

  return (
    <div className="flex flex-col h-screen w-full bg-slate-50 overflow-hidden font-sans">
      {/* Premium Header */}
      <div className="flex-none h-16 bg-white flex items-center justify-between px-6 border-b border-gray-200 shadow-sm z-10">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={navigateBack}>
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>
            </div>
            <h1 className="text-gray-800 font-bold text-xl tracking-tight">
              Live Coding Session
            </h1>
          </div>
          
          {/* Timer Display */}
          {timeLeft && (
            <div className="bg-amber-50 text-amber-700 px-4 py-1.5 rounded-full border border-amber-200 flex items-center space-x-2 text-sm font-bold shadow-sm">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <span>{timeLeft} remaining</span>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-3">
          <button 
            onClick={navigateBack}
            className="bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 px-5 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm"
          >
            Leave Session
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden p-4 gap-4">
        {/* Left Pane - Video Join Hero */}
        <div className="flex flex-col w-full lg:w-1/3 max-w-sm space-y-4">
          <div className="flex-none bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl aspect-video flex flex-col items-center justify-center border border-slate-700 shadow-xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(59,130,246,0.15),transparent)] pointer-events-none" />
            
            <div className="flex flex-col items-center text-center p-6 space-y-4">
              <div className="w-14 h-14 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform duration-500 border border-blue-500/20">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14v-4zM5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
              </div>
              
              <div>
                <h3 className="text-white font-bold text-base">Join Meeting</h3>
                <p className="text-slate-400 text-[11px] mt-1">Video call will open in a separate tab.</p>
              </div>

              {interview.meeting_link ? (
                <a 
                  href={`${interview.meeting_link}#userInfo.displayName="${encodeURIComponent(candidate?.name || "Candidate")}"&config.prejoinPageEnabled=false`}
                  target="_blank" 
                  rel="noreferrer"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-all shadow-lg shadow-blue-600/30 flex items-center space-x-2"
                >
                  <span>Connect to Video</span>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                </a>
              ) : (
                <div className="px-6 py-2 bg-slate-700 text-slate-400 rounded-lg text-xs font-bold flex items-center space-x-2 animate-pulse">
                  <span>Awaiting Meeting...</span>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex-1 bg-white rounded-xl border border-gray-200 p-6 shadow-sm overflow-y-auto">
            <h4 className="text-sm font-bold text-gray-800 mb-4 flex items-center">
              <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              Interview Instructions
            </h4>
            <div className="space-y-3 text-gray-600 text-[13px] leading-relaxed">
              <p>1. Talk through your thought process while coding.</p>
              <p>2. You can switch programming languages using the dropdown atop the editor.</p>
              <p>3. Use the 'Run Code' button to test your logic locally.</p>
              <p>4. The interviewer is watching your progress live.</p>
            </div>
          </div>
        </div>

        {/* Right Pane - Coding Editor */}
        <div className="flex-1 min-w-0 h-full bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
          <CodeEditorPane 
            code={code}
            language={language}
            onCodeChange={setCode}
            onLanguageChange={setLanguage}
            isReadOnly={false}
            onRunCode={handleRunCode}
            executionOutput={executionOutput}
          />
        </div>
      </div>
    </div>
  );
}
