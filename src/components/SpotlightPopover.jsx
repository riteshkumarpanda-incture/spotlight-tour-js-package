import React, { useEffect, useRef, useState } from 'react';
import { useSpotlight } from '../context/SpotlightContext';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';

export const SpotlightPopover = ({ targetRect, placement, step }) => {
  const { steps, activeStepIndex, nextStep, prevStep, stopTour } = useSpotlight();
  const popoverRef = useRef(null);
  const [coords, setCoords] = useState({ top: 0, left: 0, transform: '' });

  const totalSteps = steps.length;
  const currentStepNum = (activeStepIndex ?? 0) + 1;
  const isFirstStep = activeStepIndex === 0;
  const isLastStep = activeStepIndex === totalSteps - 1;

  // Calculate positioning coordinates and dynamic arrow position based on placement
  useEffect(() => {
    const offset = 14; // spacing between element highlight and popover
    let top = 0;
    let left = 0;
    let transform = '';

    // Calculate window relative coords
    switch (placement) {
      case 'top':
        top = targetRect.top - offset;
        left = targetRect.left + targetRect.width / 2;
        transform = 'translate(-50%, -100%)';
        break;
      case 'bottom':
        top = targetRect.bottom + offset;
        left = targetRect.left + targetRect.width / 2;
        transform = 'translate(-50%, 0)';
        break;
      case 'left':
        top = targetRect.top + targetRect.height / 2;
        left = targetRect.left - offset;
        transform = 'translate(-100%, -50%)';
        break;
      case 'right':
        top = targetRect.top + targetRect.height / 2;
        left = targetRect.right + offset;
        transform = 'translate(0, -50%)';
        break;
    }

    setCoords({ top, left, transform });
  }, [targetRect, placement]);

  // Accessibility keyboard support
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        nextStep();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevStep();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        stopTour();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextStep, prevStep, stopTour]);

  const progressPercentage = (currentStepNum / totalSteps) * 100;

  return (
    <div
      ref={popoverRef}
      style={{
        position: 'fixed',
        top: coords.top,
        left: coords.left,
        transform: coords.transform,
        zIndex: 10005,
      }}
      className="bg-slate-900/95 border border-slate-800 text-slate-100 rounded-2xl w-[320px] shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-md p-5 flex flex-col gap-4 animate-slide-up pointer-events-auto transition-all duration-300 ease-out"
    >
      {/* Arrow Pointer */}
      <div
        className={`absolute w-3 h-3 bg-slate-900 border-t border-l border-slate-800 transition-all duration-300 ${
          placement === 'top'
            ? 'bottom-0 left-1/2 -translate-x-1/2 translate-y-1.5 rotate-225'
            : placement === 'bottom'
            ? 'top-0 left-1/2 -translate-x-1/2 -translate-y-1.5 rotate-45'
            : placement === 'left'
            ? 'right-0 top-1/2 translate-x-1.5 -translate-y-1/2 rotate-135'
            : 'left-0 top-1/2 -translate-x-1.5 -translate-y-1/2 rotate-315'
        }`}
        style={{
          transform:
            placement === 'top'
              ? 'rotate(225deg) translateY(-50%)'
              : placement === 'bottom'
              ? 'rotate(45deg) translateY(-50%)'
              : placement === 'left'
              ? 'rotate(135deg) translateY(-50%)'
              : 'rotate(-45deg) translateY(-50%)',
          transformOrigin: 'center',
        }}
      />

      {/* Progress & Header */}
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest font-mono">
          Step {currentStepNum} of {totalSteps}
        </span>
        <button
          onClick={stopTour}
          title="Skip Tour"
          className="text-slate-400 hover:text-slate-200 transition p-1 hover:bg-slate-850 rounded"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Title & Description */}
      <div className="space-y-1">
        <h4 className="font-bold text-slate-100 text-base leading-tight">
          {step.title}
        </h4>
        <p className="text-slate-400 text-xs leading-relaxed">
          {step.description}
        </p>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-800/80 rounded-full h-1">
        <div
          className="bg-gradient-to-r from-indigo-500 to-purple-500 h-1 rounded-full transition-all duration-300"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-1">
        {/* Left Side: Back Button */}
        {!isFirstStep ? (
          <button
            onClick={prevStep}
            className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-850 px-2.5 py-1.5 rounded-lg border border-slate-800 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
        ) : (
          <div /> // placeholder for alignment
        )}

        {/* Right Side: Next/Finish Button */}
        <button
          onClick={nextStep}
          className="flex items-center gap-1.5 text-[11px] font-bold text-white bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 px-3.5 py-1.5 rounded-lg transition shadow-lg shadow-indigo-600/15"
        >
          {isLastStep ? 'Finish' : 'Next'}
          {!isLastStep && <ArrowRight className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
};
