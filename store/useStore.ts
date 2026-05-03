import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AnalysisResponse, ExtractedReportData } from "@/lib/api";

interface AppState {
  extractedData: ExtractedReportData | null;
  setExtractedData: (data: ExtractedReportData | null) => void;
  analysisResult: AnalysisResponse | null;
  setAnalysisResult: (result: AnalysisResponse | null) => void;
  clinicalInputs: Record<string, string | number | boolean> | null;
  setClinicalInputs: (inputs: Record<string, string | number | boolean> | null) => void;
  reportUrl: string | null;
  setReportUrl: (url: string | null) => void;
  documentUrls: string[];
  addDocumentUrl: (url: string) => void;
  customProfilePhoto: string | null;
  setCustomProfilePhoto: (url: string | null) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      extractedData: null,
      setExtractedData: (data) => set({ extractedData: data }),
      analysisResult: null,
      setAnalysisResult: (result) => set({ analysisResult: result }),
      clinicalInputs: null,
      setClinicalInputs: (inputs) => set({ clinicalInputs: inputs }),
      reportUrl: null,
      setReportUrl: (url) => set({ reportUrl: url }),
      documentUrls: [],
      addDocumentUrl: (url) => set((state) => ({ documentUrls: [...state.documentUrls, url] })),
      customProfilePhoto: null,
      setCustomProfilePhoto: (url) => set({ customProfilePhoto: url }),
    }),
    {
      name: "health-ai-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        extractedData: state.extractedData,
        analysisResult: state.analysisResult,
        clinicalInputs: state.clinicalInputs,
        reportUrl: state.reportUrl,
        documentUrls: state.documentUrls,
        customProfilePhoto: state.customProfilePhoto,
      }),
    }
  )
);
