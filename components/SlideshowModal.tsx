
import React from 'react';
import { Presentation } from '../types';
import { XIcon, ChevronLeftIcon, ChevronRightIcon } from './icons';

interface SlideshowModalProps {
  presentation: Presentation;
  currentSlideIndex: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export const SlideshowModal: React.FC<SlideshowModalProps> = ({
  presentation,
  currentSlideIndex,
  onClose,
  onNavigate,
}) => {
  const isTitleSlide = currentSlideIndex === -1;
  const slide = isTitleSlide ? null : presentation.slides[currentSlideIndex];
  const totalSlides = presentation.slides.length;

  const handlePrev = () => {
    if (currentSlideIndex > -1) {
      onNavigate(currentSlideIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentSlideIndex < totalSlides - 1) {
      onNavigate(currentSlideIndex + 1);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50">
      <div className="relative w-full h-full bg-gray-900 flex flex-col items-center justify-center p-4">
        {/* Close Button */}
        <button onClick={onClose} className="absolute top-4 right-4 text-white hover:text-gray-300 z-50">
          <XIcon className="w-8 h-8" />
        </button>
        
        {/* Slide Content */}
        <div className="w-full h-full max-w-6xl max-h-[80vh] flex items-center justify-center">
        {isTitleSlide ? (
          <div className="text-white text-center">
            <h1 className="text-6xl font-bold">{presentation.titleSlide.title}</h1>
            <p className="text-3xl mt-4">{presentation.titleSlide.subject} | {presentation.titleSlide.gradeLevel}</p>
          </div>
        ) : slide ? (
          <div className="w-full h-full grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-white dark:bg-gray-800 rounded-lg p-8">
            <div className="text-gray-800 dark:text-white">
              <h2 className="text-4xl font-bold mb-6">{slide.title}</h2>
              <ul className="space-y-4">
                {slide.content.map((point, i) => (
                  <li key={i} className="text-2xl list-disc list-inside">{point}</li>
                ))}
              </ul>
            </div>
            <div className="flex items-center justify-center bg-gray-200 dark:bg-gray-700 rounded-md h-full">
              {slide.imageUrl ? (
                <img src={slide.imageUrl} alt={slide.title} className="max-w-full max-h-full object-contain rounded-md" />
              ) : (
                <div className="text-gray-500">No image</div>
              )}
            </div>
          </div>
        ) : null}
        </div>


        {/* Navigation */}
        <div className="absolute bottom-4 flex items-center justify-between w-full max-w-6xl px-4">
            <button
                onClick={handlePrev}
                disabled={currentSlideIndex <= -1}
                className="p-2 rounded-full bg-white/20 hover:bg-white/40 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <ChevronLeftIcon className="w-8 h-8" />
            </button>
            <div className="text-white text-lg">{currentSlideIndex + 2} / {totalSlides + 1}</div>
            <button
                onClick={handleNext}
                disabled={currentSlideIndex >= totalSlides - 1}
                className="p-2 rounded-full bg-white/20 hover:bg-white/40 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <ChevronRightIcon className="w-8 h-8" />
            </button>
        </div>
      </div>
    </div>
  );
};
