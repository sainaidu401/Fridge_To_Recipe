import { z } from "zod";

// Input schema for the POST request body
export const GenerateRecipeInputSchema = z.object({
  ingredientsText: z
    .string()
    .min(2, "Please enter at least one ingredient (minimum 2 characters).")
    .max(1000, "Ingredients text is too long (maximum 1000 characters)."),
});

export type GenerateRecipeInput = z.infer<typeof GenerateRecipeInputSchema>;

// Ingredient Item Schema
export const IngredientSchema = z.object({
  id: z.string().min(1, "Ingredient id is required"),
  name: z.string().min(1, "Ingredient name is required"),
  amount: z.number({ invalid_type_error: "Amount must be a number" }).positive("Amount must be positive"),
  unit: z.string(),
});

// Step Instruction Schema
export const StepSchema = z.object({
  stepNumber: z.number().int().positive("Step number must be a positive integer"),
  instruction: z.string().min(1, "Instruction text cannot be empty"),
});

// Ingredient Substitution Schema
export const IngredientSwapSchema = z.object({
  original: z.string().min(1, "Original ingredient name is required"),
  substitute: z.string().min(1, "Substitute ingredient name is required"),
  note: z.string().optional(),
});

// Main Recipe Schema required for Stage 2
export const RecipeSchema = z.object({
  title: z.string().min(1, "Recipe title is required"),
  description: z.string().min(1, "Recipe description is required"),
  prepTime: z.string().min(1, "Prep time is required (e.g. '15 mins')"),
  cookTime: z.string().min(1, "Cook time is required (e.g. '20 mins')"),
  servings: z.number().int().positive("Servings must be a positive integer"),
  ingredients: z.array(IngredientSchema).min(1, "At least one ingredient is required"),
  steps: z.array(StepSchema).min(1, "At least one instruction step is required"),
  ingredientSwaps: z.array(IngredientSwapSchema).default([]),
});

// Inferred TypeScript types
export type Ingredient = z.infer<typeof IngredientSchema>;
export type Step = z.infer<typeof StepSchema>;
export type IngredientSwap = z.infer<typeof IngredientSwapSchema>;
export type Recipe = z.infer<typeof RecipeSchema>;

// API Response Types
export interface GenerateRecipeSuccessResponse {
  success: true;
  isMock: boolean;
  message?: string;
  recipe: Recipe;
  rawJson?: string;
}

export interface GenerateRecipeValidationErrorResponse {
  success: false;
  error: string;
  code: "INVALID_INPUT" | "MALFORMED_AI_OUTPUT" | "INTERNAL_ERROR";
  details?: unknown;
  rawOutput?: string;
}

export type GenerateRecipeAPIResponse =
  | GenerateRecipeSuccessResponse
  | GenerateRecipeValidationErrorResponse;
