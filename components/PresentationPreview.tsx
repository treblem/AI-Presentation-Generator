import React, { useState, useEffect, useRef } from 'react';
import { Presentation, Slide, LoadingState } from '../types';
import { PlayIcon, SlideshowIcon, DownloadIcon, SaveIcon, FolderOpenIcon } from './icons';
import { decodeAudioData } from '../utils/fileUtils';
import { decode } from '../utils/fileUtils';

interface PresentationPreviewProps {
    presentation: Presentation;
    setPresentation: React.Dispatch<React.SetStateAction<Presentation>>;
    loading: LoadingState;
    onDownload: () => void;
    onSlideshow: (startIndex: number) => void;
    onNarrate: (slideId: string, text: string) => Promise<string | undefined>;
    onSave: () => void;
    onLoad: () => void;
}

const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

const SlideItem: React.FC<{
    slide: Slide | { id: string; title: string };
    index: number;
    isActive: boolean;
    onClick: () => void;
}> = ({ slide, index, isActive, onClick }) => {
    return (
        <div
            onClick={onClick}
            className={`p-3 cursor-pointer rounded-lg border-2 ${isActive ? 'bg-blue-100 border-blue-500 dark:bg-blue-900' : 'bg-gray-50 border-gray-200 hover:bg-gray-100 dark:bg-gray-700 dark:border-gray-600 dark:hover:bg-gray-600'}`}
        >
            <p className="font-semibold text-sm text-gray-800 dark:text-white truncate">
                {index === -1 ? 'T' : index + 1}. {slide.title}
            </p>
        </div>
    );
};

