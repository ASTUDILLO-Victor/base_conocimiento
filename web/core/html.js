// @ts-check
/**
 * The only module that imports the UI library: components and pages take `html`, `render` and the
 * hooks from here, so changing the library touches this file alone (ADR-015).
 */
export { html, render } from 'htm/preact';
export { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'preact/hooks';
export { cloneElement, toChildArray } from 'preact';
