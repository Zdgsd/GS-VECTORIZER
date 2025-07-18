"use client";

import { useEffect, useReducer, useState, useCallback } from "react";
import { AppHeader } from "@/components/app-header";
import { SettingsPanel } from "@/components/settings-panel";
import { PreviewPanel } from "@/components/preview-panel";
import { ExportPanel } from "@/components/export-panel";
import type { OptimizeVectorizationSettingsOutput } from "@/ai/flows/optimize-vectorization-settings";
import { generateVectorizedImage } from "./actions";
import { useToast } from "@/hooks/use-toast";
import { debounce } from "lodash-es";

// State and Reducer
interface State {
  uploadedImage: string | null;
  imageDescription: string;
  imageFileName: string;
  vectorizedSvg: string | null;
  isVectorizing: boolean;
  settings: OptimizeVectorizationSettingsOutput;
}

const initialState: State = {
  uploadedImage: null,
  imageDescription: "",
  imageFileName: "",
  vectorizedSvg: null,
  isVectorizing: false,
  settings: {
    colorPaletteSize: 32,
    detailThreshold: 1.2,
    smoothing: 0.8,
    despeckleRadius: 2,
  },
};

type Action =
  | { type: "SET_IMAGE"; payload: { dataUri: string; fileName: string } }
  | { type: "SET_DESCRIPTION"; payload: string }
  | { type: "UPDATE_SETTINGS"; payload: Partial<OptimizeVectorizationSettingsOutput> }
  | { type: "RESET_IMAGE" }
  | { type: "SET_VECTORIZING"; payload: boolean }
  | { type: "SET_VECTORIZED_SVG"; payload: string | null };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_IMAGE":
      return {
        ...state,
        uploadedImage: action.payload.dataUri,
        imageFileName: action.payload.fileName,
        vectorizedSvg: null,
        isVectorizing: false,
      };
    case "SET_DESCRIPTION":
      return { ...state, imageDescription: action.payload };
    case "UPDATE_SETTINGS":
      return { ...state, settings: { ...state.settings, ...action.payload } };
    case "RESET_IMAGE":
      return { 
        ...initialState
      };
    case "SET_VECTORIZING":
      return { ...state, isVectorizing: action.payload };
    case "SET_VECTORIZED_SVG":
      return { ...state, vectorizedSvg: action.payload, isVectorizing: false };
    default:
      return state;
  }
}

export default function Home() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { toast } = useToast();

  const handleFileChange = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUri = e.target?.result as string;
      dispatch({ type: "SET_IMAGE", payload: { dataUri, fileName: file.name } });
    };
    reader.readAsDataURL(file);
  };
  
  const debouncedVectorize = useCallback(
    debounce(async (settings: OptimizeVectorizationSettingsOutput, uploadedImage: string) => {
      dispatch({ type: "SET_VECTORIZING", payload: true });
      const result = await generateVectorizedImage({
        ...settings,
        imageDataUri: uploadedImage,
      });

      if (result.error) {
        toast({
          title: "Vectorization Failed",
          description: result.error,
          variant: "destructive",
        });
        dispatch({ type: "SET_VECTORIZING", payload: false });
      } else {
        dispatch({ type: "SET_VECTORIZED_SVG", payload: result.svg });
        toast({
          title: "Vectorization Complete",
          description: "The preview has been updated.",
          className: 'bg-accent text-accent-foreground'
        });
      }
    }, 1000), 
  [toast]);

  useEffect(() => {
    if (state.uploadedImage) {
      debouncedVectorize(state.settings, state.uploadedImage);
    }
    // Cleanup on unmount
    return () => debouncedVectorize.cancel();
  }, [state.settings, state.uploadedImage, debouncedVectorize]);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <AppHeader />
      <main className="flex-1 w-full max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 xl:gap-6 p-4 md:p-6">
        <div className="lg:col-span-3">
          <SettingsPanel
            settings={state.settings}
            dispatch={dispatch}
            imageDescription={state.imageDescription}
            uploadedImage={state.uploadedImage}
            isDisabled={!state.uploadedImage || state.isVectorizing}
          />
        </div>
        <div className="lg:col-span-6">
          <PreviewPanel
            originalImage={state.uploadedImage}
            vectorizedSvg={state.vectorizedSvg}
            isVectorizing={state.isVectorizing}
            onFileChange={handleFileChange}
            onReset={() => dispatch({ type: 'RESET_IMAGE' })}
          />
        </div>
        <div className="lg:col-span-3">
          <ExportPanel 
            isDisabled={!state.uploadedImage || !state.vectorizedSvg}
            imageFileName={state.imageFileName}
            svgContent={state.vectorizedSvg}
          />
        </div>
      </main>
    </div>
  );
}
