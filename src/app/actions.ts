'use server';

import { optimizeVectorizationSettings } from '@/ai/flows/optimize-vectorization-settings';
import { vectorizeImage } from '@/ai/flows/vectorize-image-flow';
import { z } from 'zod';

const OptimizeInputSchema = z.object({
  imageDataUri: z.string().min(1, { message: 'Image data is required.'}),
  imageDescription: z.string().min(1, { message: 'Image description is required.' }),
});

export type OptimizeFormState = {
    data: {
        colorPaletteSize: number;
        detailThreshold: number;
        smoothing: number;
        despeckleRadius: number;
    } | null;
    error: string | null;
    message: string;
};


export async function getAIOptimizedSettings(
  prevState: OptimizeFormState,
  formData: FormData
): Promise<OptimizeFormState> {
  const rawData = {
    imageDataUri: formData.get('imageDataUri'),
    imageDescription: formData.get('imageDescription'),
  };

  const validation = OptimizeInputSchema.safeParse(rawData);

  if (!validation.success) {
    const errorString = validation.error.errors.map(e => e.message).join(' ');
    return { data: null, error: errorString, message: "Validation failed." };
  }

  try {
    const result = await optimizeVectorizationSettings(validation.data);
    return { data: result, error: null, message: "AI optimization successful!" };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { data: null, error: errorMessage, message: "AI optimization failed." };
  }
}

const VectorizeInputSchema = z.object({
  imageDataUri: z.string().min(1, { message: 'Image data is required.' }),
  colorPaletteSize: z.coerce.number(),
  detailThreshold: z.coerce.number(),
  smoothing: z.coerce.number(),
  despeckleRadius: z.coerce.number(),
});

export async function generateVectorizedImage(
  input: z.infer<typeof VectorizeInputSchema>
): Promise<{ svg: string | null; error: string | null }> {
  
  const validation = VectorizeInputSchema.safeParse(input);
  if (!validation.success) {
    return { svg: null, error: validation.error.errors.map(e => e.message).join(' ') };
  }

  try {
    const result = await vectorizeImage(validation.data);
    return { svg: result.svg, error: null };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { svg: null, error: errorMessage };
  }
}
