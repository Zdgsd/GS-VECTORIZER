"use client";

import { useEffect, useReducer, useCallback } from "react";
import ImageTracer from 'imagetracerjs';
import { AppHeader } from "@/components/app-header";
import { SettingsPanel } from "@/components/settings-panel";
import { PreviewPanel } from "@/components/preview-panel";
import { ExportPanel } from "@/components/export-panel";
import { useToast } from "@/hooks/use-toast";
import { AnimatePresence, motion } from 'framer-motion';

// State and Reducer
export interface Settings {
  // Color quantization
  colors: number; // Number of colors
  colorSampling: 0 | 1 | 2; // 0: random, 1: deterministic, 2: off
  
  // Tracing options
  turdSize: number; // Suppress speckles of this size
  pathomit: number; // Path simplification
  ltres: number; // Line threshold
  qtres: number; // Quadratic threshold

  // SVG rendering
  viewbox: boolean; // Add a viewbox attribute to the SVG
  linefilter: boolean; // Filter to simplify straight lines
  scale: number; // Scale of the output SVG
  roundcoords: number; // Rounding coordinates to a certain decimal place
}

interface State {
  uploadedImage: string | null;
  imageFileName: string;
  vectorizedSvg: string | null;
  isVectorizing: boolean;
  settings: Settings;
}

const initialState: State = {
  uploadedImage: null,
  imageFileName: "",
  vectorizedSvg: null,
  isVectorizing: false,
  settings: {
    colors: 64,
    colorSampling: 1,
    turdSize: 2,
    pathomit: 4,
    ltres: 0.5,
    qtres: 0.5,
    viewbox: true,
    linefilter: false,
    scale: 1,
    roundcoords: 1,
  },
};

type Action =
  | { type: "SET_IMAGE"; payload: { dataUri: string; fileName: string } }
  | { type: "UPDATE_SETTINGS"; payload: Partial<Settings> }
  | { type: "RESET_IMAGE" }
  | { type: "START_VECTORIZATION" }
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
    case "UPDATE_SETTINGS":
      return { ...state, settings: { ...state.settings, ...action.payload } };
    case "RESET_IMAGE":
      return { 
        ...initialState
      };
    case "START_VECTORIZATION":
      return { ...state, isVectorizing: true };
    case "SET_VECTORIZED_SVG":
      return { ...state, vectorizedSvg: action.payload, isVectorizing: false };
    default:
      return state;
  }
}

const MotionDiv = motion.div;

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
  
  const handleVectorize = useCallback(() => {
    if (!state.uploadedImage) return;

    dispatch({ type: "START_VECTORIZATION" });

    // Use a small timeout to allow the UI to update to the loading state
    setTimeout(() => {
      try {
        const options = {
            ...state.settings,
            numberofcolors: state.settings.colors,
        };
        ImageTracer.imageToSVG(state.uploadedImage!, (svgString: string) => {
             dispatch({ type: "SET_VECTORIZED_SVG", payload: svgString });
             toast({
                title: "Vectorization Complete",
                description: "The preview has been updated.",
                className: 'bg-accent text-accent-foreground'
            });
        }, options);
      } catch (err) {
        console.error("Vectorization failed:", err);
        toast({
            title: "Vectorization Failed",
            description: err instanceof Error ? err.message : "An unknown error occurred.",
            variant: "destructive",
        });
        dispatch({ type: "SET_VECTORIZED_SVG", payload: null });
      }
    }, 50);

  }, [state.uploadedImage, state.settings, toast]);


  // Automatically vectorize when settings change, but not on initial image upload.
  useEffect(() => {
    if (state.uploadedImage && state.vectorizedSvg) {
      const handler = setTimeout(() => handleVectorize(), 500); // Debounce
      return () => clearTimeout(handler);
    }
  }, [state.settings, state.uploadedImage, state.vectorizedSvg, handleVectorize]);

  // Automatically vectorize when a new image is uploaded
  useEffect(() => {
    if (state.uploadedImage) {
        handleVectorize();
    }
  }, [state.uploadedImage, handleVectorize]);


  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <AppHeader />
      <main className="flex-1 w-full max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 xl:gap-6 p-4 md:p-6">
        <AnimatePresence>
          {state.uploadedImage && (
            <MotionDiv
              className="lg:col-span-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <SettingsPanel
                settings={state.settings}
                dispatch={dispatch}
                isDisabled={state.isVectorizing}
                onVectorize={handleVectorize}
              />
            </MotionDiv>
          )}
        </AnimatePresence>
        
        <div className={state.uploadedImage ? "lg:col-span-6" : "lg:col-span-12"}>
          <PreviewPanel
            originalImage={state.uploadedImage}
            vectorizedSvg={state.vectorizedSvg}
            isVectorizing={state.isVectorizing}
            onFileChange={handleFileChange}
            onReset={() => dispatch({ type: 'RESET_IMAGE' })}
          />
        </div>

        <AnimatePresence>
          {state.uploadedImage && state.vectorizedSvg && (
            <MotionDiv
              className="lg:col-span-3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              <ExportPanel 
                isDisabled={!state.vectorizedSvg}
                imageFileName={state.imageFileName}
                svgContent={state.vectorizedSvg}
              />
            </MotionDiv>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
