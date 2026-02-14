import React, { useState, useRef } from 'react';
import { 
  Sparkles, 
  Copy, 
  FileText, 
  Settings2, 
  Zap, 
  Loader2,
  Bot,
  ScrollText,
  UploadCloud,
  X,
  AlertCircle
} from 'lucide-react';

const Summarizer = () => {
  // --- STATE ---
  const [selectedFile, setSelectedFile] = useState(null);
  const [summary, setSummary] = useState('');
  const [mode, setMode] = useState('Deep AI'); 
  const [length, setLength] = useState('Medium'); 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Hidden file input ref
  const fileInputRef = useRef(null);

  // --- HANDLERS ---
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file);
      setError('');
    } else {
      alert("Please upload a valid PDF file.");
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setSummary('');
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSummarize = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setSummary('');
    setError('');

    // 1. Get User ID
    const userId = localStorage.getItem('user_id');
    if (!userId) {
        setError("User ID missing. Please log in again.");
        setLoading(false);
        return;
    }

    // 2. Map UI settings to Backend values
    // Backend expects 'deep' or 'static'
    const backendType = mode === 'Deep AI' ? 'deep' : 'static';
    
    // Backend expects integer (Words for Deep, Sentences for Static)
    let backendLength = 150; 
    if (mode === 'Deep AI') {
        if (length === 'Short') backendLength = 50;
        if (length === 'Medium') backendLength = 150;
        if (length === 'Long') backendLength = 300;
    } else {
        // Static mode (sentences)
        if (length === 'Short') backendLength = 3;
        if (length === 'Medium') backendLength = 7;
        if (length === 'Long') backendLength = 15;
    }

    // 3. Prepare Form Data
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('user_id', userId);
    formData.append('summary_type', backendType);
    formData.append('summary_length', backendLength);

    try {
        // 4. Call API
        const response = await fetch('http://127.0.0.1:8000/api/summarize-pdf', {
            method: 'POST',
            body: formData, // No Content-Type header needed for FormData (browser sets it)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Failed to generate summary");
        }

        // 5. Success
        // Backend returns: { summary_text: "...", s3_url: "..." }
        // Note: Your backend might return 'summary' or 'summary_text' based on your schema.
        // Check your database/schemas.py -> SummaryResponse.
        setSummary(data.summary_text); 

    } catch (err) {
        console.error(err);
        setError(err.message || "Something went wrong. Please try again.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans p-6 md:p-12 relative overflow-hidden">
      
      {/* --- BACKGROUND BLOBS --- */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full z-0 pointer-events-none">
        <div className="absolute -top-20 left-1/4 w-96 h-96 bg-indigo-200/40 rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-pink-200/40 rounded-full mix-blend-multiply filter blur-3xl animate-pulse delay-700"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto flex flex-col h-[85vh]">
        
        {/* --- HEADER --- */}
        <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-2">
            Briefly
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600">.</span>
            </h1>
            <p className="text-slate-500 font-medium">Turn PDF documents into clear insights in seconds.</p>
        </div>

        {/* --- MAIN CARD --- */}
        <div className="flex-1 bg-white rounded-3xl shadow-2xl shadow-indigo-100/50 border border-white/50 backdrop-blur-xl overflow-hidden flex flex-col md:flex-row">
            
            {/* --- LEFT SIDE: INPUT --- */}
            <div className="w-full md:w-1/2 flex flex-col border-b md:border-b-0 md:border-r border-slate-100 p-6 md:p-8">
                
                {/* Top Controls: Mode & Length */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                    {/* Deep vs Static */}
                    <div className="bg-slate-100/80 p-1 rounded-full flex gap-1">
                        {['Deep AI', 'Static'].map((m) => (
                            <button
                                key={m}
                                onClick={() => setMode(m)}
                                className={`px-4 py-2 rounded-full text-sm font-bold transition-all duration-300 flex items-center gap-2 ${
                                    mode === m 
                                    ? 'bg-white text-indigo-600 shadow-md transform scale-105' 
                                    : 'text-slate-500 hover:text-indigo-500'
                                }`}
                            >
                                {m === 'Deep AI' ? <Bot size={16} /> : <Zap size={16} />}
                                {m}
                            </button>
                        ))}
                    </div>
                    {/* Length */}
                    <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                        <Settings2 size={16} className="text-slate-400" />
                        <select 
                            value={length}
                            onChange={(e) => setLength(e.target.value)}
                            className="bg-transparent outline-none text-sm font-semibold text-slate-600 cursor-pointer"
                        >
                            <option>Short</option>
                            <option>Medium</option>
                            <option>Long</option>
                        </select>
                    </div>
                </div>

                {/* --- PDF INPUT AREA --- */}
                <div className="flex-1 relative group flex flex-col">
                      {!selectedFile ? (
                        // Dropzone
                        <div 
                          onClick={() => fileInputRef.current.click()}
                          className="flex-1 border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-all group"
                        >
                          <div className="p-4 bg-indigo-50 text-indigo-500 rounded-full mb-4 group-hover:scale-110 transition-transform">
                            <UploadCloud size={32} />
                          </div>
                          <p className="text-slate-600 font-bold text-lg">Click to upload PDF</p>
                          <p className="text-slate-400 text-sm mt-2">or drag and drop here</p>
                          <input 
                            type="file" 
                            accept=".pdf" 
                            ref={fileInputRef} 
                            onChange={handleFileChange} 
                            className="hidden" 
                          />
                        </div>
                      ) : (
                        // Selected File Card
                        <div className="flex-1 flex flex-col items-center justify-center">
                          <div className="w-full max-w-sm bg-indigo-50 border border-indigo-100 rounded-2xl p-4 flex items-center justify-between shadow-sm relative overflow-hidden">
                            <div className="flex items-center gap-4 z-10">
                              <div className="p-3 bg-white rounded-xl shadow-sm text-red-500">
                                <FileText size={24} />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-800 truncate max-w-[160px]">{selectedFile.name}</p>
                                <p className="text-xs text-slate-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB • PDF</p>
                              </div>
                            </div>
                            <button 
                              onClick={handleRemoveFile}
                              className="p-2 hover:bg-white rounded-lg text-slate-400 hover:text-red-500 transition-colors z-10"
                            >
                              <X size={20} />
                            </button>

                            {/* Decorative background visual */}
                            <FileText size={100} className="absolute -right-4 -bottom-8 text-indigo-100 opacity-50 rotate-12" />
                          </div>
                          <button 
                              onClick={() => fileInputRef.current.click()}
                              className="mt-6 text-sm text-slate-400 hover:text-indigo-600 font-medium hover:underline"
                          >
                            Choose a different file
                          </button>
                        </div>
                      )}
                </div>

                {/* --- ERROR MESSAGE --- */}
                {error && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2 text-red-600 text-xs font-bold animate-pulse">
                        <AlertCircle size={16} />
                        {error}
                    </div>
                )}

                {/* Bottom Action Bar */}
                <div className="pt-6 flex justify-between items-center border-t border-slate-50 mt-4">
                   <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1">
                      <FileText size={14} /> 
                      PDF Source
                   </div>
                   
                   <button 
                       onClick={handleSummarize}
                       disabled={!selectedFile || loading}
                       className={`
                           px-8 py-3 rounded-full font-bold text-white shadow-lg shadow-indigo-200 transition-all transform flex items-center gap-2
                           ${(!selectedFile || loading)
                               ? 'bg-slate-300 cursor-not-allowed' 
                               : 'bg-[#1a1b4b] hover:bg-[#2e2e6e] hover:scale-105 active:scale-95'
                           }
                       `}
                   >
                       {loading ? <Loader2 className="animate-spin" size={20}/> : <Sparkles size={20} />}
                       {loading ? 'Processing...' : 'Summarize'}
                   </button>
                </div>
            </div>

            {/* --- RIGHT SIDE: OUTPUT --- */}
            <div className="w-full md:w-1/2 bg-slate-50/50 flex flex-col p-6 md:p-8 relative">
                
                {/* Decorative Background */}
                <ScrollText size={200} className="absolute bottom-10 right-10 text-indigo-900/5 -rotate-12 pointer-events-none" />

                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Result</h3>
                    <button 
                        onClick={() => navigator.clipboard.writeText(summary)}
                        disabled={!summary}
                        className="p-2 rounded-full hover:bg-white hover:shadow-sm text-slate-400 hover:text-indigo-600 transition-all disabled:opacity-30"
                    >
                        <Copy size={20} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar relative z-10">
                    {!summary && !loading && (
                        <div className="h-full flex flex-col items-center justify-center text-slate-300">
                             <Sparkles size={48} className="mb-4 opacity-50" />
                             <p className="text-lg font-medium">Ready to summarize</p>
                        </div>
                    )}

                    {loading && (
                        <div className="space-y-4 animate-pulse pt-10">
                            <div className="h-3 bg-indigo-100 rounded w-3/4"></div>
                            <div className="h-3 bg-indigo-100 rounded w-full"></div>
                            <div className="h-3 bg-indigo-100 rounded w-5/6"></div>
                            <div className="h-3 bg-indigo-100 rounded w-full"></div>
                        </div>
                    )}

                    {summary && (
                        <div className="prose prose-slate max-w-none">
                            <p className="text-lg leading-relaxed text-slate-700 whitespace-pre-wrap">
                                {summary}
                            </p>
                        </div>
                    )}
                </div>
            </div>

        </div>
      </div>
    </div>
  );
};

export default Summarizer;