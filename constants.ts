import { Presentation } from './types';

export const EMPTY_PRESENTATION: Presentation = {
  titleSlide: { title: 'Your Lesson Title', subject: 'Subject', gradeLevel: 'Grade Level' },
  slides: [
    { id: '1', title: 'Welcome!', content: ['Paste your lesson content on the left and click "Generate" to begin.'], imagePrompt: '' },
    { id: '2', title: 'AI-Powered Slides', content: ['The AI will summarize your text into key points.'], imagePrompt: '' },
    { id: '3', title: 'AI-Generated Images', content: ['Unique images will be created for each content slide.'], imagePrompt: '' },
  ],
};
