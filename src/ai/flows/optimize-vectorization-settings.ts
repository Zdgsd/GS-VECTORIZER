// Optimize vectorization settings flow.

'use server';

/**
 * @fileOverview An AI agent that suggests optimal vectorization settings based on the image content.
 *
 * - optimizeVectorizationSettings - A function that suggests optimal vectorization settings.
 * - OptimizeVectorizationSettingsInput - The input type for the optimizeVectorizationSettings function.
 * - OptimizeVectorizationSettingsOutput - The return type for the optimizeVectorizationSettings function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OptimizeVectorizationSettingsInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A photo of the image to be vectorized, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  imageDescription: z
    .string()
    .describe('A description of the image to be vectorized.'),
});
export type OptimizeVectorizationSettingsInput = z.infer<
  typeof OptimizeVectorizationSettingsInputSchema
>;

const OptimizeVectorizationSettingsOutputSchema = z.object({
  colorPaletteSize: z
    .number()
    .int()
    .min(1)
    .max(256)
    .describe('The suggested color palette size (1-256).'),
  detailThreshold: z
    .number()
    .describe('The suggested detail threshold for vectorization.'),
  smoothing: z
    .number()
    .describe('The suggested smoothing value for Bezier curves.'),
  despeckleRadius: z
    .number()
    .int()
    .min(0)
    .describe('The suggested despeckle radius in pixels.'),
});
export type OptimizeVectorizationSettingsOutput = z.infer<
  typeof OptimizeVectorizationSettingsOutputSchema
>;

export async function optimizeVectorizationSettings(
  input: OptimizeVectorizationSettingsInput
): Promise<OptimizeVectorizationSettingsOutput> {
  return optimizeVectorizationSettingsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'optimizeVectorizationSettingsPrompt',
  input: {schema: OptimizeVectorizationSettingsInputSchema},
  output: {schema: OptimizeVectorizationSettingsOutputSchema},
  prompt: `You are an expert in image vectorization. You will suggest optimal
settings for vectorizing an image based on its content.

Analyze the following image and its description, and suggest values for the
following parameters:

- colorPaletteSize: The number of colors to use in the vectorized image. For
  images with many subtle color variations, a larger palette size is
  recommended. For simpler images, a smaller palette size is sufficient.
- detailThreshold: The level of detail to preserve in the vectorized image. A
  higher threshold will preserve more detail, but may also result in a more
  complex vector image. A lower threshold will simplify the image, but may
  lose some detail.
- smoothing: The amount of smoothing to apply to the Bezier curves in the
  vectorized image. Higher smoothing values will result in smoother curves,
  but may also reduce the sharpness of the image.
- despeckleRadius: The radius of the despeckle filter to apply to the image
  before vectorization. A larger radius will remove more speckles, but may
also blur the image.

Description: {{{imageDescription}}}
Image: {{media url=imageDataUri}}

Please provide the output in JSON format.
`,
});

const optimizeVectorizationSettingsFlow = ai.defineFlow(
  {
    name: 'optimizeVectorizationSettingsFlow',
    inputSchema: OptimizeVectorizationSettingsInputSchema,
    outputSchema: OptimizeVectorizationSettingsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
