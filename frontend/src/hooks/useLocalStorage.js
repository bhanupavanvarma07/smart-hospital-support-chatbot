import { useState, useEffect } from 'react';

/**
 * Custom React hook to bind state variables directly into localStorage.
 */
export function useLocalStorage(key, initialValue) {
  // Read value from storage on load
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn('LocalStorage read error:', error);
      return initialValue;
    }
  });

  // Keep storage updated when state changes
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.warn('LocalStorage write error:', error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
