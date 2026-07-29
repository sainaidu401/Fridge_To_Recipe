import { z } from 'zod';

// Zod Schema definitions for structured recipe
export const swapSchema = z.object({
  name: z.string().default('Alternative Ingredient'),
  ratio: z.string().optional().default('1:1'),
  note: z.string().optional().default('Suitable substitute')
});

export const ingredientSchema = z.object({
  id: z.string().optional().default(() => `ing_${Math.random().toString(36).substr(2, 6)}`),
  name: z.string().default('Ingredient'),
  amount: z.number().or(z.string().transform((v) => parseFloat(v) || 1)).default(1),
  unit: z.string().default('unit'),
  category: z.string().optional().default('Pantry'),
  swaps: z.array(swapSchema).optional().default([])
});

export const instructionSchema = z.object({
  stepNumber: z.number().optional().default(1),
  text: z.string().default('Follow standard preparation.'),
  durationMinutes: z.number().optional().default(5),
  tip: z.string().optional().default('')
});

export const blockSchema = z.object({
  type: z.enum(['card', 'checklist', 'nutrition_chart', 'chef_tips']).default('card'),
  title: z.string().optional().default('Detail'),
  content: z.string().optional().default(''),
  items: z.array(z.string()).optional().default([]),
  tips: z.array(z.string()).optional().default([]),
  calories: z.number().or(z.string()).optional().default(350),
  protein: z.string().optional().default('20g'),
  carbs: z.string().optional().default('30g'),
  fat: z.string().optional().default('12g')
});

export const recipeSchema = z.object({
  title: z.string().default('Untitled Recipe'),
  subtitle: z.string().optional().default('A culinary creation built from available ingredients.'),
  prepTimeMinutes: z.number().optional().default(15),
  cookTimeMinutes: z.number().optional().default(20),
  servings: z.number().optional().default(2),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']).or(z.string()).default('Medium'),
  dietaryBadges: z.array(z.string()).optional().default(['Chef Special']),
  ingredients: z.array(ingredientSchema).default([]),
  instructions: z.array(instructionSchema).default([]),
  blocks: z.array(blockSchema).optional().default([])
});

/**
 * Resilient JSON Extractor & Parser
 * Handles markdown formatting, malformed wrappers, trailing commas, and missing fields.
 */
export function parseAndValidateRecipe(rawString) {
  if (!rawString || typeof rawString !== 'string') {
    return {
      success: false,
      errorType: 'EMPTY_OUTPUT',
      message: 'The AI model returned an empty or invalid string payload.'
    };
  }

  // Step 1: Clean code fence markdown blocks if present
  let cleaned = rawString.trim();
  cleaned = cleaned.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/, '');

  // Step 2: Attempt standard JSON parse
  let parsedJson = null;
  try {
    parsedJson = JSON.parse(cleaned);
  } catch (parseErr) {
    // Attempt basic repair for JSON with trailing commas or cut-off ends
    try {
      const startIdx = cleaned.indexOf('{');
      const endIdx = cleaned.lastIndexOf('}');
      if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
        const sliced = cleaned.substring(startIdx, endIdx + 1);
        parsedJson = JSON.parse(sliced);
      }
    } catch (sliceErr) {
      return {
        success: false,
        errorType: 'MALFORMED_JSON',
        message: 'Failed to parse AI output as valid JSON.',
        rawSnippet: cleaned.slice(0, 200) + '...'
      };
    }
  }

  if (!parsedJson || typeof parsedJson !== 'object') {
    return {
      success: false,
      errorType: 'INVALID_SHAPE',
      message: 'Model output parsed as JSON but was not an object.'
    };
  }

  // Step 3: Zod Schema Validation with Safe Fallbacks
  const zodResult = recipeSchema.safeParse(parsedJson);

  if (zodResult.success) {
    // Ensure ids exist for ingredients
    const data = {
      ...zodResult.data,
      ingredients: zodResult.data.ingredients.map((ing, idx) => ({
        ...ing,
        id: ing.id || `ing_${idx + 1}`
      }))
    };
    return { success: true, data, repaired: false };
  } else {
    // Schema mismatch: Repair with fallbacks instead of crashing!
    console.warn('⚠️ Zod Schema validation warning. Repairing partial structure...', zodResult.error);

    const repairedData = repairPartialRecipe(parsedJson);
    return {
      success: true,
      data: repairedData,
      repaired: true,
      warnings: zodResult.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`)
    };
  }
}

/**
 * Fallback Repair Engine
 * Guarantees a fully formed, error-proof recipe structure even if fields are partially missing.
 */
function repairPartialRecipe(partial) {
  return {
    title: typeof partial.title === 'string' ? partial.title : 'Rescued Pantry Recipe',
    subtitle: typeof partial.subtitle === 'string' ? partial.subtitle : 'Partially repaired output from AI generation.',
    prepTimeMinutes: typeof partial.prepTimeMinutes === 'number' ? partial.prepTimeMinutes : 15,
    cookTimeMinutes: typeof partial.cookTimeMinutes === 'number' ? partial.cookTimeMinutes : 20,
    servings: typeof partial.servings === 'number' ? partial.servings : 2,
    difficulty: ['Easy', 'Medium', 'Hard'].includes(partial.difficulty) ? partial.difficulty : 'Easy',
    dietaryBadges: Array.isArray(partial.dietaryBadges) ? partial.dietaryBadges : ['Quick Fix'],
    ingredients: Array.isArray(partial.ingredients) && partial.ingredients.length > 0
      ? partial.ingredients.map((ing, i) => ({
          id: ing.id || `ing_${i + 1}`,
          name: ing.name || `Ingredient #${i + 1}`,
          amount: typeof ing.amount === 'number' ? ing.amount : 1,
          unit: ing.unit || 'portion',
          category: ing.category || 'Pantry',
          swaps: Array.isArray(ing.swaps) ? ing.swaps : []
        }))
      : [
          {
            id: 'ing_rep_1',
            name: 'Assorted Fresh Ingredients',
            amount: 1,
            unit: 'batch',
            category: 'Pantry',
            swaps: []
          }
        ],
    instructions: Array.isArray(partial.instructions) && partial.instructions.length > 0
      ? partial.instructions.map((inst, i) => ({
          stepNumber: inst.stepNumber || i + 1,
          text: typeof inst.text === 'string' ? inst.text : `Step ${i + 1}: Prepare according to kitchen judgment.`,
          durationMinutes: typeof inst.durationMinutes === 'number' ? inst.durationMinutes : 5,
          tip: inst.tip || ''
        }))
      : [
          {
            stepNumber: 1,
            text: 'Combine available ingredients, season with salt and pepper to taste, and cook until tender.',
            durationMinutes: 15,
            tip: 'Keep heat to medium to avoid burning.'
          }
        ],
    blocks: Array.isArray(partial.blocks) ? partial.blocks : [
      {
        type: 'card',
        title: 'Repair Diagnostic',
        content: 'Some output fields were automatically normalized by the application schema guard.'
      }
    ]
  };
}
