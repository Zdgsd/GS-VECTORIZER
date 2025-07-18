"use client";

import { useReducer } from "react";
import { AppHeader } from "@/components/app-header";
import { SettingsPanel } from "@/components/settings-panel";
import { PreviewPanel } from "@/components/preview-panel";
import { ExportPanel } from "@/components/export-panel";
import type { OptimizeVectorizationSettingsOutput } from "@/ai/flows/optimize-vectorization-settings";

// State and Reducer
interface State {
  uploadedImage: string | null;
  imageDescription: string;
  imageFileName: string;
  settings: OptimizeVectorizationSettingsOutput;
}

const initialState: State = {
  uploadedImage: null,
  imageDescription: "",
  imageFileName: "",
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
  | { type: "RESET_IMAGE" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_IMAGE":
      return {
        ...state,
        uploadedImage: action.payload.dataUri,
        imageFileName: action.payload.fileName,
      };
    case "SET_DESCRIPTION":
      return { ...state, imageDescription: action.payload };
    case "UPDATE_SETTINGS":
      return { ...state, settings: { ...state.settings, ...action.payload } };
    case "RESET_IMAGE":
      return { 
        ...state, 
        uploadedImage: null, 
        imageFileName: '', 
        imageDescription: '' 
      };
    default:
      return state;
  }
}

export default function Home() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const handleFileChange = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUri = e.target?.result as string;
      dispatch({ type: "SET_IMAGE", payload: { dataUri, fileName: file.name } });
    };
    reader.readAsDataURL(file);
  };
  
  const vectorizedImageStyle = {
    filter: `contrast(${1 + state.settings.detailThreshold * 0.2}) saturate(0) brightness(${1 - (state.settings.colorPaletteSize-1)/510})`,
  };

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
            isDisabled={!state.uploadedImage}
          />
        </div>
        <div className="lg:col-span-6">
          <PreviewPanel
            originalImage={state.uploadedImage}
            vectorizedImage={state.uploadedImage}
            vectorizedStyle={vectorizedImageStyle}
            onFileChange={handleFileChange}
            onReset={() => dispatch({ type: 'RESET_IMAGE' })}
          />
        </div>
        <div className="lg:col-span-3">
          <ExportPanel 
            isDisabled={!state.uploadedImage}
            imageFileName={state.imageFileName}
          />
        </div>
      </main>
    </div>
  );
}
