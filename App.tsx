import React, { useState, useRef, useEffect } from 'react';
import { UploadedImage, LenticularSettings, Orientation } from './types';
import { interlaceImages } from './services/lenticular';
import LayerList from './components/LayerList';
import SettingsPanel from './components/SettingsPanel';
import AIGenerator from './components/AIGenerator';

const DEFAULT_SETTINGS: LenticularSettings = {
  width: 800,
  height: 800,
  lensPitch: 40,
  orientation: Orientation.Horizontal,
};

const App: React.FC = () => {
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [settings, setSettings] = useState<LenticularSettings>(DEFAULT_SETTINGS);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showAIGenerator, setShowAIGenerator] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-process when images change, but debounce could be added for performance
  useEffect(() => {
    if (images.length > 0) {
       // Optional: Update settings width/height to match first image
       // Only if it's the first image added to an empty list
       if (images.length === 1 && resultImage === null) {
         setSettings(prev => ({
             ...prev,
             width: images[0].width,
             height: images[0].height
         }));
       }
    }
  }, [images.length]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newImages: UploadedImage[] = [];
      Array.from(e.target.files).forEach((file) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          setImages((prev) => [
            ...prev,
            {
              id: `${file.name}-${Date.now()}`,
              url,
              name: file.name,
              file,
              width: img.width,
              height: img.height,
            },
          ]);
        };
        img.src = url;
      });
    }
  };

  const addAIImages = (newImages: UploadedImage[]) => {
      setImages(prev => [...prev, ...newImages]);
      // If first images, sync dimensions
      if (newImages.length > 0 && images.length === 0) {
          setSettings(prev => ({
              ...prev,
              width: newImages[0].width,
              height: newImages[0].height
          }));
      }
  };

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const reorderImages = (fromIndex: number, toIndex: number) => {
    const updated = [...images];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    setImages(updated);
  };

  const processImages = async () => {
    if (images.length === 0) return;
    setIsProcessing(true);
    // Small delay to let UI render loading state
    setTimeout(async () => {
      try {
        const dataUrl = await interlaceImages(images, settings);
        setResultImage(dataUrl);
      } catch (error) {
        console.error(error);
        alert('Failed to process images');
      } finally {
        setIsProcessing(false);
      }
    }, 100);
  };

  const handleDownload = () => {
    if (resultImage) {
      const link = document.createElement('a');
      link.href = resultImage;
      link.download = `lenticular-interlaced-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 text-gray-200 font-sans selection:bg-brand-500 selection:text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-dark-800/50 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-brand-500/20">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
                <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              LentiCreate
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
             <button
              onClick={() => setShowAIGenerator(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
             >
                <span>✨</span> AI Generator
             </button>
             <a href="https://github.com" target="_blank" rel="noreferrer" className="text-gray-500 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd"></path></svg>
             </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Sidebar: Controls & Layers */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="bg-dark-800 p-4 rounded-lg border border-gray-700">
            <h2 className="text-lg font-bold text-white mb-4">Source Images</h2>
            
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileUpload}
            />
            
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded border border-gray-600 mb-4 transition-colors flex justify-center items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Upload Photos
            </button>

            <LayerList
              images={images}
              onRemove={removeImage}
              onReorder={reorderImages}
            />
          </div>

          <SettingsPanel
            settings={settings}
            onChange={setSettings}
            onProcess={processImages}
            isProcessing={isProcessing}
          />
        </aside>

        {/* Right Content: Preview */}
        <section className="lg:col-span-9 flex flex-col gap-6">
          <div className="bg-dark-800 rounded-xl border border-gray-700 p-1 shadow-2xl relative min-h-[500px] flex items-center justify-center bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
             
             {resultImage ? (
                <div className="relative group max-w-full max-h-[800px] overflow-auto">
                    <img 
                        src={resultImage} 
                        alt="Interlaced Result" 
                        className="shadow-lg max-w-full"
                    />
                    {/* Zoom hint overlay */}
                    <div className="absolute top-4 right-4 bg-black/50 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        Lens Pitch: {settings.lensPitch}px
                    </div>
                </div>
             ) : (
                <div className="text-center text-gray-500">
                   {images.length > 0 ? (
                       <div>
                           <p className="mb-2">Ready to interlace.</p>
                           <button onClick={processImages} className="text-brand-500 underline hover:text-brand-400">Click here to generate preview</button>
                       </div>
                   ) : (
                       <div className="flex flex-col items-center">
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-700 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                           </svg>
                           <p>Upload images or use AI to start</p>
                       </div>
                   )}
                </div>
             )}
          </div>

          {resultImage && (
              <div className="flex justify-between items-center bg-dark-800 p-4 rounded-lg border border-gray-700">
                  <div>
                      <h3 className="text-white font-semibold">Result Ready</h3>
                      <p className="text-xs text-gray-400">Size: {settings.width}x{settings.height}px</p>
                  </div>
                  <button 
                    onClick={handleDownload}
                    className="px-6 py-2 bg-green-600 hover:bg-green-500 text-white font-bold rounded shadow-lg transition-colors flex items-center gap-2"
                  >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                      Download PNG
                  </button>
              </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-6 mt-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
          <p>© {new Date().getFullYear()} LentiCreate. Built for Gemini API Developer Competition.</p>
        </div>
      </footer>

      {showAIGenerator && (
          <AIGenerator 
            onAddImages={addAIImages}
            onClose={() => setShowAIGenerator(false)}
          />
      )}
    </div>
  );
};

export default App;
