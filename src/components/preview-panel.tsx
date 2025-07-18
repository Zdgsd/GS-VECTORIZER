"use client";

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageUploader } from '@/components/image-uploader';
import { Button } from '@/components/ui/button';
import { Loader2, X } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

interface PreviewPanelProps {
  originalImage: string | null;
  vectorizedSvg: string | null;
  isVectorizing: boolean;
  onFileChange: (file: File) => void;
  onReset: () => void;
}

export function PreviewPanel({
  originalImage,
  vectorizedSvg,
  isVectorizing,
  onFileChange,
  onReset
}: PreviewPanelProps) {
  if (!originalImage) {
    return (
      <Card className="h-full">
        <CardContent className="p-0 h-full">
          <ImageUploader onFileChange={onFileChange} className="h-full" />
        </CardContent>
      </Card>
    );
  }

  const vectorizedDataUri = vectorizedSvg ? `data:image/svg+xml;base64,${btoa(vectorizedSvg)}` : null;

  return (
    <div className="flex flex-col gap-6 h-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
        <Card className="overflow-hidden relative group">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Original</CardTitle>
          </CardHeader>
          <CardContent className="p-2 aspect-square">
            <Image
              src={originalImage}
              alt="Original image"
              width={500}
              height={500}
              className="object-contain w-full h-full"
              data-ai-hint="original photo"
            />
             <Button size="icon" variant="destructive" className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity" onClick={onReset}>
              <X className="w-4 h-4" />
              <span className="sr-only">Remove image</span>
            </Button>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Vector Preview</CardTitle>
            {isVectorizing && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
          </CardHeader>
          <CardContent className="p-2 aspect-square">
            {isVectorizing && !vectorizedDataUri && <Skeleton className="w-full h-full" />}
            {vectorizedDataUri && (
              <Image
                src={vectorizedDataUri}
                alt="Vectorized preview"
                width={500}
                height={500}
                className="object-contain w-full h-full"
                data-ai-hint="vector art"
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
