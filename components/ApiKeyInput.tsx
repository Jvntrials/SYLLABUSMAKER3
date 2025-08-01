
import React, { useState } from 'react';
import { KeyIcon, EyeIcon, EyeOffIcon } from './icons';

interface ApiKeyInputProps {
  apiKey: string;
  setApiKey: (key: string) => void;
  isLoading: boolean;
}

export const ApiKeyInput: React.FC<ApiKeyInputProps> = ({ apiKey, setApiKey, isLoading }) => {
  const [showKey, setShowKey] = useState(false);

  return (
    <div className="space-y-4 border-b border-slate-300 dark:border-slate-700 pb-8 mb-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-700 dark:text-slate-100 mb-1">Google AI API Key</h2>
        <p className="text-slate-500 dark:text-slate-400">
          You need a Google AI API key to use this application. Get one from{' '}
          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-electric-blue hover:underline font-semibold">
            Google AI Studio
          </a>.
        </p>
      </div>
      <div className="relative">
        <label htmlFor="apiKey" className="sr-only">
          Google AI API Key
        </label>
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
          <KeyIcon />
        </div>
        <input
          type={showKey ? 'text' : 'password'}
          id="apiKey"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          className="w-full pl-10 pr-10 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md shadow-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-electric-blue"
          placeholder="Enter your API key..."
          disabled={isLoading}
        />
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
          <button
            type="button"
            onClick={() => setShowKey(!showKey)}
            className="p-1 rounded-full text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 focus:outline-none focus:ring-2 focus:ring-electric-blue focus:ring-offset-1 dark:focus:ring-offset-dark-gray"
            aria-label={showKey ? 'Hide API key' : 'Show API key'}
            disabled={isLoading}
          >
            {showKey ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        </div>
      </div>
    </div>
  );
};
