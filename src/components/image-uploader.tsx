"use client";

import { useState, type DragEvent } from 'react';
import { UploadCloud } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImageUploaderProps {
  onFileChange: (file: File) => void;
  className?: string;
}

export function ImageUploader({ onFileChange, className }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      onFileChange(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onFileChange(file);
    }
  };

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={cn(
        'relative w-full h-full border-2 border-dashed rounded-lg transition-colors duration-200 flex flex-col justify-center items-center text-center p-8',
        isDragging ? 'border-primary bg-primary/10' : 'border-border bg-card',
        className
      )}
    >
      <input
        type="file"
        id="file-upload"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        onChange={handleFileSelect}
        accept="image/jpeg,image/png,image/gif,image/bmp,image/tiff,image/webp"
      />
      <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center justify-center gap-4">
        <UploadCloud className="w-12 h-12 text-muted-foreground" />
        <p className="text-muted-foreground font-semibold">
          Drag & Drop your image here
        </p>
        <p className="text-sm text-muted-foreground">or click to browse</p>
        <p className="text-xs text-muted-foreground mt-2">
          Supports: JPG, PNG, GIF, WEBP...
        </p>
      </label>
    </div>
  );
}
