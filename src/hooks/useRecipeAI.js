import { useState, useRef, useEffect, useCallback } from 'react';
import { parseAndValidateRecipe } from '../schemas/recipeSchema';

const STORAGE_KEY = 'fridge_to_recipe_saved_sessions_v1';

export function useRecipeAI() {
  const [recipe, setRecipe] = useState(null);
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [refining, setRefining] = useState(false);
  const [error, setError] = useState(null);
  const [warnings, setWarnings] = useState([]);
  const [lastPrompt, setLastPrompt] = useState('');
  const [isMock, setIsMock] = useState(false);

  // Interactive Recipe State
  const [servingMultiplier, setServingMultiplier] = useState(1);
  const [checkedSteps, setCheckedSteps] = useState(new Set());
  const [activeSwaps, setActiveSwaps] = useState({}); // { [ingredientId]: swapObject }

  // History & Persistence
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);

  // Concurrency & Stale Request Protection Ref
  const activeControllerRef = useRef(null);
  const currentRequestIdRef = useRef(0);

  // Load saved sessions on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setSessions(JSON.parse(stored));
      }
    } catch (e) {
      console.warn('Failed to load local recipe sessions', e);
    }
  }, []);

  // Save sessions to localStorage
  const persistSessions = (newSessions) => {
    setSessions(newSessions);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newSessions));
    } catch (e) {
      console.warn('Failed to save recipe sessions', e);
    }
  };

  /**
   * Main Generator with Race-Condition Guard (AbortController + Request ID)
   */
  const generateRecipe = useCallback(async (promptInput, simulateErrorMode = null) => {
    if (!promptInput || !promptInput.trim()) return;

    // Abort previous active request if still pending
    if (activeControllerRef.current) {
      console.log('🛑 Aborting stale pending API request.');
      activeControllerRef.current.abort();
    }

    const controller = new AbortController();
    activeControllerRef.current = controller;

    // Increment request sequence counter
    const requestId = ++currentRequestIdRef.current;

    setLoading(true);
    setError(null);
    setWarnings([]);
    setLastPrompt(promptInput);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          prompt: promptInput,
          simulateError: simulateErrorMode
        })
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Server HTTP Error (${res.status})`);
      }

      const json = await res.json();

      // Check if this response belongs to the latest request ID!
      if (requestId !== currentRequestIdRef.current) {
        console.warn(`⚠️ Discarding stale response for request #${requestId}. Current active is #${currentRequestIdRef.current}`);
        return;
      }

      setRawText(json.rawText || '');
      setIsMock(Boolean(json.meta?.isMock));

      // Parse & Validate using Schema Engine
      const validation = parseAndValidateRecipe(json.rawText);

      if (validation.success) {
        setRecipe(validation.data);
        setServingMultiplier(1);
        setCheckedSteps(new Set());
        setActiveSwaps({});
        if (validation.warnings) {
          setWarnings(validation.warnings);
        }
      } else {
        setError({
          type: validation.errorType,
          message: validation.message,
          rawSnippet: validation.rawSnippet
        });
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        console.log(`Request #${requestId} aborted successfully.`);
        return;
      }
      // Check if stale
      if (requestId !== currentRequestIdRef.current) return;

      setError({
        type: 'NETWORK_ERROR',
        message: err.message || 'Failed to connect to recipe generation server.'
      });
    } finally {
      if (requestId === currentRequestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  /**
   * Refinement Loop for Follow-Up Modifications
   */
  const refineRecipe = useCallback(async (instruction) => {
    if (!recipe || !instruction) return;

    if (activeControllerRef.current) {
      activeControllerRef.current.abort();
    }

    const controller = new AbortController();
    activeControllerRef.current = controller;
    const requestId = ++currentRequestIdRef.current;

    setRefining(true);
    setError(null);

    try {
      const res = await fetch('/api/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          currentRecipe: recipe,
          instruction
        })
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Refinement failed (${res.status})`);
      }

      const json = await res.json();

      if (requestId !== currentRequestIdRef.current) return;

      const validation = parseAndValidateRecipe(json.rawText);
      if (validation.success) {
        setRecipe(validation.data);
        if (validation.warnings) setWarnings(validation.warnings);
      } else {
        setError({
          type: validation.errorType,
          message: validation.message,
          rawSnippet: validation.rawSnippet
        });
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      if (requestId !== currentRequestIdRef.current) return;
      setError({
        type: 'REFINEMENT_ERROR',
        message: err.message || 'Could not process refinement instruction.'
      });
    } finally {
      if (requestId === currentRequestIdRef.current) {
        setRefining(false);
      }
    }
  }, [recipe]);

  // Interactive controls
  const toggleStep = useCallback((stepNumber) => {
    setCheckedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(stepNumber)) next.delete(stepNumber);
      else next.add(stepNumber);
      return next;
    });
  }, []);

  const toggleSwap = useCallback((ingredientId, swapObj) => {
    setActiveSwaps((prev) => {
      const currentSwap = prev[ingredientId];
      if (currentSwap && currentSwap.name === swapObj.name) {
        // Revert to original
        const copy = { ...prev };
        delete copy[ingredientId];
        return copy;
      }
      return {
        ...prev,
        [ingredientId]: swapObj
      };
    });
  }, []);

  // Save current recipe session
  const saveCurrentSession = useCallback(() => {
    if (!recipe) return;

    const newSession = {
      id: `session_${Date.now()}`,
      title: recipe.title,
      savedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      recipe,
      prompt: lastPrompt
    };

    const updated = [newSession, ...sessions.filter((s) => s.id !== activeSessionId)];
    persistSessions(updated);
    setActiveSessionId(newSession.id);
  }, [recipe, lastPrompt, sessions, activeSessionId]);

  const loadSession = useCallback((session) => {
    setRecipe(session.recipe);
    setLastPrompt(session.prompt || '');
    setActiveSessionId(session.id);
    setServingMultiplier(1);
    setCheckedSteps(new Set());
    setActiveSwaps({});
    setError(null);
  }, []);

  const deleteSession = useCallback((sessionId) => {
    const updated = sessions.filter((s) => s.id !== sessionId);
    persistSessions(updated);
    if (activeSessionId === sessionId) {
      setActiveSessionId(null);
    }
  }, [sessions, activeSessionId]);

  const retryLast = useCallback(() => {
    if (lastPrompt) {
      generateRecipe(lastPrompt);
    }
  }, [lastPrompt, generateRecipe]);

  return {
    recipe,
    rawText,
    loading,
    refining,
    error,
    warnings,
    lastPrompt,
    isMock,
    servingMultiplier,
    setServingMultiplier,
    checkedSteps,
    toggleStep,
    activeSwaps,
    toggleSwap,
    generateRecipe,
    refineRecipe,
    retryLast,
    sessions,
    activeSessionId,
    saveCurrentSession,
    loadSession,
    deleteSession
  };
}
