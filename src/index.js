// Stylesheet Import
import './index.css';

// Core Exports for the Spotlight / Product Tour package
export { SpotlightProvider, useSpotlight } from './context/SpotlightContext';
export { DeveloperToolbar } from './components/DeveloperToolbar';
export { ElementSelector } from './components/ElementSelector';
export { SpotlightOverlay } from './components/SpotlightOverlay';

// Helper Utility Exports
export { generateSelector } from './utils/selector';
