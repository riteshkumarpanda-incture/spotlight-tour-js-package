import React, { createContext, useContext, useState, useEffect } from 'react';

const SpotlightContext = createContext(undefined);

const LOCAL_STORAGE_KEY = 'spotlight-tour-steps';

export const SpotlightProvider = ({ children, initialSteps = [], onNavigate }) => {
  const [mode, setMode] = useState('inactive');
  const [steps, setSteps] = useState(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.sort((a, b) => a.order - b.order);
        }
      } catch (e) {
        console.error('Failed to parse saved steps', e);
      }
    }
    return [...initialSteps].sort((a, b) => a.order - b.order);
  });
  const [activeStepIndex, setActiveStepIndex] = useState(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const [activeSelectedElement, setActiveSelectedElement] = useState(null);

  // Sync steps to localStorage when they change
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(steps));
  }, [steps]);

  // Handle programmatic route transitions during the tour
  useEffect(() => {
    if (mode === 'user' && activeStepIndex !== null) {
      const activeStep = steps[activeStepIndex];
      if (activeStep && activeStep.route && onNavigate) {
        onNavigate(activeStep.route);
      }
    }
  }, [activeStepIndex, mode, steps, onNavigate]);

  const startDevMode = () => {
    setMode('dev');
    setActiveStepIndex(null);
    setIsSelecting(false);
  };

  const stopDevMode = () => {
    setMode('inactive');
    setIsSelecting(false);
    setActiveSelectedElement(null);
  };

  const startSelecting = () => {
    setIsSelecting(true);
  };

  const stopSelecting = () => {
    setIsSelecting(false);
  };

  const startTour = () => {
    if (steps.length === 0) {
      alert('No tour steps configured. Toggle Developer Mode to add some steps first!');
      return;
    }
    setMode('user');
    setActiveStepIndex(0);
  };

  const stopTour = () => {
    setMode('inactive');
    setActiveStepIndex(null);
  };

  const nextStep = () => {
    if (activeStepIndex !== null && activeStepIndex < steps.length - 1) {
      setActiveStepIndex(activeStepIndex + 1);
    } else {
      stopTour();
    }
  };

  const prevStep = () => {
    if (activeStepIndex !== null && activeStepIndex > 0) {
      setActiveStepIndex(activeStepIndex - 1);
    }
  };

  const addStep = (newStepData) => {
    const nextOrder = steps.length > 0 ? Math.max(...steps.map(s => s.order)) + 1 : 1;
    const newStep = {
      ...newStepData,
      id: `step-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      order: nextOrder,
    };
    
    setSteps(prev => [...prev, newStep].sort((a, b) => a.order - b.order));
  };

  const removeStep = (id) => {
    setSteps(prev => {
      const filtered = prev.filter(s => s.id !== id);
      // Re-index orders
      return filtered.map((s, idx) => ({ ...s, order: idx + 1 }));
    });
  };

  const updateStepOrder = (id, newOrder) => {
    setSteps(prev => {
      const updated = prev.map(s => {
        if (s.id === id) return { ...s, order: newOrder };
        return s;
      });
      return updated.sort((a, b) => a.order - b.order);
    });
  };

  const exportSteps = () => {
    return JSON.stringify(steps, null, 2);
  };

  const importSteps = (stepsJson) => {
    try {
      const parsed = JSON.parse(stepsJson);
      if (Array.isArray(parsed)) {
        // Validate keys
        const isValid = parsed.every(
          s =>
            typeof s.selector === 'string' &&
            typeof s.title === 'string' &&
            typeof s.description === 'string' &&
            ['top', 'bottom', 'left', 'right'].includes(s.placement)
        );
        if (isValid) {
          const formatted = parsed.map((s, idx) => ({
            id: s.id || `step-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 4)}`,
            selector: s.selector,
            title: s.title,
            description: s.description,
            placement: s.placement,
            order: typeof s.order === 'number' ? s.order : idx + 1,
          }));
          setSteps(formatted.sort((a, b) => a.order - b.order));
          return true;
        }
      }
    } catch (e) {
      console.error('Failed to import steps', e);
    }
    return false;
  };

  return (
    <SpotlightContext.Provider
      value={{
        mode,
        steps,
        activeStepIndex,
        isSelecting,
        activeSelectedElement,
        setMode,
        setSteps,
        startDevMode,
        stopDevMode,
        startSelecting,
        stopSelecting,
        startTour,
        stopTour,
        nextStep,
        prevStep,
        addStep,
        removeStep,
        updateStepOrder,
        exportSteps,
        importSteps,
      }}
    >
      {children}
    </SpotlightContext.Provider>
  );
};

export const useSpotlight = () => {
  const context = useContext(SpotlightContext);
  if (!context) {
    throw new Error('useSpotlight must be used within a SpotlightProvider');
  }
  return context;
};
