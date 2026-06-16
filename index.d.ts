import * as React from 'react';

export interface SpotlightStep {
  id: string;
  selector: string;
  title: string;
  description: string;
  placement: 'top' | 'bottom' | 'left' | 'right';
  order: number;
  route?: string;
}

export interface SpotlightContextType {
  mode: 'inactive' | 'dev' | 'user';
  steps: SpotlightStep[];
  activeStepIndex: number | null;
  isSelecting: boolean;
  activeSelectedElement: Element | null;
  setMode: (mode: 'inactive' | 'dev' | 'user') => void;
  setSteps: React.Dispatch<React.SetStateAction<SpotlightStep[]>>;
  startDevMode: () => void;
  stopDevMode: () => void;
  startSelecting: () => void;
  stopSelecting: () => void;
  startTour: () => void;
  stopTour: () => void;
  nextStep: () => void;
  prevStep: () => void;
  addStep: (step: Omit<SpotlightStep, 'id' | 'order'>) => void;
  removeStep: (id: string) => void;
  updateStepOrder: (id: string, newOrder: number) => void;
  exportSteps: () => string;
  importSteps: (json: string) => boolean;
}

export interface SpotlightProviderProps {
  children: React.ReactNode;
  initialSteps?: Partial<SpotlightStep>[];
  onNavigate?: (route: string) => void;
}

export const SpotlightProvider: React.FC<SpotlightProviderProps>;
export function useSpotlight(): SpotlightContextType;

export const DeveloperToolbar: React.FC;
export const ElementSelector: React.FC;
export const SpotlightOverlay: React.FC;

export function generateSelector(element: HTMLElement): string;
