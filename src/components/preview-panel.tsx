"use client";

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageUploader } from '@/components/image-uploader';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface PreviewPanelProps {
  originalImage: string | null;
  vectorizedImage: string | null;
  vectorizedStyle: React.CSSProperties;
  onFileChange: (file: File) => void;
  onReset: () => void;
}

export function PreviewPanel({
  originalImage,
  vectorizedImage,
  vectorizedStyle,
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
          <CardHeader>
            <CardTitle className="text-base">Vector Preview</CardTitle>
          </CardHeader>
          <CardContent className="p-2 aspect-square">
            {vectorizedImage && (
              <Image
                src={vectorizedImage}
                alt="Vectorized preview"
                width={500}
                height={500}
                className="object-contain w-full h-full"
                style={vectorizedStyle}
                data-ai-hint="vector art"
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
