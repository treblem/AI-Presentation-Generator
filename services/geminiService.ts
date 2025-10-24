import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Presentation } from '../types';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const presentationSchema = {
    type: Type.OBJECT,
    properties: {
        titleSlide: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                subject: { type: Type.STRING },
                gradeLevel: { type: Type.STRING },
            },
            required: ["title", "subject", "gradeLevel"]
        },
        slides: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING, description: "A short, engaging title for the slide." },
                    content: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: "An array of strings, where each string is a concise bullet point. Maximum 5 bullet points."
                    },
                    imagePrompt: { type: Type.STRING, description: "A simple, descriptive prompt for an AI image generator to create an educational illustration for this slide. E.g., 'A colorful classroom-style illustration of photosynthesis'." }
                },
                required: ["title", "content", "imagePrompt"]
            }
        }
    },
    required: ["titleSlide", "slides"]
};


export const generatePresentationStructure = async (
    lessonText: string,
    title: string,
    gradeLevel: string,
    subject: string
): Promise<Presentation> => {
    const prompt = `
        As an expert instructional designer, convert the following lesson content into a structured presentation.
        The user has provided the following metadata:
        - Lesson Title: ${title || 'Not provided'}
        - Grade Level: ${gradeLevel || 'Not specified'}
        - Subject: ${subject || 'Not specified'}

        Your task is to:
        1.  Summarize the lesson into a detailed presentation with a minimum of 10 content slides (excluding the main title slide). Structure the presentation logically: start with 'Learning Objectives', follow with several slides covering the main content in detail (break down complex topics into multiple slides), include a slide for 'Activities or Examples', and conclude with a 'Summary/Reflection' slide.
        2.  Structure the text into clear, concise bullet points suitable for PowerPoint slides. Limit each slide to a maximum of 5 bullet points.
        3.  Generate a simple, descriptive image prompt for each content slide that an AI image generator can use to create a thematic illustration.
        4.  Return the entire presentation as a single JSON object matching the provided schema.

        Lesson Content:
        ---
        ${lessonText}
        ---
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: presentationSchema,
        },
    });

    const jsonText = response.text.trim();
    const parsed = JSON.parse(jsonText) as Omit<Presentation, 'slides'> & { slides: Omit<Presentation['slides'][0], 'id'>[] };

    // Add unique IDs to each slide
    const presentationWithIds: Presentation = {
        ...parsed,
        slides: parsed.slides.map((slide, index) => ({
            ...slide,
            id: `${Date.now()}-${index}`
        }))
    };
    return presentationWithIds;
};

/**
 * Generates an image using the gemini-2.5-flash-image model.
 * @param prompt - The text prompt for the image.
 * @returns A base64 data URI of the generated image, or undefined if generation fails.
 */
export const generateSlideImage = async (prompt: string): Promise<string | undefined> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [{ text: prompt }] },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        const part = response.candidates?.[0]?.content?.parts?.[0];
        if (part?.inlineData) {
            const { data, mimeType } = part.inlineData;
            return `data:${mimeType};base64,${data}`;
        }
        console.warn('AI image generation did not return an image for prompt:', prompt);
        return undefined;
    } catch (error) {
        console.error(`Failed to generate AI image for prompt "${prompt}":`, error);
        return undefined;
    }
};

/**
 * Finds a free-to-use, topic-relevant image from the internet.
 * This service provides direct image links without redirects, making them compatible with pptxgenjs.
 * @param prompt - The search term for the image, based on the slide's topic.
 * @returns A URL to a free-to-use image.
 */
export const findFreeImage = async (prompt: string): Promise<string> => {
  // Use loremflickr.com to get a random, topic-relevant image.
  // This service provides direct image URLs, which avoids the redirect issues
  // seen with source.unsplash.com that can prevent images from loading in the final PPTX file.
  const keywords = prompt.split(' ').join(',');

  // Add a random number to the URL to prevent caching and get a different image each time.
  const cacheBuster = Date.now();
  const imageUrl = `https://loremflickr.com/800/600/${encodeURIComponent(keywords)}/all?random=${cacheBuster}`;
  return Promise.resolve(imageUrl);
};


export const generateNarration = async (text: string): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Read the following text clearly and engagingly: ${text}` }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
            },
        },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
        return base64Audio;
    }
    throw new Error("Failed to generate narration audio.");
};