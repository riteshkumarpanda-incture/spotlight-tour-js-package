import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useSpotlight } from '../context/SpotlightContext';
import {
  Code,
  Settings,
  Plus,
  Play,
  Trash2,
  Download,
  Upload,
  ArrowUp,
  ArrowDown,
  ChevronRight,
  ChevronLeft,
  X,
  Copy,
  Check
} from 'lucide-react';

export const DeveloperToolbar = () => {
  const {
    mode,
    steps,
    isSelecting,
    startSelecting,
    stopSelecting,
    removeStep,
    updateStepOrder,
    startTour,
    exportSteps,
    importSteps,
    stopDevMode,
  } = useSpotlight();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importJson, setImportJson] = useState('');
  const [importError, setImportError] = useState('');
  const [copied, setCopied] = useState(false);

  if (mode !== 'dev') return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(exportSteps());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleImportSubmit = (e) => {
    e.preventDefault();
    setImportError('');
    if (!importJson.trim()) {
      setImportError('Please enter some JSON');
      return;
    }
    const success = importSteps(importJson);
    if (success) {
      setShowImportModal(false);
      setImportJson('');
    } else {
      setImportError('Invalid JSON format or missing required step properties');
    }
  };

  const handleMoveUp = (index) => {
    if (index === 0) return;
    const currentStep = steps[index];
    const prevStep = steps[index - 1];
    updateStepOrder(currentStep.id, prevStep.order);
    updateStepOrder(prevStep.id, currentStep.order);
  };

  const handleMoveDown = (index) => {
    if (index === steps.length - 1) return;
    const currentStep = steps[index];
    const nextStep = steps[index + 1];
    updateStepOrder(currentStep.id, nextStep.order);
    updateStepOrder(nextStep.id, currentStep.order);
  };

  return createPortal(
    <div className="spotlight-admin-portal fixed top-4 right-4 z-[99999] font-sans flex items-start">
      {/* Collapsed Toggle Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-100 p-2 rounded-l-xl shadow-2xl backdrop-blur-md transition-all h-10 flex items-center justify-center"
      >
        {isCollapsed ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
      </button>

      {/* Main Panel */}
      <div
        className={`bg-slate-900/95 border-y border-r border-slate-800 rounded-r-xl shadow-2xl backdrop-blur-md transition-all duration-300 overflow-hidden flex flex-col max-h-[calc(100vh-64px)] ${
          isCollapsed ? 'w-0 border-none opacity-0' : 'w-80 opacity-100'
        }`}
      >
        {/* Header */}
        <div className="border-b border-slate-800/80 px-4 py-3 bg-slate-950/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-indigo-400 animate-spin-slow" />
            <span className="font-semibold text-sm text-slate-200">Spotlight Studio</span>
            <span className="text-[10px] bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-1.5 py-0.5 rounded-full font-medium">
              Dev Mode
            </span>
          </div>
          <button
            onClick={stopDevMode}
            title="Exit Developer Mode"
            className="text-slate-400 hover:text-slate-200 p-1 hover:bg-slate-800 rounded transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toolbar Buttons */}
        <div className="p-4 border-b border-slate-800/60 bg-slate-900 space-y-2">
          {isSelecting ? (
            <button
              onClick={stopSelecting}
              className="w-full bg-red-600 hover:bg-red-500 text-white font-medium text-xs py-2 px-3 rounded-lg shadow-lg shadow-red-600/15 transition flex items-center justify-center gap-1.5"
            >
              <X className="w-4 h-4" />
              Cancel Selection
            </button>
          ) : (
            <button
              onClick={startSelecting}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs py-2 px-3 rounded-lg shadow-lg shadow-indigo-600/15 transition flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add Spotlight Step
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setShowExportModal(true)}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/50 font-medium text-[11px] py-1.5 px-2.5 rounded-lg transition flex items-center justify-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>
            <button
              onClick={() => setShowImportModal(true)}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/50 font-medium text-[11px] py-1.5 px-2.5 rounded-lg transition flex items-center justify-center gap-1"
            >
              <Upload className="w-3.5 h-3.5" />
              Import JSON
            </button>
          </div>

          <button
            onClick={startTour}
            disabled={steps.length === 0}
            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:border-transparent disabled:cursor-not-allowed text-white font-semibold text-xs py-2 px-3 rounded-lg shadow-lg transition flex items-center justify-center gap-1.5 mt-2"
          >
            <Play className="w-3.5 h-3.5" />
            Preview Tour ({steps.length})
          </button>
        </div>

        {/* Steps List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-900/50">
          <h4 className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            Configured Steps ({steps.length})
          </h4>

          {steps.length === 0 ? (
            <div className="text-center py-6 px-4 border border-dashed border-slate-800 rounded-xl bg-slate-950/20">
              <Code className="w-8 h-8 text-slate-700 mx-auto mb-2" />
              <p className="text-xs text-slate-400 font-medium">No steps added yet</p>
              <p className="text-[10px] text-slate-600 mt-1">
                Click "Add Spotlight Step" to target components.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {steps.map((step, idx) => (
                <div
                  key={step.id}
                  className="bg-slate-950 border border-slate-800/80 rounded-xl p-3 flex flex-col gap-2 hover:border-indigo-500/35 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 flex items-center justify-center bg-indigo-500/10 text-indigo-400 rounded-full text-xs font-bold font-mono border border-indigo-500/20">
                        {idx + 1}
                      </span>
                      <span className="font-semibold text-xs text-slate-200 truncate max-w-[150px]" title={step.title}>
                        {step.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleMoveUp(idx)}
                        disabled={idx === 0}
                        title="Move Up"
                        className="text-slate-500 hover:text-slate-300 disabled:opacity-30 disabled:pointer-events-none p-0.5 rounded hover:bg-slate-850"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleMoveDown(idx)}
                        disabled={idx === steps.length - 1}
                        title="Move Down"
                        className="text-slate-500 hover:text-slate-300 disabled:opacity-30 disabled:pointer-events-none p-0.5 rounded hover:bg-slate-850"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => removeStep(step.id)}
                        title="Delete Step"
                        className="text-red-500 hover:text-red-400 hover:bg-red-500/10 p-1 rounded transition ml-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 truncate" title={step.selector}>
                    {step.selector}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[999999] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <h3 className="font-semibold text-base text-slate-100 flex items-center gap-2">
                <Download className="w-4.5 h-4.5 text-indigo-400" /> Export Tour Configuration
              </h3>
              <button
                onClick={() => setShowExportModal(false)}
                className="text-slate-400 hover:text-slate-200 hover:bg-slate-800 p-1 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Copy this JSON config and pass it to the <code>initialSteps</code> prop of the <code>SpotlightProvider</code> in your production app to preload these steps.
            </p>
            <div className="relative">
              <textarea
                readOnly
                value={exportSteps()}
                rows={10}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs text-indigo-300 focus:outline-none select-all"
              />
              <button
                onClick={handleCopy}
                className="absolute top-3 right-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-1.5 px-3 rounded-lg flex items-center gap-1.5 transition shadow-lg"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy Code
                  </>
                )}
              </button>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowExportModal(false)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition shadow-md"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[999999] flex items-center justify-center p-4">
          <form onSubmit={handleImportSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <h3 className="font-semibold text-base text-slate-100 flex items-center gap-2">
                <Upload className="w-4.5 h-4.5 text-indigo-400" /> Import Tour Configuration
              </h3>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="text-slate-400 hover:text-slate-200 hover:bg-slate-800 p-1 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Paste the step JSON structure to load them into the designer editor.
            </p>
            {importError && (
              <div className="bg-red-500/10 border border-red-500/25 text-red-400 text-xs px-3.5 py-2.5 rounded-lg">
                {importError}
              </div>
            )}
            <textarea
              value={importJson}
              onChange={(e) => setImportJson(e.target.value)}
              placeholder="Paste step JSON array here..."
              rows={8}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition"
            />
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold px-4 py-2 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition shadow-md"
              >
                Import
              </button>
            </div>
          </form>
        </div>
      )}
    </div>,
    document.body
  );
};
