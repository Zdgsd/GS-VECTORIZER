"use client";

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageUploader } from '@/components/image-uploader';
import { Button } from '@/components/ui/button';
import { Loader2, X, Compare } from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"


interface PreviewPanelProps {
  originalImage: string | null;
  vectorizedSvg: string | null;
  isVectorizing: boolean;
  onFileChange: (file: File) => void;
  onReset: () => void;
}

const MotionCard = motion(Card);

export function PreviewPanel({
  originalImage,
  vectorizedSvg,
  isVectorizing,
  onFileChange,
  onReset
}: PreviewPanelProps) {

  if (!originalImage) {
    return (
      <AnimatePresence>
         <MotionCard 
            className="h-full"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
        >
            <CardContent className="p-0 h-full">
            <ImageUploader onFileChange={onFileChange} className="h-full" />
            </CardContent>
        </MotionCard>
      </AnimatePresence>
    );
  }

  const vectorizedDataUri = vectorizedSvg ? `data:image/svg+xml;utf8,${encodeURIComponent(vectorizedSvg)}` : null;

  return (
    <div className="flex flex-col gap-6 h-full">
      <Tabs defaultValue="side-by-side" className="w-full">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="side-by-side">Side-by-Side</TabsTrigger>
            <TabsTrigger value="original">Original</TabsTrigger>
            <TabsTrigger value="vector">Vector</TabsTrigger>
          </TabsList>
           <Button size="icon" variant="ghost" className="text-muted-foreground" onClick={onReset}>
              <X className="w-4 h-4" />
              <span className="sr-only">Remove image</span>
            </Button>
        </div>
        <TabsContent value="side-by-side">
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
                </CardContent>
                </Card>
                <Card className="overflow-hidden">
                <CardHeader className="flex-row items-center justify-between">
                    <CardTitle className="text-base">Vector Preview</CardTitle>
                    {isVectorizing && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                </CardHeader>
                <CardContent className="p-2 aspect-square bg-white">
                    {isVectorizing && !vectorizedDataUri && <Skeleton className="w-full h-full" />}
                    {vectorizedDataUri && (
                    <Image
                        src={vectorizedDataUri}
                        alt="Vectorized preview"
                        width={500}
                        height={500}
                        className="object-contain w-full h-full"
                        unoptimized
                        data-ai-hint="vector art"
                    />
                    )}
                    {!vectorizedDataUri && !isVectorizing && (
                         <div className="flex items-center justify-center h-full text-muted-foreground">
                            <p>Adjust settings to generate preview</p>
                        </div>
                    )}
                </CardContent>
                </Card>
            </div>
        </TabsContent>
         <TabsContent value="original">
            <Card className="overflow-hidden relative group">
                <CardContent className="p-2 aspect-square">
                    <Image
                        src={originalImage}
                        alt="Original image"
                        width={1000}
                        height={1000}
                        className="object-contain w-full h-full"
                        data-ai-hint="original photo"
                    />
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="vector">
            <Card className="overflow-hidden bg-white">
                <CardContent className="p-2 aspect-square">
                    {isVectorizing && !vectorizedDataUri && <Skeleton className="w-full h-full" />}
                    {vectorizedDataUri && (
                    <Image
                        src={vectorizedDataUri}
                        alt="Vectorized preview"
                        width={1000}
                        height={1000}
                        className="object-contain w-full h-full"
                        unoptimized
                        data-ai-hint="vector art"
                    />
                    )}
                     {!vectorizedDataUri && !isVectorizing && (
                         <div className="flex items-center justify-center h-full text-muted-foreground">
                            <p>Vector preview will appear here</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
