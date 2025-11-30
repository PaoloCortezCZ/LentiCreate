import React from 'react';
import { UploadedImage } from '../types';

interface LayerListProps {
  images: UploadedImage[];
  onRemove: (id: string) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
}

const LayerList: React.FC<LayerListProps> = ({ images, onRemove, onReorder }) => {
  if (images.length === 0) {
    return (
      <div className="text-center p-8 border-2 border-dashed border-gray-700 rounded-lg text-gray-500">
        <p>No images added yet.</p>
        <p className="text-xs mt-1">Upload images to begin.</p>
      </div>
    );
  }

  const moveUp = (index: number) => {
    if (index > 0) onReorder(index, index - 1);
  };

  const moveDown = (index: number) => {
    if (index < images.length - 1) onReorder(index, index + 1);
  };

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-gray-300 mb-2 uppercase tracking-wider">
        Frames ({images.length})
      </h3>
      <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
        {images.map((img, index) => (
          <div
            key={img.id}
            className="flex items-center bg-dark-800 p-2 rounded border border-gray-700 hover:border-brand-500 transition-colors group"
          >
            <span className="text-gray-500 text-xs w-5 font-mono">{index + 1}</span>
            <div className="w-10 h-10 bg-gray-900 rounded overflow-hidden flex-shrink-0 border border-gray-700">
              <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
            </div>
            <div className="ml-3 flex-1 min-w-0">
              <p className="text-sm text-gray-200 truncate">{img.name}</p>
              <p className="text-[10px] text-gray-500">{img.width}x{img.height}</p>
            </div>
            
            <div className="flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
               <div className="flex flex-col gap-0.5">
                   <button 
                     onClick={() => moveUp(index)}
                     disabled={index === 0}
                     className="p-1 bg-gray-700 hover:bg-gray-600 rounded text-xs disabled:opacity-30"
                   >
                     ▲
                   </button>
                   <button 
                     onClick={() => moveDown(index)}
                     disabled={index === images.length - 1}
                     className="p-1 bg-gray-700 hover:bg-gray-600 rounded text-xs disabled:opacity-30"
                   >
                     ▼
                   </button>
               </div>
               <button
                onClick={() => onRemove(img.id)}
                className="ml-1 p-2 text-gray-400 hover:text-red-400 hover:bg-red-900/20 rounded transition-colors"
               >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
              </button>
            </div>
          </div>
        ))}
      </div>
      <p className="text-[10px] text-gray-500 mt-2">
        * Order matters! Top is Frame 1.
      </p>
    </div>
  );
};

export default LayerList;
