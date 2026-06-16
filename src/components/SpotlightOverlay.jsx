import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useSpotlight } from '../context/SpotlightContext';
import { SpotlightPopover } from './SpotlightPopover';

export const SpotlightOverlay = () => {
  const { mode, steps, activeStepIndex, stopTour } = useSpotlight();
  const [targetRect, setTargetRect] = useState(null);
  const [targetElement, setTargetElement] = useState(null);
  const [, setScrollTrigger] = useState(0); // Trigger re-render on scroll
  const requestRef = useRef(null);
  const scrolledRef = useRef(null);

  const activeStep = activeStepIndex !== null ? steps[activeStepIndex] : null;

  // Track the target element and its position
  useEffect(() => {
    if (mode !== 'user' || !activeStep) {
      setTargetRect(null);
      setTargetElement(null);
      return;
    }

    let isCancelled = false;

    const updateRect = () => {
      if (isCancelled) return;
      const element = document.querySelector(activeStep.selector);
      if (element) {
        setTargetElement(element);
        const rect = element.getBoundingClientRect();
        
        // Scroll target into view once per step
        if (scrolledRef.current !== activeStep.id) {
          element.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
            inline: 'nearest',
          });
          scrolledRef.current = activeStep.id;
        }

        // Check if the rect has changed to avoid infinite state update loop
        setTargetRect((prev) => {
          if (
            prev &&
            prev.top === rect.top &&
            prev.left === rect.left &&
            prev.width === rect.width &&
            prev.height === rect.height
          ) {
            return prev;
          }
          return rect;
        });
      } else {
        setTargetRect(null);
        setTargetElement(null);
      }
    };

    // Continuous tracking loop via RAF to handle scrolling, transitions, and dynamic page loads
    const track = () => {
      updateRect();
      requestRef.current = requestAnimationFrame(track);
    };

    requestRef.current = requestAnimationFrame(track);

    return () => {
      isCancelled = true;
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [mode, activeStep, activeStepIndex]);

  // Bind scroll and resize listeners
  useEffect(() => {
    if (mode !== 'user') return;

    const handleUpdate = () => {
      setScrollTrigger((prev) => prev + 1);
    };

    window.addEventListener('scroll', handleUpdate, { passive: true });
    window.addEventListener('resize', handleUpdate, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleUpdate);
      window.removeEventListener('resize', handleUpdate);
    };
  }, [mode]);

  if (mode !== 'user' || !activeStep) return null;

  const padding = 6;
  const borderRadius = 8;

  // Viewport sizes
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // Fallback coords if element is not found
  const x = targetRect ? targetRect.left - padding : vw / 2;
  const y = targetRect ? targetRect.top - padding : vh / 2;
  const width = targetRect ? targetRect.width + padding * 2 : 0;
  const height = targetRect ? targetRect.height + padding * 2 : 0;

  return createPortal(
    <div className="fixed inset-0 z-[10000] font-sans overflow-hidden">
      {/* SVG backdrop overlay with cutout mask */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <mask id="spotlight-cutout-mask">
            {/* White base makes everything visible (background dark overlay) */}
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {/* Black cutout makes target area transparent */}
            {targetRect && (
              <rect
                x={x}
                y={y}
                width={width}
                height={height}
                rx={borderRadius}
                ry={borderRadius}
                fill="black"
                className="transition-all duration-300 ease-out"
              />
            )}
          </mask>
        </defs>

        {/* Backdrop rectangle utilizing the mask */}
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(3, 7, 18, 0.82)"
          mask="url(#spotlight-cutout-mask)"
          className="pointer-events-auto"
          onClick={stopTour} // Clicking outside ends the tour
        />
      </svg>

      {/* Visual highlight border / focus overlay */}
      {targetRect && (
        <div
          style={{
            position: 'fixed',
            top: y,
            left: x,
            width: width,
            height: height,
            borderRadius: `${borderRadius}px`,
            pointerEvents: 'none',
          }}
          className="border-2 border-indigo-500/80 shadow-[0_0_25px_rgba(99,102,241,0.5)] transition-all duration-300 ease-out animate-pulse-subtle"
        />
      )}

      {/* The beautiful floating popover card next to the highlighted element */}
      {targetRect && targetElement && (
        <SpotlightPopover
          targetRect={targetRect}
          placement={activeStep.placement}
          step={activeStep}
        />
      )}
    </div>,
    document.body
  );
};
