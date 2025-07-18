"use client";

import type { Settings } from '@/app/page';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { RefreshCw, Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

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

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Vectorize Settings</CardTitle>
        <CardDescription>Tweak parameters for the best result.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 flex-1 overflow-y-auto pr-3">
        <Accordion type="multiple" defaultValue={["color-settings", "tracing-settings"]} className="w-full">
            <AccordionItem value="color-settings">
                <AccordionTrigger>Color Settings</AccordionTrigger>
                <AccordionContent className="space-y-6 pt-4">
                    <div>
                        <Label>Number of Colors: {settings.colors}</Label>
                        <Slider
                            min={2} max={128} step={1}
                            value={[settings.colors]}
                            onValueChange={([value]) => dispatch({ type: 'UPDATE_SETTINGS', payload: { colors: value } })}
                            disabled={isDisabled}
                        />
                        <p className="text-xs text-muted-foreground mt-1">Controls the color palette size.</p>
                    </div>
                     <div>
                        <Label>Color Sampling</Label>
                        <Select
                            value={String(settings.colorSampling)}
                            onValueChange={(value) => dispatch({ type: 'UPDATE_SETTINGS', payload: { colorSampling: Number(value) as Settings['colorSampling'] }})}
                            disabled={isDisabled}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select a mode" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="0">Random</SelectItem>
                                <SelectItem value="1">Deterministic</SelectItem>
                                <SelectItem value="2">Off</SelectItem>
                            </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground mt-1">Method for creating the palette.</p>
                    </div>
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="tracing-settings">
                <AccordionTrigger>Tracing &amp; Output</AccordionTrigger>
                <AccordionContent className="space-y-6 pt-4">
                    <div>
                        <Label>Despeckle: {settings.turdSize}px</Label>
                         <Slider
                            min={0} max={20} step={1}
                            value={[settings.turdSize]}
                            onValueChange={([value]) => dispatch({ type: 'UPDATE_SETTINGS', payload: { turdSize: value } })}
                            disabled={isDisabled}
                        />
                         <p className="text-xs text-muted-foreground mt-1">Suppress speckles smaller than this size.</p>
                    </div>
                     <div>
                        <Label>Path Simplification: {settings.pathomit}</Label>
                         <Slider
                            min={0} max={20} step={1}
                            value={[settings.pathomit]}
                            onValueChange={([value]) => dispatch({ type: 'UPDATE_SETTINGS', payload: { pathomit: value } })}
                            disabled={isDisabled}
                        />
                         <p className="text-xs text-muted-foreground mt-1">Higher values simplify the path.</p>
                    </div>
                    <div>
                        <Label>Line Threshold: {settings.ltres.toFixed(2)}</Label>
                        <Slider
                            min={0.1} max={5} step={0.1}
                            value={[settings.ltres]}
                            onValueChange={([value]) => dispatch({ type: 'UPDATE_SETTINGS', payload: { ltres: value } })}
                            disabled={isDisabled}
                        />
                        <p className="text-xs text-muted-foreground mt-1">Error threshold for straight lines.</p>
                    </div>
                    <div>
                        <Label>Quadratic Threshold: {settings.qtres.toFixed(2)}</Label>
                        <Slider
                            min={0.1} max={5} step={0.1}
                            value={[settings.qtres]}
                            onValueChange={([value]) => dispatch({ type: 'UPDATE_SETTINGS', payload: { qtres: value } })}
                            disabled={isDisabled}
                        />
                        <p className="text-xs text-muted-foreground mt-1">Error threshold for quadratic splines.</p>
                    </div>
                     <div>
                        <Label>Rounding: {settings.roundcoords}</Label>
                         <Slider
                            min={0} max={5} step={1}
                            value={[settings.roundcoords]}
                            onValueChange={([value]) => dispatch({ type: 'UPDATE_SETTINGS', payload: { roundcoords: value } })}
                            disabled={isDisabled}
                        />
                         <p className="text-xs text-muted-foreground mt-1">Rounds coordinates to N decimal places.</p>
                    </div>

                    <div className="flex items-center justify-between">
                        <Label htmlFor="linefilter">Line Filter</Label>
                        <Switch
                            id="linefilter"
                            checked={settings.linefilter}
                            onCheckedChange={(checked) => dispatch({ type: 'UPDATE_SETTINGS', payload: { linefilter: checked } })}
                            disabled={isDisabled}
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <Label htmlFor="viewbox">Add Viewbox</Label>
                        <Switch
                            id="viewbox"
                            checked={settings.viewbox}
                            onCheckedChange={(checked) => dispatch({ type: 'UPDATE_SETTINGS', payload: { viewbox: checked } })}
                            disabled={isDisabled}
                        />
                    </div>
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
