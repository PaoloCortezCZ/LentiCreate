import React, { useState } from 'react';
import { generateImageFrame } from '../services/gemini';
import { UploadedImage } from '../types';

interface AIGeneratorProps {
  onAddImages: (images: UploadedImage[]) => void;
  onClose: () => void;
}

const AIGenerator: React.FC<AIGeneratorProps> = ({ onAddImages, onClose }) => {
  const [prompt, setPrompt] = useState('');
  const [frameCount, setFrameCount] = useState(2);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    setError(null);

    const newImages: UploadedImage[] = [];

    try {
        // We will generate variations. 
        // For a flip effect, we might want "Frame 1", "Frame 2".
        // Since Gemini generates one at a time usually, we loop.
        
        for (let i = 0; i < frameCount; i++) {
            // Add a subtle variation to the prompt to ensure difference if needed, 
            // or rely on seed randomness if the user provides a generic prompt.
            // A good trick for lenticular is asking for "view from angle X" but simple models might ignore it.
            // Let's just run the prompt multiple times or append a counter to the name.
            
            // If the user's prompt implies sequence, great. If not, we just generate variants.
            const framePrompt = prompt; 
            
            const dataUrl = await generateImageFrame(framePrompt);
            
            // Create a temporary image to get dims
            const img = new Image();
            img.src = dataUrl;
            await new Promise(r => img.onload = r);

            newImages.push({
                id: `ai-${Date.now()}-${i}`,
                url: dataUrl,
                name: `AI Frame ${i + 1}`,
                width: img.width,
                height: img.height
            });
        }
        
        onAddImages(newImages);
        onClose();

    } catch (e: any) {
        setError(e.message || "Failed to generate images");
    } finally {
        setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-dark-800 w-full max-w-lg rounded-xl border border-gray-700 shadow-2xl p-6">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="text-brand-500">✨</span> Generate Frames with Gemini
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
        </div>

        <div className="space-y-4">
            <div>
                <label className="block text-sm text-gray-300 mb-1">Prompt</label>
                <textarea 
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="E.g., A futuristic cyberpunk city street with neon lights"
                    className="w-full h-24 bg-dark-900 border border-gray-600 rounded p-3 text-white focus:border-brand-500 focus:outline-none resize-none"
                />
            </div>

            <div>
                <label className="block text-sm text-gray-300 mb-1">Number of Frames</label>
                <select 
                    value={frameCount}
                    onChange={(e) => setFrameCount(Number(e.target.value))}
                    className="w-full bg-dark-900 border border-gray-600 rounded p-2 text-white"
                >
                    <option value={2}>2 (Flip)</option>
                    <option value={3}>3 (Animation)</option>
                    <option value={4}>4 (Smooth)</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">Generates variations for a lenticular flip effect.</p>
            </div>

            {error && (
                <div className="p-3 bg-red-900/30 border border-red-800 text-red-200 text-sm rounded">
                    {error}
                </div>
            )}
            
            <div className="flex justify-end gap-3 mt-6">
                <button 
                    onClick={onClose}
                    className="px-4 py-2 text-gray-300 hover:text-white"
                >
                    Cancel
                </button>
                <button 
                    onClick={handleGenerate}
                    disabled={isGenerating || !prompt}
                    className="px-6 py-2 bg-brand-600 hover:bg-brand-500 disabled:bg-gray-700 disabled:text-gray-500 text-white font-semibold rounded-lg shadow-lg flex items-center gap-2"
                >
                    {isGenerating && (
                        <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    )}
                    {isGenerating ? 'Dreaming...' : 'Generate'}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AIGenerator;
