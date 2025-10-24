import React, { useState, useCallback } from 'react';
import { Presentation, Slide, LoadingState } from './types';
import { EMPTY_PRESENTATION } from './constants';
import { InputForm } from './components/InputForm';
import { PresentationPreview } from './components/PresentationPreview';
import { SlideshowModal } from './components/SlideshowModal';
import { InfoModal } from './components/InfoModal';
import * as geminiService from './services/geminiService';
import { downloadPptx } from './services/pptxService';
import { QuestionMarkCircleIcon, UserCircleIcon } from './components/icons';


function App() {
  const [lessonText, setLessonText] = useState('');
  const [title, setTitle] = useState('');
  const [gradeLevel, setGradeLevel] = useState('');
  const [subject, setSubject] = useState('');
  const [imageSource, setImageSource] = useState<'ai' | 'internet'>('internet');
  const [presentation, setPresentation] = useState<Presentation>(EMPTY_PRESENTATION);
  const [loading, setLoading] = useState<LoadingState>({
    isGeneratingStructure: false,
    isGeneratingImages: false,
    isGeneratingNarration: {},
    isDownloading: false,
  });
  const [showSlideshow, setShowSlideshow] = useState(false);
  const [slideshowIndex, setSlideshowIndex] = useState(-1);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showAbout, setShowAbout] = useState(false);


  const handleGenerateImages = useCallback(async (currentPresentation: Presentation) => {
    setLoading(prev => ({ ...prev, isGeneratingImages: true }));
    try {
      const imagePromises = currentPresentation.slides.map(slide => {
        if (!slide.imagePrompt) return Promise.resolve(undefined);
        
        if (imageSource === 'ai') {
          return geminiService.generateSlideImage(slide.imagePrompt);
        } else {
          return geminiService.findFreeImage(slide.imagePrompt);
        }
      });
      const imageUrls = await Promise.all(imagePromises);

      const presentationWithImages = {
        ...currentPresentation,
        slides: currentPresentation.slides.map((slide, index) => ({
          ...slide,
          imageUrl: imageUrls[index] || slide.imageUrl,
        })),
      };
      setPresentation(presentationWithImages);
    } catch (error) {
      console.error("Failed to process images:", error);
      alert("An error occurred while processing images. Please check the console for details.");
    } finally {
      setLoading(prev => ({ ...prev, isGeneratingImages: false }));
    }
  }, [imageSource]);

  const handleGenerate = async () => {
    setLoading(prev => ({ ...prev, isGeneratingStructure: true }));
    try {
      const generatedPresentation = await geminiService.generatePresentationStructure(
        lessonText, title, gradeLevel, subject
      );
      setPresentation(generatedPresentation);
      await handleGenerateImages(generatedPresentation);
    } catch (error) {
      console.error("Failed to generate presentation:", error);
      alert("An error occurred while generating the presentation. Please check the console for details.");
    } finally {
      setLoading(prev => ({ ...prev, isGeneratingStructure: false }));
    }
  };

  const handleRegenerateImages = () => {
    if (presentation && presentation.slides.length > 0 && presentation.slides[0].id !== '1') {
        handleGenerateImages(presentation);
    } else {
        alert("Please generate a presentation first.");
    }
  };
  
  const handleDownload = async () => {
      setLoading(prev => ({ ...prev, isDownloading: true }));
      try {
        await downloadPptx(presentation);
      } catch (error) {
          console.error("Failed to download presentation:", error);
          alert("An error occurred while downloading the presentation.");
      } finally {
          setLoading(prev => ({ ...prev, isDownloading: false }));
      }
  };

  const handleNarrate = async (slideId: string, text: string): Promise<string | undefined> => {
    setLoading(prev => ({ ...prev, isGeneratingNarration: { ...prev.isGeneratingNarration, [slideId]: true } }));
    try {
      const audioData = await geminiService.generateNarration(text);
      setPresentation(prev => ({
        ...prev,
        slides: prev.slides.map(s => s.id === slideId ? { ...s, narrationUrl: audioData } : s)
      }));
      return audioData;
    } catch (error) {
      console.error("Failed to generate narration:", error);
      alert("Failed to generate narration.");
    } finally {
      setLoading(prev => ({ ...prev, isGeneratingNarration: { ...prev.isGeneratingNarration, [slideId]: false } }));
    }
  };

  const handleSaveProject = () => {
    try {
      localStorage.setItem('savedPresentation', JSON.stringify(presentation));
      alert('Project saved!');
    } catch (error) {
      console.error("Failed to save project:", error);
      alert('Could not save project. Local storage might be full.');
    }
  };

  const handleLoadProject = () => {
    try {
      const savedData = localStorage.getItem('savedPresentation');
      if (savedData) {
        const loadedPresentation = JSON.parse(savedData);
        setPresentation(loadedPresentation);
        alert('Project loaded!');
      } else {
        alert('No saved project found.');
      }
    } catch (error) {
      console.error("Failed to load project:", error);
      alert('Could not load project. The saved data might be corrupted.');
    }
  };

  return (
    <div className="relative min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-4 sm:p-6 lg:p-8">
      <header className="text-center mb-8">
        <div className="absolute top-4 right-4 flex items-center space-x-2 z-10">
            <button 
              onClick={() => setShowInstructions(true)}
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white focus:outline-none"
              title="Instructions"
              aria-label="Show instructions"
            >
              <QuestionMarkCircleIcon className="w-7 h-7" />
            </button>
            <button 
              onClick={() => setShowAbout(true)}
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white focus:outline-none"
              title="About"
              aria-label="Show about information"
            >
              <UserCircleIcon className="w-7 h-7" />
            </button>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-green-500">
          AI Presentation Generator
        </h1>
        <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">
          Turn any lesson into a stunning presentation in seconds.
        </p>
      </header>
      <main className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto h-[80vh]">
        <InputForm
          lessonText={lessonText}
          setLessonText={setLessonText}
          title={title}
          setTitle={setTitle}
          gradeLevel={gradeLevel}
          setGradeLevel={setGradeLevel}
          subject={subject}
          setSubject={setSubject}
          imageSource={imageSource}
          setImageSource={setImageSource}
          onGenerate={handleGenerate}
          onRegenerateImages={handleRegenerateImages}
          loading={loading}
          hasPresentation={presentation !== EMPTY_PRESENTATION}
        />
        <PresentationPreview 
          presentation={presentation}
          setPresentation={setPresentation}
          loading={loading} 
          onDownload={handleDownload}
          onSlideshow={(index) => { setSlideshowIndex(index); setShowSlideshow(true); }}
          onNarrate={handleNarrate}
          onSave={handleSaveProject}
          onLoad={handleLoadProject}
        />
      </main>

      <footer className="text-center pt-8">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          © 2025 iamtr3b. All Rights Reserved.
        </p>
      </footer>

      {showSlideshow && (
        <SlideshowModal
          presentation={presentation}
          currentSlideIndex={slideshowIndex}
          onClose={() => setShowSlideshow(false)}
          onNavigate={setSlideshowIndex}
        />
      )}
      
      {showInstructions && (
        <InfoModal title="How to Use" onClose={() => setShowInstructions(false)}>
          <ol className="list-decimal list-inside space-y-3 text-gray-600 dark:text-gray-300">
            <li><strong>Enter Lesson Details:</strong> Fill in the optional fields for Title, Grade Level, and Subject to give your presentation context.</li>
            <li><strong>Choose Image Source:</strong> Select "Internet Search" for fast, relevant images (requires an internet connection to view) or "AI Generated" for unique, embedded images (slower to create).</li>
            <li><strong>Paste Your Content:</strong> Copy and paste your full lesson plan or any text into the main content area.</li>
            <li><strong>Generate Slides:</strong> Click the "Generate Slides" button. The AI will read your text and create a structured presentation with titles, bullet points, and image prompts.</li>
            <li><strong>Review and Edit:</strong> The generated slides will appear in the preview panel. You can click on any slide to view it and edit the text directly.</li>
            <li><strong>Download:</strong> Once you're happy with the result, click the "Download .pptx" button to save your presentation.</li>
          </ol>
        </InfoModal>
      )}

      {showAbout && (
        <InfoModal title="About the Creator" onClose={() => setShowAbout(false)}>
          <div className="text-gray-700 dark:text-gray-300 space-y-4">
            <div>
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white">Melbhert A. Boiser</h4>
              <p>SST-I (Secondary School Teacher I)</p>
            </div>
            <div>
              <h5 className="font-semibold text-gray-900 dark:text-white">School Information</h5>
              <p>Camambugan National High School</p>
              <p className="text-sm text-gray-500">Ubay, Bohol, Philippines</p>
            </div>
            <div>
              <h5 className="font-semibold text-gray-900 dark:text-white">Educational Background</h5>
              <p>Silliman University</p>
              <p className="text-sm text-gray-500">Dumaguete City, Negros Oriental, Philippines</p>
            </div>
          </div>
        </InfoModal>
      )}

    </div>
  );
}

export default App;