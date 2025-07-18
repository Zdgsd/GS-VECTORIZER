"use client";

import { useEffect, useReducer, useCallback, useState } from "react";
import { trace } from "potrace";
import { AppHeader } from "@/components/app-header";
import { SettingsPanel } from "@/components/settings-panel";
import { PreviewPanel } from "@/components/preview-panel";
import { ExportPanel } from "@/components/export-panel";
import { useToast } from "@/hooks/use-toast";
import { AnimatePresence, motion } from 'framer-motion';

// State and Reducer
interface Settings {
  turnPolicy: 'black' | 'white' | 'left' | 'right' | 'minority' | 'majority';
  turdSize: number;
  alphaMax: number;
  optCurve: boolean;
  optTolerance: number;
  threshold: number | 'auto';
  blackOnWhite: boolean;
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
    turnPolicy: 'minority',
    turdSize: 2,
    alphaMax: 1,
    optCurve: true,
    optTolerance: 0.2,
    threshold: 128,
    blackOnWhite: true,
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

    setTimeout(() => {
        trace(state.uploadedImage!, state.settings, (err, svg) => {
            if (err) {
                 console.error("Vectorization failed:", err);
                toast({
                  title: "Vectorization Failed",
                  description: err instanceof Error ? err.message : "An unknown error occurred.",
                  variant: "destructive",
                });
                dispatch({ type: "SET_VECTORIZED_SVG", payload: null });
                return;
            }
            dispatch({ type: "SET_VECTORIZED_SVG", payload: svg });
            toast({
                title: "Vectorization Complete",
                description: "The preview has been updated.",
                className: 'bg-accent text-accent-foreground'
            });
        });
    }, 50);

  }, [state.uploadedImage, state.settings, toast]);


  // Automatically vectorize when settings change, but not on initial image upload.
  useEffect(() => {
    if (state.uploadedImage && state.vectorizedSvg) {
      handleVectorize();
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
