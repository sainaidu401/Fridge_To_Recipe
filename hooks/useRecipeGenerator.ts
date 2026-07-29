"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Recipe, GenerateRecipeAPIResponse } from "@/lib/schemas";

export type GeneratorStatus = "idle" | "loading" | "success" | "error";

export interface ErrorState {
  status?: number;
  error: string;
  code?: string;
  details?: unknown;
  rawOutput?: string;
  isAborted?: boolean;
}

export interface RecipeResult {
  recipe: Recipe;
  isMock: boolean;
  message?: string;
  rawJson?: string;
}

export function useRecipeGenerator() {
  const [status, setStatus] = useState<GeneratorStatus>("idle");
  const [recipeResult, setRecipeResult] = useState<RecipeResult | null>(null);
  const [errorState, setErrorState] = useState<ErrorState | null>(null);
  const [lastIngredientsText, setLastIngredientsText] = useState<string>("");

  // Refs for race condition guarding and cancellation
  const abortControllerRef = useRef<AbortController | null>(null);
  const activeRequestIdRef = useRef<number>(0);

  // Cleanup active request on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const generateRecipe = useCallback(async (ingredientsText: string) => {
    // 1. Cancel any active inflight API request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // 2. Setup new AbortController and track request ID
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const currentRequestId = ++activeRequestIdRef.current;

    // 3. Set UI state to loading & record last input
    setStatus("loading");
    setErrorState(null);
    setLastIngredientsText(ingredientsText);

    try {
      const response = await fetch("/api/generate-recipe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ingredientsText }),
        signal: controller.signal,
      });

      // Stale Response Guard: Check if request ID matches current active ID
      if (currentRequestId !== activeRequestIdRef.current) {
        console.warn(`[RaceGuard] Ignored stale response for request #${currentRequestId}`);
        return;
      }

      const data: GenerateRecipeAPIResponse = await response.json();

      if (!response.ok || !data.success) {
        if (data.success === false) {
          setErrorState({
            status: response.status,
            error: data.error,
            code: data.code,
            details: data.details,
            rawOutput: data.rawOutput,
          });
        } else {
          setErrorState({
            status: response.status,
            error: `HTTP Error ${response.status}: Failed to generate recipe.`,
          });
        }
        setStatus("error");
        return;
      }

      setRecipeResult({
        recipe: data.recipe,
        isMock: data.isMock,
        message: data.message,
        rawJson: data.rawJson,
      });
      setStatus("success");
    } catch (err: unknown) {
      // Ignore errors caused by explicit request abortion
      if (err instanceof Error && err.name === "AbortError") {
        console.log(`[RaceGuard] Request #${currentRequestId} aborted successfully.`);
        return;
      }

      // Check if request is stale
      if (currentRequestId !== activeRequestIdRef.current) {
        return;
      }

      console.error("Fetch failure:", err);
      setErrorState({
        error:
          err instanceof Error
            ? err.message
            : "Network error occurred while connecting to the server.",
      });
      setStatus("error");
    }
  }, []);

  const retryLastRequest = useCallback(() => {
    if (lastIngredientsText) {
      generateRecipe(lastIngredientsText);
    }
  }, [lastIngredientsText, generateRecipe]);

  const resetGenerator = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setStatus("idle");
    setRecipeResult(null);
    setErrorState(null);
    setLastIngredientsText("");
  }, []);

  return {
    status,
    recipeResult,
    errorState,
    lastIngredientsText,
    generateRecipe,
    retryLastRequest,
    resetGenerator,
  };
}
