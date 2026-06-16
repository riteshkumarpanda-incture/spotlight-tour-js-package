import React, { useState } from 'react';
import { useSpotlight } from '../context/SpotlightContext';
import { Plus, X, HelpCircle, Layout } from 'lucide-react';

export const StepEditorModal = ({ selector, onClose }) => {
  const { addStep } = useSpotlight();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [placement, setPlacement] = useState('bottom');
  const [route, setRoute] = useState(window.location.pathname);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    if (!description.trim()) {
      setError('Description is required');
      return;
    }

    addStep({
      selector,
      title: title.trim(),
      description: description.trim(),
      placement,
      route: route.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[99999] flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="border-b border-slate-800 px-6 py-4 flex items-center justify-between bg-slate-950/40">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-400" />
            <h3 className="font-semibold text-lg text-slate-100">Configure Spotlight Step</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition p-1 hover:bg-slate-800 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/25 text-red-400 text-sm px-4 py-2.5 rounded-lg">
              {error}
            </div>
          )}

          {/* Selector Display */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Target Selector
            </label>
            <div className="bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs font-mono text-indigo-300 break-all select-all">
              {selector}
            </div>
            <p className="text-[10px] text-slate-500 mt-1">
              Generated automatically based on the clicked element.
            </p>
          </div>

          {/* Title */}
          <div>
            <label htmlFor="step-title" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Step Title
            </label>
            <input
              id="step-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder="e.g., Search Dashboard"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="step-desc" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Description / Instructions
            </label>
            <textarea
              id="step-desc"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setError('');
              }}
              placeholder="Explain what this component does or how the user should interact with it..."
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition resize-none"
            />
          </div>

          {/* Placement */}
          <div>
            <label htmlFor="step-placement" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Layout className="w-3 h-3 text-slate-400" />
              Tooltip Placement
            </label>
            <div className="grid grid-cols-4 gap-2">
              {['top', 'bottom', 'left', 'right'].map((pos) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() => setPlacement(pos)}
                  className={`py-1.5 px-3 rounded-lg border text-xs font-medium capitalize transition ${
                    placement === pos
                      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300'
                      : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                  }`}
                >
                  {pos}
                </button>
              ))}
            </div>
          </div>

          {/* Route */}
          <div>
            <label htmlFor="step-route" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Page Route
            </label>
            <input
              id="step-route"
              type="text"
              value={route}
              onChange={(e) => setRoute(e.target.value)}
              placeholder="e.g., /signin"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
            />
            <p className="text-[10px] text-slate-500 mt-1">
              The tour will automatically navigate to this route before showing this step.
            </p>
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-800/60 mt-6 bg-slate-900">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-sm font-semibold px-4 py-2 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition shadow-lg shadow-indigo-600/20 flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add to Tour
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
