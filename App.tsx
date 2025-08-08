
import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { ApiKeyInput } from './components/ApiKeyInput';
import { InputForm } from './components/InputForm';
import { PilosDisplay } from './components/PilosDisplay';
import { SyllabusTable } from './components/SyllabusTable';
import { LoadingSpinner } from './components/LoadingSpinner';
import { generateSyllabus, parseSyllabusFromFile, reanalyzeSyllabus } from './services/geminiService';
import { exportToXLSX } from './utils/exportToXLSX';
import type { SyllabusData, SyllabusWeek, ParsedSyllabusResponse } from './types';
import { DownloadIcon } from './components/icons';
import { ReferencesDisplay } from './components/ReferencesDisplay';
import { SyllabusUploader } from './components/SyllabusUploader';
import { ViewToggle } from './components/ViewToggle';
import { ReanalyzeButton } from './components/ReanalyzeButton';
import { NewSyllabusButton } from './components/NewSyllabusButton';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const [subjectTitle, setSubjectTitle] = useState('');
  const [courseDescription, setCourseDescription] = useState('');
  const [numWeeks, setNumWeeks] = useState<number>(12);
  
  const [originalSyllabusData, setOriginalSyllabusData] = useState<SyllabusData | null>(null);
  const [currentSyllabusData, setCurrentSyllabusData] = useState<SyllabusData | null>(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [isReanalyzing, setIsReanalyzing] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Generating Syllabus...');
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'current' | 'original'>('current');
  
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
    return 'dark';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    try {
      const savedData = localStorage.getItem('syllabusGeneratorData');
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        setApiKey(parsedData.apiKey || '');
        setSubjectTitle(parsedData.subjectTitle || '');
        setCourseDescription(parsedData.courseDescription || '');
        setNumWeeks(parsedData.numWeeks || 12);
        // For backwards compatibility
        if (parsedData.syllabusData) {
            setOriginalSyllabusData(parsedData.syllabusData);
            setCurrentSyllabusData(parsedData.syllabusData);
        } else {
            setOriginalSyllabusData(parsedData.originalSyllabusData || null);
            setCurrentSyllabusData(parsedData.currentSyllabusData || null);
        }
      }
    } catch (e) {
      console.error("Failed to parse data from localStorage", e);
      localStorage.removeItem('syllabusGeneratorData');
    }
  }, []);

  useEffect(() => {
    const dataToSave = {
      apiKey,
      subjectTitle,
      courseDescription,
      numWeeks,
      originalSyllabusData,
      currentSyllabusData,
    };
    localStorage.setItem('syllabusGeneratorData', JSON.stringify(dataToSave));
  }, [apiKey, subjectTitle, courseDescription, numWeeks, originalSyllabusData, currentSyllabusData]);
  
  const handleGenerate = async () => {
    if (!apiKey) {
      setError('Please provide your Google AI API key to generate a syllabus.');
      return;
    }
    if (!subjectTitle || !courseDescription || numWeeks <= 0) {
      setError('Please fill in all course detail fields.');
      return;
    }
    setLoadingMessage('Generating Syllabus...');
    setIsLoading(true);
    setError(null);
    setOriginalSyllabusData(null);
    setCurrentSyllabusData(null);

    try {
      const result = await generateSyllabus(subjectTitle, courseDescription, numWeeks, apiKey);
      setOriginalSyllabusData(result);
      setCurrentSyllabusData(result);
      setViewMode('current');
    } catch (err) {
      console.error(err);
      setError('Failed to generate syllabus. Please check your API key and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReanalyze = async () => {
    if (!currentSyllabusData || !apiKey) {
      setError('Cannot reanalyze without a syllabus and API key.');
      return;
    }
    setLoadingMessage('Reanalyzing Syllabus...');
    setIsReanalyzing(true);
    setError(null);
    try {
      const result = await reanalyzeSyllabus(subjectTitle, courseDescription, currentSyllabusData, apiKey);
      setCurrentSyllabusData(result); // Update the current view with the new, refined syllabus
      setViewMode('current'); // Switch view to the new result
    } catch (err) {
      console.error(err);
      setError('Failed to reanalyze syllabus. Please try again.');
    } finally {
      setIsReanalyzing(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!apiKey) {
      setError('Please provide your Google AI API key to parse a syllabus.');
      return;
    }
    setLoadingMessage('Parsing Syllabus...');
    setIsLoading(true);
    setError(null);
    setOriginalSyllabusData(null);
    setCurrentSyllabusData(null);

    try {
        const result: ParsedSyllabusResponse = await parseSyllabusFromFile(file, apiKey);
        setSubjectTitle(result.subjectTitle || '');
        setCourseDescription(result.courseDescription || '');
        setNumWeeks(result.numWeeks || 12);
        const syllabusResult = {
            pilos: result.pilos || [],
            syllabus: result.syllabus || [],
            references: result.references || []
        };
        setOriginalSyllabusData(syllabusResult);
        setCurrentSyllabusData(syllabusResult);
        setViewMode('current');
    } catch (err) {
        console.error(err);
        setError('Failed to parse syllabus file. Please check your API key, or the file might be corrupted or in an unsupported format.');
    } finally {
        setIsLoading(false);
    }
  };

  const handleSyllabusChange = useCallback((index: number, field: keyof SyllabusWeek, value: string | number) => {
    setCurrentSyllabusData(prevData => {
      if (!prevData) return null;
      const newSyllabus = [...prevData.syllabus];
      const updatedWeek = { ...newSyllabus[index], [field]: value };
      newSyllabus[index] = updatedWeek;
      return { ...prevData, syllabus: newSyllabus };
    });
  }, []);
  
  const handlePilosChange = useCallback((index: number, value: string) => {
    setCurrentSyllabusData(prevData => {
        if (!prevData) return null;
        const newPilos = [...prevData.pilos];
        newPilos[index] = value;
        return { ...prevData, pilos: newPilos };
    });
  }, []);

  const handleNewSyllabus = useCallback(() => {
    if (window.confirm("Are you sure you want to start a new syllabus? All current data will be cleared from this session.")) {
        setSubjectTitle('');
        setCourseDescription('');
        setNumWeeks(12);
        setOriginalSyllabusData(null);
        setCurrentSyllabusData(null);
        setError(null);
        setViewMode('current');
    }
  }, []);

  const handleExport = () => {
    const dataToExport = viewMode === 'original' ? originalSyllabusData : currentSyllabusData;
    if (dataToExport) {
      exportToXLSX(dataToExport, subjectTitle);
    }
  };

  const hasChanges = !!(originalSyllabusData && currentSyllabusData && JSON.stringify(originalSyllabusData) !== JSON.stringify(currentSyllabusData));
  const displayedSyllabus = viewMode === 'original' ? originalSyllabusData : currentSyllabusData;
  const isEditable = viewMode === 'current' && !isReanalyzing;
  
  return (
    <div className="min-h-screen font-sans text-slate-800 dark:text-white">
      <Header theme={theme} toggleTheme={toggleTheme} />
      <main className="container mx-auto p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          <div className="bg-white dark:bg-dark-gray p-6 md:p-8 rounded-xl shadow-md border border-slate-200 dark:border-slate-800">
            
            <ApiKeyInput apiKey={apiKey} setApiKey={setApiKey} isLoading={isLoading || isReanalyzing} />

            {!isLoading && !currentSyllabusData && <SyllabusUploader onFileUpload={handleFileUpload} isLoading={isLoading} apiKey={apiKey} />}
            
            {!isLoading && !currentSyllabusData && (
              <>
                <div className="relative my-8">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t border-slate-300 dark:border-slate-700" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-white dark:bg-dark-gray px-3 text-base font-medium text-slate-500 dark:text-slate-400">
                      Or fill manually
                    </span>
                  </div>
                </div>
                <InputForm
                  subjectTitle={subjectTitle}
                  setSubjectTitle={setSubjectTitle}
                  courseDescription={courseDescription}
                  setCourseDescription={setCourseDescription}
                  numWeeks={numWeeks}
                  setNumWeeks={setNumWeeks}
                  onGenerate={handleGenerate}
                  isLoading={isLoading}
                  apiKey={apiKey}
                />
              </>
            )}
          </div>

          {(isLoading || isReanalyzing) && <LoadingSpinner message={isReanalyzing ? 'Reanalyzing Syllabus...' : 'Generating Syllabus...'} />}

          {error && (
            <div className="mt-6 bg-red-100 dark:bg-red-900/20 border border-red-400 dark:border-red-500/30 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg relative" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          {displayedSyllabus && !isLoading && (
            <div className="mt-8 space-y-8">

              <div className="bg-white dark:bg-dark-gray p-4 rounded-xl shadow-md border border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="text-xl font-bold text-slate-700 dark:text-slate-100">
                    Syllabus Output
                    {viewMode === 'original' && <span className="text-sm font-normal text-slate-500 ml-2">(Viewing Original)</span>}
                  </h2>
                  <div className="flex items-center gap-2 md:gap-4 flex-wrap">
                    {hasChanges && (
                      <ViewToggle viewMode={viewMode} setViewMode={setViewMode} />
                    )}
                    <ReanalyzeButton onReanalyze={handleReanalyze} isReanalyzing={isReanalyzing} disabled={!hasChanges || isReanalyzing} />
                    <button
                      onClick={handleExport}
                      className="flex items-center gap-2 bg-green-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-green-700 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
                    >
                      <DownloadIcon />
                      Export to .xlsx
                    </button>
                    <NewSyllabusButton onNewSyllabus={handleNewSyllabus} />
                  </div>
                </div>
              </div>

              <PilosDisplay pilos={displayedSyllabus.pilos} onPiloChange={handlePilosChange} isEditable={isEditable} />
              
              <div className="bg-white dark:bg-dark-gray p-6 md:p-8 rounded-xl shadow-md border border-slate-200 dark:border-slate-800">
                <h2 className="text-2xl font-bold text-slate-700 dark:text-slate-100 mb-6">Weekly Syllabus</h2>
                <SyllabusTable
                  syllabus={displayedSyllabus.syllabus}
                  onSyllabusChange={handleSyllabusChange}
                  isEditable={isEditable}
                />
              </div>

              <ReferencesDisplay references={displayedSyllabus.references} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
