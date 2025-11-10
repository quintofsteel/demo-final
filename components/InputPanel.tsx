
import React from 'react';
import { ImageUploader } from './ImageUploader';
import { ClinicalDataForm } from './ClinicalDataForm';
import { ClinicalData, ModelChoice } from '../types';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { AnalyzeIcon, KeyIcon } from './icons';
import { Toggle } from './ui/Toggle';

interface InputPanelProps {
  imageFile: File | null;
  setImageFile: (file: File | null) => void;
  clinicalData: ClinicalData;
  setClinicalData: (data: ClinicalData) => void;
  onAnalyze: () => void;
  isLoading: boolean;
  modelChoice: ModelChoice;
  setModelChoice: (choice: ModelChoice) => void;
  geminiApiKey: string;
  setGeminiApiKey: (key: string) => void;
}

export const InputPanel: React.FC<InputPanelProps> = ({
  imageFile,
  setImageFile,
  clinicalData,
  setClinicalData,
  onAnalyze,
  isLoading,
  modelChoice,
  setModelChoice,
  geminiApiKey,
  setGeminiApiKey,
}) => {
  const isAnalyzeDisabled = !imageFile || isLoading || (modelChoice === 'gemini' && !geminiApiKey);

  return (
    <Card>
      <div className="p-6">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">Input Data</h2>
        <div className="space-y-6">
          <Toggle
            label="Analysis Model"
            option1={{ value: 'gemini', label: 'Gemini Simulation' }}
            option2={{ value: 'local', label: 'Your Deployed Model' }}
            value={modelChoice}
            onChange={setModelChoice}
          />
          {modelChoice === 'gemini' && (
            <div>
              <label htmlFor="gemini-api-key" className="block text-sm font-medium text-slate-700">
                Gemini API Key
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center">
                  <KeyIcon className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="password"
                  name="gemini-api-key"
                  id="gemini-api-key"
                  className="block w-full rounded-md border-slate-300 pl-10 focus:border-sky-500 focus:ring-sky-500 sm:text-sm"
                  placeholder="Enter your API key..."
                  value={geminiApiKey}
                  onChange={(e) => setGeminiApiKey(e.target.value)}
                />
              </div>
            </div>
          )}
          <ImageUploader file={imageFile} setFile={setImageFile} />
          <ClinicalDataForm data={clinicalData} setData={setClinicalData} />
          <Button
            onClick={onAnalyze}
            disabled={isAnalyzeDisabled}
            className="w-full"
          >
            <AnalyzeIcon className="h-5 w-5 mr-2" />
            {isLoading ? 'Analyzing...' : 'Run Analysis'}
          </Button>
        </div>
      </div>
    </Card>
  );
};
