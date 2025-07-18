"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

interface ExportPanelProps {
  isDisabled: boolean;
  imageFileName: string;
}

export function ExportPanel({ isDisabled, imageFileName }: ExportPanelProps) {
  
  const handleDownload = () => {
    if (isDisabled) return;

    const svgContent = `
<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
  <rect width="100" height="100" fill="#29ABE2" />
  <text x="50" y="55" font-family="Inter, sans-serif" font-size="12" fill="white" text-anchor="middle">Vectorized!</text>
</svg>
    `.trim();

    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const baseName = imageFileName.split('.').slice(0, -1).join('.');
    a.download = `${baseName || 'vector'}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Export</CardTitle>
        <CardDescription>Download your vectorized image.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <Label>Formats</Label>
          <div className="flex items-center space-x-2">
            <Checkbox id="svg" defaultChecked disabled={isDisabled}/>
            <label htmlFor="svg" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              SVG
            </label>
          </div>
           <div className="flex items-center space-x-2 text-muted-foreground/50">
            <Checkbox id="pdf" disabled />
            <label htmlFor="pdf" className="text-sm font-medium leading-none">
              PDF (coming soon)
            </label>
          </div>
           <div className="flex items-center space-x-2 text-muted-foreground/50">
            <Checkbox id="eps" disabled />
            <label htmlFor="eps" className="text-sm font-medium leading-none">
              EPS (coming soon)
            </label>
          </div>
           <div className="flex items-center space-x-2 text-muted-foreground/50">
            <Checkbox id="dxf" disabled />
            <label htmlFor="dxf" className="text-sm font-medium leading-none">
              DXF (coming soon)
            </label>
          </div>
        </div>

        <Button onClick={handleDownload} disabled={isDisabled} className="w-full">
          <Download className="mr-2 h-4 w-4" />
          Download SVG
        </Button>
      </CardContent>
    </Card>
  );
}
