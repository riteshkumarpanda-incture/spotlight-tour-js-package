/**
 * Safely escapes CSS selector strings, providing a fallback for testing/non-browser environments (like JSDOM/Node.js).
 */
function escapeCSS(str) {
  if (typeof CSS !== 'undefined' && CSS.escape) {
    return CSS.escape(str);
  }
  // Fallback escaping for standard CSS selector special characters
  return str.replace(/([!"#$%&'()*+,./:;<=>?@\[\\\]^`{|}~])/g, '\\$1');
}

/**
 * Utility to generate a unique, clean, and stable CSS selector for any given DOM element.
 * Prioritizes id, data-testid, data-tour, and then builds a hierarchical path if needed.
 */
export function generateSelector(element) {
  if (!element) return '';

  // 1. Check for ID
  if (element.id) {
    // Avoid IDs generated dynamically by frameworks (e.g., matching common patterns)
    const isDynamicId = /^[0-9]|^uuid|^__/.test(element.id);
    if (!isDynamicId) {
      return `#${escapeCSS(element.id)}`;
    }
  }

  // 2. Check for unique custom data attributes commonly used for targeting
  const dataAttributes = ['data-tour', 'data-testid', 'data-qa', 'data-cy'];
  for (const attr of dataAttributes) {
    const value = element.getAttribute(attr);
    if (value) {
      return `[${attr}="${escapeCSS(value)}"]`;
    }
  }

  // 3. Fallback: Build hierarchical path
  const path = [];
  let current = element;

  // Uses literal 1 instead of Node.ELEMENT_NODE to avoid ReferenceErrors in SSR/testing environments
  while (current && current.nodeType === 1) {
    let selector = current.nodeName.toLowerCase();

    // Check if current node has a class name that is unique or helper
    // Handles SVG elements where className is an SVGAnimatedString object
    const rawClass = current.className;
    const className = typeof rawClass === 'string' 
      ? rawClass 
      : (rawClass && typeof rawClass === 'object' && 'baseVal' in rawClass) 
        ? rawClass.baseVal 
        : '';

    if (className) {
      // Keep only clean classes (no colons or Tailwind states)
      const classes = className
        .trim()
        .split(/\s+/)
        .filter(c => c && /^[a-zA-Z0-9-_]+$/.test(c)); // Robust check for safe alphanumeric CSS classes
      
      if (classes.length > 0) {
        selector += '.' + classes.slice(0, 2).map(c => escapeCSS(c)).join('.');
      }
    }

    // Check if we can stop at an ID
    if (current.id) {
      const isDynamicId = /^[0-9]|^uuid|^__/.test(current.id);
      if (!isDynamicId) {
        path.unshift(`#${escapeCSS(current.id)}`);
        break;
      }
    }

    // Find nth-child if siblings share same selector
    const parent = current.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter(
        child => child.nodeName === current.nodeName
      );
      if (siblings.length > 1) {
        const index = Array.from(parent.children).indexOf(current) + 1;
        selector += `:nth-child(${index})`;
      }
    }

    path.unshift(selector);
    current = parent;
  }

  return path.join(' > ');
}
