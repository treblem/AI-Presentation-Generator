import React from 'react';
import { LoadingState } from '../types';
import { MagicWandIcon, RefreshIcon } from './icons';

interface InputFormProps {
  lessonText: string;
  setLessonText: (text: string) => void;
  title: string;
  setTitle: (text: string) => void;
  gradeLevel: string;
  setGradeLevel: (text: string) => void;
  subject: string;
  setSubject: (text: string) => void;
  imageSource: 'ai' | 'internet';
  setImageSource: (source: 'ai' | 'internet') => void;
  onGenerate: () => void;
  onRegenerateImages: () => void;
  loading: LoadingState;
  hasPresentation: boolean;
}

export const InputForm: React.FC<InputFormProps> = ({
  lessonText, setLessonText, title, setTitle, gradeLevel, setGradeLevel,
  subject, setSubject, imageSource, setImageSource, onGenerate,
  onRegenerateImages, loading, hasPresentation,
}) => {
  const isGenerating = loading.isGeneratingStructure || loading.isGeneratingImages;
  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg space-y-4 h-full flex flex-col">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Lesson Content</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <input
          type="text"
          placeholder="Lesson Title (Optional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
        />
        <input
          type="text"
          placeholder="Grade Level (Optional)"
          value={gradeLevel}
          onChange={(e) => setGradeLevel(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
        />
        <input
          type="text"
          placeholder="Subject (Optional)"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
        />
      </div>
       <div>
        <label htmlFor="image-source" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Image Source
        </label>
        <select
          id="image-source"
          name="image-source"
          value={imageSource}
          onChange={(e) => setImageSource(e.target.value as 'ai' | 'internet')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
        >
          <option value="internet">Internet Search (Fast, requires connection to view)</option>
          <option value="ai">AI Generated (Slower, embedded in file)</option>
        </select>
      </div>
      <textarea
        placeholder="Paste your full lesson plan or educational text here..."
        value={lessonText}
        onChange={(e) => setLessonText(e.target.value)}
        className="w-full flex-grow px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
      />
      <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
        <button
          onClick={onGenerate}
          disabled={isGenerating || !lessonText}
          className="flex-1 inline-flex items-center justify-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed"
        >
          <MagicWandIcon className="w-5 h-5 mr-2" />
          {loading.isGeneratingStructure ? 'Structuring...' : 'Generate Slides'}
        </button>
        <button
          onClick={onRegenerateImages}
          disabled={isGenerating || !hasPresentation}
          className="flex-1 inline-flex items-center justify-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-green-300 disabled:cursor-not-allowed"
        >
          <RefreshIcon className="w-5 h-5 mr-2" />
          {loading.isGeneratingImages ? 'Generating...' : 'New Images'}
        </button>
      </div>
    </div>
  );
};