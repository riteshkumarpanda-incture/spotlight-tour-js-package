# spotlight-tour-js

An interactive, premium-designed product tour and component spotlight library for React web applications. 

## Features
- **Developer Studio Mode**: Interactive UI that lets you select any DOM component by hovering and clicking, then configure tooltip details (Title, Description, Placement) in a modal.
- **JSON Export/Import**: Copy the generated tour configuration array or load an existing one instantly.
- **Premium User Experience**: Custom SVG overlay cutout with smooth scrolling, resizing responsiveness, step indicator progress, keyboard accessibility (`Next`/`Back` navigation, `Escape` exit), and micro-animations.
- **Tailwind CSS Integration**: Fully responsive design.

---

## Installation

```bash
npm install spotlight-tour-js
```

Ensure you have the following peer dependencies installed:
```bash
npm install react react-dom lucide-react
```

---

## Getting Started

### 1. Import Styles
Import the compiled CSS in your application root (e.g., `main.jsx` or `index.js`):

```javascript
import 'spotlight-tour-js/dist/spotlight-tour-js.css';
```

### 2. Wrap Your App with `SpotlightProvider`
Wrap your component tree in the provider. You can optionally preload configured tour steps:

```jsx
import React from 'react';
import { SpotlightProvider } from 'spotlight-tour-js';
import AppContent from './AppContent';

const DEFAULT_STEPS = [
  {
    id: 'step-1',
    selector: '[data-tour="search-input"]',
    title: 'Universal Search',
    description: 'Quickly find actions, settings, reports, or invite collaborators.',
    placement: 'bottom',
    order: 1
  }
];

function Root() {
  return (
    <SpotlightProvider initialSteps={DEFAULT_STEPS}>
      <AppContent />
    </SpotlightProvider>
  );
}

export default Root;
```

### 3. Add Spotlight Widgets and Triggers
Mount the spotlight overlays and toolbar widgets at the top level, and trigger the modes using `useSpotlight()` hook:

```jsx
import React, { useEffect } from 'react';
import { 
  useSpotlight, 
  DeveloperToolbar, 
  ElementSelector, 
  SpotlightOverlay 
} from 'spotlight-tour-js';

function AppContent() {
  const { startTour, startDevMode, mode, setMode } = useSpotlight();

  // (Optional) Toggle Dev Mode with Ctrl + Shift + D hotkey
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setMode(mode === 'dev' ? 'inactive' : 'dev');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, setMode]);

  return (
    <div className="app-layout">
      {/* Header controls */}
      <header>
        <input data-tour="search-input" type="text" placeholder="Search..." />
        
        {/* Buttons to trigger modes */}
        <button onClick={startTour}>Start Product Tour</button>
        <button onClick={startDevMode}>Open Tour Designer</button>
      </header>

      {/* Main dashboard content */}
      <main>...</main>

      {/* Mount Package Overlays */}
      <DeveloperToolbar />
      <ElementSelector />
      <SpotlightOverlay />
    </div>
  );
}
```

---

## API Reference

### `SpotlightProvider` Props
| Prop Name | Type | Description |
|---|---|---|
| `initialSteps` | `Array` | Pre-configured tour steps matching the `TourStep` schema. Defaults to `[]`. |
| `children` | `ReactNode` | Your application node tree. |

### `useSpotlight()` Hook Context
| Key | Type | Description |
|---|---|---|
| `mode` | `'inactive' \| 'user' \| 'dev'` | Current active state of the tour system. |
| `steps` | `Array` | The list of configured tour steps. |
| `activeStepIndex` | `number \| null` | Index of the active spotlight tour step. |
| `isSelecting` | `boolean` | True if the developer is actively picking a DOM element. |
| `startDevMode` | `function` | Enters developer studio mode. |
| `startSelecting` | `function` | Starts target element picker hover state. |
| `startTour` | `function` | Replays the tour steps. |
| `exportSteps` | `function` | Exports the steps array as a JSON string. |
| `importSteps` | `function` | Imports a steps JSON array. |

---

## Custom Target Selectors
For best results, add stable `data-tour`, `data-testid`, or `id` attributes to components you want to spotlight. The selector generator prioritizes targeting:
1. `id` attributes (e.g. `#dashboard-header`)
2. `data-tour` / `data-testid` attributes (e.g. `[data-tour="search-input"]`)
3. Hierarchical DOM path fallback (e.g. `div > main > section.grid-cards > button:nth-child(2)`)
