
import React, { useState, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { generateImage, editImage } from '../geminiService';
import { ImageSize } from '../types';

interface ImageStudioProps {
  onClose: () => void;
  onUpdateAvatar: (url: string) => void;
}

const ImageStudio: React.FC<ImageStudioProps> = ({ onClose, onUpdateAvatar }) => {
  const [prompt, setPrompt] = useState('');
  const [size, setSize] = useState<ImageSize>('1K');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const checkApiKeyAndExecute = async (task: () => Promise<void>) => {
    try {
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      if (!hasKey) {
        await (window as any).aistudio.openSelectKey();
        // Billing documentation link: ai.google.dev/gemini-api/docs/billing
      }
      await task();
    } catch (err: any) {
      if (err.message?.includes("Requested entity was not found")) {
        await (window as any).aistudio.openSelectKey();
      } else {
        setError(err.message || "An error occurred.");
      }
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    await checkApiKeyAndExecute(async () => {
      try {
        const url = await generateImage(prompt, size);
        if (url) {
          setCurrentImage(url);
          setPrompt('');
        }
      } catch (err: any) {
        setError(err.message || "Failed to generate image.");
      } finally {
        setIsGenerating(false);
      }
    });
  };

  const handleEdit = async () => {
    if (!currentImage || !editPrompt.trim()) return;
    setIsEditing(true);
    setError(null);
    try {
      const url = await editImage(currentImage, editPrompt);
      if (url) {
        setCurrentImage(url);
        setEditPrompt('');
      } else {
        setError("Failed to edit image.");
      }
    } catch (err) {
      setError("Error during editing process.");
    } finally {
      setIsEditing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCurrentImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="w-full max-w-4xl bg-zinc-950 border border-zinc-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]">
        
        {/* Preview Panel */}
        <div className="flex-1 bg-black p-8 flex flex-col items-center justify-center min-h-[400px]">
          {currentImage ? (
            <div className="relative group w-full h-full flex items-center justify-center">
              <img 
                src={currentImage} 
                alt="Generated" 
                className="max-w-full max-h-full rounded-2xl shadow-2xl object-contain" 
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                <button 
                  onClick={() => onUpdateAvatar(currentImage)}
                  className="bg-white text-black px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest hover:scale-105 transition-transform"
                >
                  Apply as Avatar
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <div className="w-24 h-24 border border-dashed border-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <i className="fa-solid fa-image text-4xl text-zinc-800"></i>
              </div>
              <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs">No media present</p>
              <p className="text-zinc-700 text-[10px] max-w-xs">Generate a new aesthetic or upload an existing image to begin editing.</p>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="text-xs text-white underline tracking-widest uppercase font-bold hover:text-zinc-400"
              >
                Upload File
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                className="hidden" 
                accept="image/*"
              />
            </div>
          )}
        </div>

        {/* Controls Panel */}
        <div className="w-full md:w-[380px] border-l border-zinc-900 p-8 flex flex-col gap-8 overflow-y-auto bg-zinc-950">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black tracking-tighter uppercase">Studio</h2>
            <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors">
              <i className="fa-solid fa-xmark text-xl"></i>
            </button>
          </div>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-xl text-red-500 text-xs">
              <p className="font-bold mb-1 uppercase tracking-widest">Protocol Failure</p>
              <p>{error}</p>
            </div>
          )}

          {/* Section: Generate (Nano Banana Pro) */}
          <section className="space-y-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Create New (Pro)</h3>
            <div className="space-y-3">
              <textarea 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A futuristic portrait of a cyber-operative in a black rain-slicked city..."
                className="w-full h-24 bg-black border border-zinc-900 rounded-xl px-4 py-3 text-sm text-zinc-300 focus:ring-1 focus:ring-white outline-none resize-none placeholder:text-zinc-800"
              />
              <div className="flex items-center justify-between gap-4">
                <div className="flex bg-black border border-zinc-900 rounded-lg p-1">
                  {(['1K', '2K', '4K'] as ImageSize[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`px-3 py-1 rounded text-[9px] font-black transition-all ${size === s ? 'bg-zinc-800 text-white' : 'text-zinc-600 hover:text-zinc-400'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <button 
                  onClick={handleGenerate}
                  disabled={isGenerating || !prompt.trim()}
                  className="bg-white text-black text-[10px] font-black uppercase tracking-widest px-6 py-2 rounded-full hover:bg-zinc-200 disabled:opacity-50 flex items-center gap-2"
                >
                  {isGenerating ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-sparkles"></i>}
                  Gen
                </button>
              </div>
            </div>
          </section>

          <div className="h-px bg-zinc-900"></div>

          {/* Section: Edit (Nano Banana) */}
          <section className={`space-y-4 transition-opacity ${!currentImage ? 'opacity-30 pointer-events-none' : ''}`}>
            <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Modify Identity</h3>
            <div className="space-y-3">
              <div className="relative">
                <input 
                  type="text"
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                  placeholder='Try: "Add a retro filter" or "Make it noir"'
                  className="w-full bg-black border border-zinc-900 rounded-xl px-4 py-3 text-sm text-zinc-300 focus:ring-1 focus:ring-white outline-none placeholder:text-zinc-800"
                />
                <button 
                  onClick={handleEdit}
                  disabled={isEditing || !editPrompt.trim() || !currentImage}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
                >
                  {isEditing ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-paper-plane"></i>}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {['Noir Filter', 'Matrix Green', 'Synthwave Glow', 'Black & White'].map(tag => (
                  <button 
                    key={tag}
                    onClick={() => setEditPrompt(tag)}
                    className="text-[9px] uppercase font-bold tracking-tighter px-2 py-1 border border-zinc-900 rounded hover:border-zinc-700 transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <p className="mt-auto text-[8px] text-zinc-700 leading-relaxed">
            * Nano Banana Pro requires a valid API key with billing enabled. 
            All creations are processed via Gemini Neural Engines.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ImageStudio;
