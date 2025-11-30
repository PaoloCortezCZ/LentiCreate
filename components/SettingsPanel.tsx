import React from 'react';
import { LenticularSettings, Orientation } from '../types';

interface SettingsPanelProps {
  settings: LenticularSettings;
  onChange: (newSettings: LenticularSettings) => void;
  onProcess: () => void;
  isProcessing: boolean;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onChange, onProcess, isProcessing }) => {
  const handleChange = (key: keyof LenticularSettings, value: string | number) => {
    onChange({
      ...settings,
      [key]: value,
    });
  };

  return (
    <div className="bg-dark-800 p-4 rounded-lg border border-gray-700 space-y-6">
      <h3 className="text-xl font-bold text-white mb-4">Print Settings</h3>

      {/* Dimensions */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-gray-400 mb-1">Width (px)</label>
          <input
            type="number"
            value={settings.width}
            onChange={(e) => handleChange('width', Number(e.target.value))}
            className="w-full bg-dark-900 border border-gray-600 rounded px-3 py-2 text-white focus:border-brand-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Height (px)</label>
          <input
            type="number"
            value={settings.height}
            onChange={(e) => handleChange('height', Number(e.target.value))}
            className="w-full bg-dark-900 border border-gray-600 rounded px-3 py-2 text-white focus:border-brand-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Lens Pitch */}
      <div>
        <div className="flex justify-between items-center mb-1">
          <label className="block text-xs text-gray-400">Lens Pitch (px)</label>
          <span className="text-xs text-brand-500 font-mono">{settings.lensPitch}px</span>
        </div>
        <input
          type="range"
          min="1"
          max="200"
          step="0.5"
          value={settings.lensPitch}
          onChange={(e) => handleChange('lensPitch', Number(e.target.value))}
          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-brand-500"
        />
        <div className="mt-2 text-[10px] text-gray-500">
            For screen preview, use larger values (10-50px). For print, calculate based on printer DPI (e.g., 600 DPI / 60 LPI = 10px).
        </div>
      </div>

      {/* Orientation */}
      <div>
        <label className="block text-xs text-gray-400 mb-2">Lens Orientation</label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => handleChange('orientation', Orientation.Vertical)}
            className={`px-3 py-2 text-sm rounded border ${
              settings.orientation === Orientation.Vertical
                ? 'bg-brand-600 border-brand-500 text-white'
                : 'bg-dark-900 border-gray-600 text-gray-300 hover:bg-gray-800'
            }`}
          >
            Vertical (3D)
          </button>
          <button
            onClick={() => handleChange('orientation', Orientation.Horizontal)}
            className={`px-3 py-2 text-sm rounded border ${
              settings.orientation === Orientation.Horizontal
                ? 'bg-brand-600 border-brand-500 text-white'
                : 'bg-dark-900 border-gray-600 text-gray-300 hover:bg-gray-800'
            }`}
          >
            Horizontal (Flip)
          </button>
        </div>
        <p className="mt-2 text-[10px] text-gray-500">
          {settings.orientation === Orientation.Vertical
            ? 'Best for 3D depth. Stripes run top-to-bottom. Move head left-to-right.'
            : 'Best for animations. Stripes run left-to-right. Move picture up-and-down.'}
        </p>
      </div>

      <button
        onClick={onProcess}
        disabled={isProcessing}
        className="w-full py-3 bg-brand-600 hover:bg-brand-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold rounded-lg shadow-lg transition-all"
      >
        {isProcessing ? 'Processing...' : 'Interlace Images'}
      </button>
    </div>
  );
};

export default SettingsPanel;
