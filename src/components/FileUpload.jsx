import React, { useState } from 'react';
import { UploadCloud, CheckCircle2 } from 'lucide-react';

export default function FileUpload({ onDataLoaded }) {
  const [isHovering, setIsHovering] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleUpload = async (file) => {
    if (!file) return;
    setError(null);
    setIsLoading(true);
    
    // Simulate a brief loading animation just for UI feedback as requested
    setTimeout(async () => {
        try {
            // we will pass the file to App.jsx to process via util
            await onDataLoaded(file);
        } catch (err) {
            console.error(err);
            setError("Failed to process the Excel file. Please ensure it matches the template format.");
        } finally {
            setIsLoading(false);
        }
    }, 1200);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsHovering(false);
    const file = e.dataTransfer.files[0];
    handleUpload(file);
  };

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div 
        className={`w-full max-w-md p-8 border-2 border-dashed rounded-2xl text-center transition-all bg-white
          ${isHovering ? 'border-[#1D4E3F] bg-[#E8F2EE]' : 'border-[#DDDBD5]'}
          ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setIsHovering(true); }}
        onDragLeave={() => setIsHovering(false)}
        onDrop={handleDrop}
      >
        <div className="flex justify-center mb-4 text-[#1D4E3F]">
          {isLoading ? (
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1D4E3F]"></div>
          ) : (
            <UploadCloud size={48} strokeWidth={1.5} />
          )}
        </div>
        
        <h3 className="text-xl font-medium mb-2 text-[#1A1917]" style={{ fontFamily: "'DM Serif Display', serif" }}>
          {isLoading ? 'Processing results...' : 'Upload Assessment Data'}
        </h3>
        
        <p className="text-sm text-[#6B6963] mb-6">
          {isLoading ? 'Running data through AI heuristic engine.' : 'Drag and drop your raw Excel file here, or click to browse.'}
        </p>

        {error && (
            <div className="text-red-500 text-sm mb-4 p-3 bg-red-50 rounded-lg border border-red-100">
                {error}
            </div>
        )}

        <label className="inline-block">
          <input 
            type="file" 
            className="hidden" 
            accept=".xlsx,.xls"
            onChange={(e) => handleUpload(e.target.files[0])}
            disabled={isLoading}
          />
          <span className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-colors cursor-pointer
            ${isLoading ? 'bg-gray-100 text-gray-400' : 'bg-[#1D4E3F] text-white hover:bg-[#153a2f]'}`}>
            {isLoading ? 'Uploading...' : 'Browse files'}
          </span>
        </label>
      </div>
    </div>
  );
}
