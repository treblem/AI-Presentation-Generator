import pptxgen from "pptxgenjs";
import { Presentation } from '../types';

// Define the color palette and fonts based on the provided template
const BG_COLOR = 'E4E3E4';
const PRIMARY_RED = 'E11717';
const TEXT_DARK = '363636'; // A dark grey for text for better readability
const FONT_TITLE = 'Arial Black';
const FONT_BODY = 'Arial';

export const downloadPptx = async (presentation: Presentation): Promise<void> => {
  const pptx = new pptxgen();
  pptx.layout = 'LAYOUT_16x9'; // Set a standard 16:9 layout

  // --- Title Slide ---
  const titleSlide = pptx.addSlide();
  titleSlide.background = { color: BG_COLOR };
  // Red header bar, as seen in the template
  titleSlide.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: '100%', h: 0.4, fill: { color: PRIMARY_RED } });

  // Main Title
  titleSlide.addText(presentation.titleSlide.title, {
    x: 0.5,
    y: 2.0,
    w: '90%',
    h: 1.5,
    fontSize: 48,
    fontFace: FONT_TITLE,
    color: TEXT_DARK,
    align: 'center',
    bold: true,
  });

  // Subtitle
  titleSlide.addText(`${presentation.titleSlide.subject} | ${presentation.titleSlide.gradeLevel}`, {
    x: 0.5,
    y: 3.5,
    w: '90%',
    h: 1,
    fontSize: 24,
    fontFace: FONT_BODY,
    color: TEXT_DARK,
    align: 'center',
  });

  // Decorative line from the template
  titleSlide.addShape(pptx.shapes.RECTANGLE, { x: '45%', y: 4.5, w: '10%', h: 0.05, fill: { color: PRIMARY_RED } });

  // --- Content Slides ---
  for (const slideData of presentation.slides) {
    const slide = pptx.addSlide();
    slide.background = { color: BG_COLOR };
    // Add the consistent red header bar
    slide.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: '100%', h: 0.4, fill: { color: PRIMARY_RED } });

    // Slide Title
    slide.addText(slideData.title, {
      x: 0.5,
      y: 0.5,
      w: '90%',
      h: 0.75,
      fontSize: 32,
      fontFace: FONT_TITLE,
      color: TEXT_DARK,
      bold: true,
    });

    const contentText = slideData.content.map(point => ({
        text: point,
        options: { bullet: true, indentLevel: 0, fontFace: FONT_BODY, fontSize: 16, color: TEXT_DARK }
    }));

    const contentOpts: pptxgen.TextPropsOptions = {
        x: 0.5,
        y: 1.5,
        w: 4.8,
        h: 3.5,
    };

    if (slideData.imageUrl) {
        const imageOptions: pptxgen.ImageProps = { x: 5.5, y: 1.5, w: 4, h: 3.5, sizing: { type: 'contain', w: 4, h: 3.5 } };
        
        if (slideData.imageUrl.startsWith('data:')) {
            // Handle base64 data URI for AI-generated images
            imageOptions.data = slideData.imageUrl;
        } else {
            // Handle URL for internet images
            imageOptions.path = slideData.imageUrl;
        }
        
        slide.addImage(imageOptions);
        slide.addText(contentText, contentOpts);
    } else {
        // Full-width text layout if no image is present
        contentOpts.w = '90%';
        slide.addText(contentText, contentOpts);
    }
  }
  
  // --- Thank You Slide ---
  const thankYouSlide = pptx.addSlide();
  thankYouSlide.background = { color: BG_COLOR };
  thankYouSlide.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: '100%', h: 0.4, fill: { color: PRIMARY_RED } });
  thankYouSlide.addText("Thank You!", {
    x: 0,
    y: 0,
    w: '100%',
    h: '100%',
    align: 'center',
    valign: 'middle',
    fontSize: 48,
    fontFace: FONT_TITLE,
    color: TEXT_DARK
  });

  await pptx.writeFile({ fileName: `${presentation.titleSlide.title}.pptx` });
};