export const PresentationPreview: React.FC<PresentationPreviewProps> = ({
    presentation, setPresentation, loading, onDownload, onSlideshow, onNarrate, onSave, onLoad
}) => {
    const [selectedSlideIndex, setSelectedSlideIndex] = useState(-1); // -1 for title slide
    const [audioSource, setAudioSource] = useState<AudioBufferSourceNode | null>(null);
    const audioPlayingFor = useRef<string | null>(null);

    useEffect(() => {
        setSelectedSlideIndex(-1);
    }, [presentation.titleSlide.title]);
    
    const handleSlideTextChange = (slideId: string, contentIndex: number, newText: string) => {
        const newSlides = presentation.slides.map(slide => {
            if (slide.id === slideId) {
                const newContent = [...slide.content];
                newContent[contentIndex] = newText;
                return { ...slide, content: newContent };
            }
            return slide;
        });
        setPresentation(prev => ({ ...prev, slides: newSlides }));
    };

    const handleSlideTitleChange = (slideId: string, newTitle: string) => {
        const newSlides = presentation.slides.map(slide => {
          if (slide.id === slideId) {
            return { ...slide, title: newTitle };
          }
          return slide;
        });
        setPresentation(prev => ({ ...prev, slides: newSlides }));
    };
    
    const playNarration = async (slide: Slide) => {
        if (audioSource && audioPlayingFor.current === slide.id) {
            audioSource.stop();
            setAudioSource(null);
            audioPlayingFor.current = null;
            return;
        }

        let audioData = slide.narrationUrl;
        if (!audioData) {
            const textToNarrate = `${slide.title}. ${slide.content.join(' ')}`;
            audioData = await onNarrate(slide.id, textToNarrate);
        }

        if (audioData) {
            try {
                const decodedData = decode(audioData);
                const audioBuffer = await decodeAudioData(decodedData, audioContext, 24000, 1);
                const source = audioContext.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(audioContext.destination);
                source.onended = () => {
                    setAudioSource(null);
                    audioPlayingFor.current = null;
                };
                source.start();
                setAudioSource(source);
                audioPlayingFor.current = slide.id;
            } catch (error) {
                console.error("Error playing audio:", error);
                alert("Could not play audio. The data might be corrupted.");
            }
        }
    };
    
    const selectedSlide = selectedSlideIndex === -1 ? null : presentation.slides[selectedSlideIndex];

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg h-full flex flex-col p-4 gap-4">
            {/* Header with actions */}
            <div className="flex-shrink-0 flex items-center justify-between pb-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Presentation Preview</h2>
                <div className="flex items-center space-x-2">
                    <button onClick={onSave} title="Save Project" className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300">
                        <SaveIcon className="w-6 h-6"/>
                    </button>
                    <button onClick={onLoad} title="Load Project" className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300">
                        <FolderOpenIcon className="w-6 h-6"/>
                    </button>
                    <button onClick={() => onSlideshow(selectedSlideIndex)} disabled={loading.isDownloading} className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 disabled:opacity-50">
                        <SlideshowIcon className="w-6 h-6" />
                    </button>
                    <button onClick={onDownload} disabled={loading.isDownloading} className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300">
                        <DownloadIcon className="w-5 h-5 mr-2" />
                        {loading.isDownloading ? 'Saving...' : 'Download .pptx'}
                    </button>
                </div>
            </div>

            <div className="flex-grow flex gap-4 overflow-hidden">
                {/* Slide Sorter */}
                <div className="w-1/4 flex-shrink-0 overflow-y-auto pr-2 space-y-2">
                    <SlideItem
                        slide={{ id: 'title', title: presentation.titleSlide.title }}
                        index={-1}
                        isActive={selectedSlideIndex === -1}
                        onClick={() => setSelectedSlideIndex(-1)}
                    />
                    {presentation.slides.map((slide, index) => (
                        <SlideItem
                            key={slide.id}
                            slide={slide}
                            index={index}
                            isActive={index === selectedSlideIndex}
                            onClick={() => setSelectedSlideIndex(index)}
                        />
                    ))}
                </div>

                {/* Slide Viewer */}
                <div className="w-3/4 bg-gray-100 dark:bg-gray-900 rounded-lg p-4 flex items-center justify-center">
                    {selectedSlideIndex === -1 ? (
                        <div className="w-full aspect-video bg-gray-200 dark:bg-gray-700 shadow-lg rounded-md flex flex-col items-center justify-center p-8 text-center relative">
                            <div className="absolute top-0 left-0 w-full h-3 bg-red-500 rounded-t-md" style={{ backgroundColor: '#E11717' }}></div>
                             <h1 className="text-4xl font-extrabold text-gray-800 dark:text-white" style={{ fontFamily: 'Arial Black' }}>{presentation.titleSlide.title}</h1>
                            <p className="text-xl mt-4 text-gray-600 dark:text-gray-300" style={{ fontFamily: 'Arial' }}>{presentation.titleSlide.subject} | {presentation.titleSlide.gradeLevel}</p>
                             <div className="w-1/5 h-1 bg-red-500 mt-6" style={{ backgroundColor: '#E11717' }}></div>
                        </div>
                    ) : selectedSlide ? (
                        <div className="w-full aspect-video bg-gray-200 dark:bg-gray-700 shadow-lg rounded-md p-6 flex flex-col relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-3 bg-red-500" style={{ backgroundColor: '#E11717' }}></div>
                            <input
                                type="text"
                                value={selectedSlide.title}
                                onChange={(e) => handleSlideTitleChange(selectedSlide.id, e.target.value)}
                                className="text-2xl font-bold bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-blue-500 rounded-sm mb-4 p-1 text-gray-800 dark:text-white"
                                style={{ fontFamily: 'Arial Black' }}
                            />
                            <div className="flex-grow grid grid-cols-2 gap-4 overflow-hidden">
                                <div className="flex flex-col">
                                    <ul className="space-y-2 flex-grow overflow-y-auto pr-2">
                                        {selectedSlide.content.map((point, i) => (
                                            <li key={i} className="flex items-start">
                                                <span className="mr-2 text-gray-600 dark:text-gray-400 mt-1" style={{ fontFamily: 'Arial' }}>•</span>
                                                <textarea
                                                    value={point}
                                                    onChange={(e) => handleSlideTextChange(selectedSlide.id, i, e.target.value)}
                                                    className="w-full text-sm text-gray-700 dark:text-gray-300 bg-transparent resize-none border-none focus:outline-none focus:ring-1 focus:ring-blue-500 rounded-sm p-1 leading-tight"
                                                    rows={3}
                                                    style={{ fontFamily: 'Arial' }}
                                                />
                                            </li>
                                        ))}
                                    </ul>
                                    <button
                                        onClick={() => playNarration(selectedSlide)}
                                        disabled={loading.isGeneratingNarration[selectedSlide.id]}
                                        className="mt-4 mr-auto inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 disabled:bg-green-300"
                                    >
                                        <PlayIcon className="w-4 h-4 mr-2" />
                                        {loading.isGeneratingNarration[selectedSlide.id] ? 'Generating...' : audioPlayingFor.current === selectedSlide.id ? 'Stop' : 'Play Narration'}
                                    </button>
                                </div>
                                <div className="flex items-center justify-center bg-gray-300 dark:bg-gray-600 rounded-md h-full w-full overflow-hidden">
                                    {loading.isGeneratingImages ? (
                                        <div className="text-gray-500 dark:text-gray-400">Generating...</div>
                                    ) : selectedSlide.imageUrl ? (
                                        <img src={selectedSlide.imageUrl} alt={selectedSlide.title} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="text-gray-500 dark:text-gray-400 p-4 text-center">Image will appear here</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-gray-500 dark:text-gray-400">Select a slide to view</div>
                    )}
                </div>
            </div>
        </div>
    );
};
