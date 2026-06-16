import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useSpotlight } from '../context/SpotlightContext';
import { generateSelector } from '../utils/selector';
import { StepEditorModal } from './StepEditorModal';

export const ElementSelector = () => {
  const { isSelecting, stopSelecting } = useSpotlight();
  const [hoveredElement, setHoveredElement] = useState(null);
  const [selectedSelector, setSelectedSelector] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [highlightRect, setHighlightRect] = useState(null);

  useEffect(() => {
    if (!isSelecting) {
      setHoveredElement(null);
      setHighlightRect(null);
      return;
    }

    const handleMouseOver = (e) => {
      const target = e.target;
      if (!target) return;

      // Ignore elements inside the admin portal (dev toolbar, modals, overlays)
      if (target.closest('.spotlight-admin-portal')) {
        setHoveredElement(null);
        setHighlightRect(null);
        return;
      }

      setHoveredElement(target);
      setHighlightRect(target.getBoundingClientRect());
    };

    const handleScrollAndResize = () => {
      if (hoveredElement) {
        setHighlightRect(hoveredElement.getBoundingClientRect());
      }
    };

    const handleClick = (e) => {
      const target = e.target;
      if (!target) return;

      // Ignore elements inside the admin portal
      if (target.closest('.spotlight-admin-portal')) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const selector = generateSelector(target);
      setSelectedSelector(selector);
      setShowModal(true);
      stopSelecting(); // Stop selecting mode after capturing the element
    };

    // Attach listeners
    window.addEventListener('mouseover', handleMouseOver, { passive: true });
    window.addEventListener('click', handleClick, { capture: true });
    window.addEventListener('scroll', handleScrollAndResize, { passive: true });
    window.addEventListener('resize', handleScrollAndResize, { passive: true });

    // Add visual cursor style to body
    document.body.classList.add('cursor-crosshair');

    return () => {
      window.removeEventListener('mouseover', handleMouseOver);
      window.removeEventListener('click', handleClick, { capture: true });
      window.removeEventListener('scroll', handleScrollAndResize);
      window.removeEventListener('resize', handleScrollAndResize);
      document.body.classList.remove('cursor-crosshair');
    };
  }, [isSelecting, hoveredElement, stopSelecting]);

  if (!isSelecting && !showModal) return null;

  // Compute clean display text for the tag/class badge
  let elementBadgeText = '';
  if (hoveredElement) {
    const rawClass = hoveredElement.className;
    const className = typeof rawClass === 'string' 
      ? rawClass 
      : (rawClass && typeof rawClass === 'object' && 'baseVal' in rawClass) 
        ? rawClass.baseVal 
        : '';
    const cleanClassName = className ? className.trim().split(/\s+/)[0] : '';
    
    elementBadgeText = hoveredElement.tagName.toLowerCase();
    if (hoveredElement.id) {
      elementBadgeText += `#${hoveredElement.id}`;
    } else if (cleanClassName) {
      elementBadgeText += `.${cleanClassName}`;
    }
  }

  return createPortal(
    <div className="spotlight-admin-portal">
      {/* Absolute highlight overlay box that follows the hovered component */}
      {isSelecting && highlightRect && (
        <div
          style={{
            position: 'fixed',
            top: highlightRect.top,
            left: highlightRect.left,
            width: highlightRect.width,
            height: highlightRect.height,
            pointerEvents: 'none',
            zIndex: 99999,
          }}
          className="border-2 border-dashed border-indigo-500 bg-indigo-500/10 rounded transition-all duration-75"
        >
          {/* Tag name and selector badge */}
          {hoveredElement && (
            <div className="absolute -top-6 left-0 bg-indigo-600 text-white text-[10px] font-mono px-2 py-0.5 rounded shadow flex items-center gap-1 max-w-[250px] truncate">
              <span className="font-bold uppercase">{hoveredElement.tagName.toLowerCase()}</span>
              {elementBadgeText !== hoveredElement.tagName.toLowerCase() && (
                <span className="opacity-75">
                  {hoveredElement.id ? `#${hoveredElement.id}` : elementBadgeText.replace(hoveredElement.tagName.toLowerCase(), '')}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Floating Selector Instruction */}
      {isSelecting && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 border border-indigo-500/30 text-slate-100 px-5 py-3 rounded-full shadow-2xl z-[99999] flex items-center gap-3 animate-slide-up backdrop-blur-md">
          <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-ping" />
          <span className="text-sm font-medium">Click on any component on the page to target it</span>
          <button
            onClick={stopSelecting}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-3 py-1 rounded-full border border-slate-700 transition"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Modal to configure description for selected component */}
      {showModal && (
        <StepEditorModal
          selector={selectedSelector}
          onClose={() => {
            setShowModal(false);
            setHoveredElement(null);
            setHighlightRect(null);
          }}
        />
      )}
    </div>,
    document.body
  );
};
