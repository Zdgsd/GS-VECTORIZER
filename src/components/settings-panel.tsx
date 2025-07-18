"use client";

import { useEffect, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { getAIOptimizedSettings, OptimizeFormState } from '@/app/actions';
import type { OptimizeVectorizationSettingsOutput } from '@/ai/flows/optimize-vectorization-settings';
import { Sparkles, Loader2 } from 'lucide-react';
import { useToast } from "@/hooks/use-toast"

type Dispatcher = React.Dispatch<{
  type: "UPDATE_SETTINGS" | "SET_DESCRIPTION";
  payload: any;
}>;

interface SettingsPanelProps {
  settings: OptimizeVectorizationSettingsOutput;
  dispatch: Dispatcher;
  imageDescription: string;
  uploadedImage: string | null;
  isDisabled: boolean;
}

const initialState: OptimizeFormState = {
  data: null,
  error: null,
  message: ""
};

function SubmitButton({ isDisabled }: { isDisabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending || isDisabled} className="w-full">
      {pending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Sparkles className="mr-2 h-4 w-4" />
      )}
      AI Optimize
    </Button>
  );
}


export function SettingsPanel({
  settings,
  dispatch,
  imageDescription,
  uploadedImage,
  isDisabled
}: SettingsPanelProps) {
  const { toast } = useToast();
  const [state, formAction] = useActionState(getAIOptimizedSettings, initialState);
  
  useEffect(() => {
    if (state.data) {
      dispatch({ type: 'UPDATE_SETTINGS', payload: state.data });
      toast({
        title: "Success",
        description: state.message,
        className: 'bg-accent text-accent-foreground'
      });
    }
    if (state.error) {
      toast({
        title: "Error",
        description: state.error,
        variant: "destructive",
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Vectorize Settings</CardTitle>
        <CardDescription>Tweak parameters for the best result.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Accordion type="single" collapsible defaultValue="ai-optimization" className="w-full">
            <AccordionItem value="ai-optimization">
                <AccordionTrigger disabled={!uploadedImage}>AI Optimization</AccordionTrigger>
                <AccordionContent>
                    <form action={formAction} className="space-y-4">
                        <input type="hidden" name="imageDataUri" value={uploadedImage || ''} />
                        <div>
                            <Label htmlFor="description">Image Description</Label>
                            <Input
                                id="description"
                                name="imageDescription"
                                placeholder="e.g., 'A logo for a coffee shop'"
                                value={imageDescription}
                                onChange={(e) => dispatch({ type: 'SET_DESCRIPTION', payload: e.target.value })}
                                disabled={isDisabled || !uploadedImage}
                            />
                            <p className="text-xs text-muted-foreground mt-1">Describe the image for better AI suggestions.</p>
                        </div>
                        <SubmitButton isDisabled={isDisabled || !imageDescription || !uploadedImage} />
                    </form>
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="advanced-controls">
                <AccordionTrigger disabled={!uploadedImage}>Advanced Controls</AccordionTrigger>
                <AccordionContent className="space-y-6 pt-4">
                    <div>
                        <Label htmlFor="color-palette">Color Palette Size: {settings.colorPaletteSize}</Label>
                        <Slider
                            id="color-palette"
                            min={1} max={256} step={1}
                            value={[settings.colorPaletteSize]}
                            onValueChange={([value]) => dispatch({ type: 'UPDATE_SETTINGS', payload: { colorPaletteSize: value } })}
                            disabled={isDisabled}
                        />
                    </div>
                    <div>
                        <Label htmlFor="detail-threshold">Detail Threshold: {settings.detailThreshold.toFixed(2)}</Label>
                         <Slider
                            id="detail-threshold"
                            min={0} max={5} step={0.05}
                            value={[settings.detailThreshold]}
                            onValueChange={([value]) => dispatch({ type: 'UPDATE_SETTINGS', payload: { detailThreshold: value } })}
                            disabled={isDisabled}
                        />
                    </div>
                    <div>
                        <Label htmlFor="smoothing">Smoothing: {settings.smoothing.toFixed(2)}</Label>
                         <Slider
                            id="smoothing"
                            min={0} max={2} step={0.05}
                            value={[settings.smoothing]}
                            onValueChange={([value]) => dispatch({ type: 'UPDATE_SETTINGS', payload: { smoothing: value } })}
                            disabled={isDisabled}
                        />
                    </div>
                     <div>
                        <Label htmlFor="despeckle">Despeckle Radius: {settings.despeckleRadius}px</Label>
                         <Slider
                            id="despeckle"
                            min={0} max={10} step={1}
                            value={[settings.despeckleRadius]}
                            onValueChange={([value]) => dispatch({ type: 'UPDATE_SETTINGS', payload: { despeckleRadius: value } })}
                            disabled={isDisabled}
                        />
                    </div>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}
