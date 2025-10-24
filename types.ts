
export interface TitleSlide {
  title: string;
  subject: string;
  gradeLevel: string;
}

export interface Slide {
  id: string;
  title: string;
  content: string[];
  imagePrompt: string;
  imageUrl?: string;
  narrationUrl?: string;
}

export interface Presentation {
  titleSlide: TitleSlide;
  slides: Slide[];
}

export interface LoadingState {
  isGeneratingStructure: boolean;
  isGeneratingImages: boolean;
  isGeneratingNarration: { [key: string]: boolean };
  isDownloading: boolean;
}
