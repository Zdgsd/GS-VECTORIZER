// Vectorize image flow.

'use server';

/**
 * @fileOverview An AI agent that vectorizes an image based on provided settings.
 *
 * - vectorizeImage - A function that handles the image vectorization process.
 * - VectorizeImageInput - The input type for the vectorizeImage function.
 * - VectorizeImageOutput - The return type for the vectorizeImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VectorizeImageInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A photo of the image to be vectorized, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  colorPaletteSize: z
    .number()
    .int()
    .min(1)
    .max(256)
    .describe('The color palette size (1-256).'),
  detailThreshold: z
    .number()
    .describe('The detail threshold for vectorization.'),
  smoothing: z.number().describe('The smoothing value for Bezier curves.'),
  despeckleRadius: z
    .number()
    .int()
    .min(0)
    .describe('The despeckle radius in pixels.'),
});
export type VectorizeImageInput = z.infer<typeof VectorizeImageInputSchema>;

const VectorizeImageOutputSchema = z.object({
  svg: z.string().describe('The vectorized image in SVG format as a string.'),
});
export type VectorizeImageOutput = z.infer<typeof VectorizeImageOutputSchema>;

export async function vectorizeImage(
  input: VectorizeImageInput
): Promise<VectorizeImageOutput> {
  return vectorizeImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'vectorizeImagePrompt',
  input: {schema: VectorizeImageInputSchema},
  output: {schema: VectorizeImageOutputSchema},
  prompt: `You are an expert in image vectorization. Your task is to convert the
given raster image into a vector SVG format. You MUST use the provided settings
to control the vectorization process.

Analyze the image and apply the following parameters to generate the SVG:

- Color Palette Size: {{{colorPaletteSize}}}
- Detail Threshold: {{{detailThreshold}}}
- Smoothing: {{{smoothing}}}
- Despeckle Radius: {{{despeckleRadius}}}

Image to vectorize: {{media url=imageDataUri}}

Please provide ONLY the raw SVG content in the output. Do not wrap it in JSON
or any other format. The output should be a single string containing the SVG.
`,
  config: {
    // This is a creative task, so a higher temperature is appropriate.
    temperature: 0.7,
  }
});

const vectorizeImageFlow = ai.defineFlow(
  {
    name: 'vectorizeImageFlow',
    inputSchema: VectorizeImageInputSchema,
    outputSchema: VectorizeImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
