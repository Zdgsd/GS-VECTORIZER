"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { RefreshCw, Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

interface Settings {
  turnPolicy: 'black' | 'white' | 'left' | 'right' | 'minority' | 'majority';
  turdSize: number;
  alphaMax: number;
  optCurve: boolean;
  optTolerance: number;
  threshold: number | 'auto';
  blackOnWhite: boolean;
}

type Dispatcher = React.Dispatch<{
  type: "UPDATE_SETTINGS";
  payload: any;
}>;

interface SettingsPanelProps {
  settings: Settings;
  dispatch: Dispatcher;
  isDisabled: boolean;
  onVectorize: () => void;
}

export function SettingsPanel({
  settings,
  dispatch,
  isDisabled,
  onVectorize
}: SettingsPanelProps) {

  const handleThresholdChange = (value: number) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: { threshold: value === -1 ? 'auto' : value } });
  };
  
  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Vectorize Settings</CardTitle>
        <CardDescription>Tweak parameters for the best result.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 flex-1 overflow-y-auto">
        <Accordion type="single" collapsible defaultValue="main-settings" className="w-full">
            <AccordionItem value="main-settings">
                <AccordionTrigger>Main Controls</AccordionTrigger>
                <AccordionContent className="space-y-6 pt-4">
                    <div>
                        <Label>Threshold: {settings.threshold}</Label>
                        <Slider
                            min={-1} max={255} step={1}
                            value={[settings.threshold === 'auto' ? -1 : settings.threshold]}
                            onValueChange={([value]) => handleThresholdChange(value)}
                            disabled={isDisabled}
                        />
                        <p className="text-xs text-muted-foreground mt-1">Adjust the brightness threshold. 'auto' is -1.</p>
                    </div>
                    <div className="flex items-center justify-between">
                        <Label htmlFor="blackOnWhite">Black on White</Label>
                        <Switch
                            id="blackOnWhite"
                            checked={settings.blackOnWhite}
                            onCheckedChange={(checked) => dispatch({ type: 'UPDATE_SETTINGS', payload: { blackOnWhite: checked } })}
                            disabled={isDisabled}
                        />
                    </div>
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="advanced-controls">
                <AccordionTrigger>Advanced Controls</AccordionTrigger>
                <AccordionContent className="space-y-6 pt-4">
                    <div>
                        <Label>Turn Policy</Label>
                        <Select
                            value={settings.turnPolicy}
                            onValueChange={(value: Settings['turnPolicy']) => dispatch({ type: 'UPDATE_SETTINGS', payload: { turnPolicy: value }})}
                            disabled={isDisabled}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select a policy" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="black">Black</SelectItem>
                                <SelectItem value="white">White</SelectItem>
                                <SelectItem value="left">Left</SelectItem>
                                <SelectItem value="right">Right</SelectItem>
                                <SelectItem value="minority">Minority</SelectItem>
                                <SelectItem value="majority">Majority</SelectItem>
                            </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground mt-1">How to resolve ambiguities in path decomposition.</p>
                    </div>

                    <div>
                        <Label>Turd Size: {settings.turdSize}px</Label>
                         <Slider
                            min={0} max={10} step={1}
                            value={[settings.turdSize]}
                            onValueChange={([value]) => dispatch({ type: 'UPDATE_SETTINGS', payload: { turdSize: value } })}
                            disabled={isDisabled}
                        />
                         <p className="text-xs text-muted-foreground mt-1">Suppress speckles of this size.</p>
                    </div>

                    <div>
                        <Label>AlphaMax: {settings.alphaMax.toFixed(2)}</Label>
                         <Slider
                            min={0} max={2} step={0.05}
                            value={[settings.alphaMax]}
                            onValueChange={([value]) => dispatch({ type: 'UPDATE_SETTINGS', payload: { alphaMax: value } })}
                            disabled={isDisabled}
                        />
                        <p className="text-xs text-muted-foreground mt-1">Corner threshold parameter.</p>
                    </div>

                    <div className="flex items-center justify-between">
                        <Label htmlFor="optCurve">Optimize Curves</Label>
                        <Switch
                            id="optCurve"
                            checked={settings.optCurve}
                            onCheckedChange={(checked) => dispatch({ type: 'UPDATE_SETTINGS', payload: { optCurve: checked } })}
                            disabled={isDisabled}
                        />
                    </div>
                    
                    {settings.optCurve && (
                        <div>
                            <Label>Optimization Tolerance: {settings.optTolerance.toFixed(2)}</Label>
                            <Slider
                                min={0} max={2} step={0.05}
                                value={[settings.optTolerance]}
                                onValueChange={([value]) => dispatch({ type: 'UPDATE_SETTINGS', payload: { optTolerance: value } })}
                                disabled={isDisabled || !settings.optCurve}
                            />
                            <p className="text-xs text-muted-foreground mt-1">Curve optimization tolerance.</p>
                        </div>
                    )}
                </AccordionContent>
            </AccordionItem>
        </Accordion>
      </CardContent>
       <CardFooter>
        <Button onClick={onVectorize} disabled={isDisabled} className="w-full">
            {isDisabled ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
                <RefreshCw className="mr-2 h-4 w-4" />
            )}
            Vectorize
        </Button>
      </CardFooter>
    </Card>
  );
}
