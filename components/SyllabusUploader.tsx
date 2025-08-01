
import React, { useRef, useState } from 'react';
import { UploadIcon } from './icons';

interface SyllabusUploaderProps {
  onFileUpload: (file: File) => void;
  isLoading: boolean;
  apiKey: string;
}

export const SyllabusUploader: React.FC<SyllabusUploaderProps> = ({ onFileUpload, isLoading, apiKey }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFile = (file: File | null | undefined) => {
    if (file) {
      if (['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'].includes(file.type)) {
        setFileName(file.name);
        onFileUpload(file);
      } else {
        alert("Invalid file type. Please upload a .pdf, .docx, or .txt file.");
        setFileName(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    }
  }

  const handleDrag = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (isLoading || !apiKey) return;
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (isLoading || !apiKey) return;
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const file = e.target.files?.[0];
    handleFile(file);
    // Reset input value to allow re-uploading the same file if needed.
    e.target.value = '';
  };

  return (
    <label
      htmlFor="syllabus-upload-input"
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      className={`p-6 border-2 border-dashed rounded-lg text-center transition-colors
        ${dragActive ? 'border-electric-blue bg-electric-blue/10' : 'border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500'}
        ${(isLoading || !apiKey) ? 'cursor-not-allowed bg-slate-100 dark:bg-slate-800 opacity-60' : 'cursor-pointer'}
      `}
      title={!apiKey ? 'Please enter your API key to enable upload.' : 'Drag & drop a file here, or click to select a file'}
    >
      <input
        ref={fileInputRef}
        type="file"
        id="syllabus-upload-input"
        className="hidden"
        onChange={handleChange}
        accept=".pdf,.docx,.txt"
        disabled={isLoading || !apiKey}
      />
      <div className="flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 pointer-events-none">
        <UploadIcon />
        <p className="mt-2 font-semibold text-slate-600 dark:text-slate-300">
          {fileName ? `Selected: ${fileName}` : 'Upload an Existing Syllabus'}
        </p>
        <p className="text-sm">
          {dragActive ? 'Drop the file to upload' : 'Drag & drop or click to upload (.pdf, .docx, .txt)'}
        </p>
      </div>
    </label>
  );
};
