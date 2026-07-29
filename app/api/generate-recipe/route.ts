import { NextRequest, NextResponse } from "next/server";
import {
  GenerateRecipeInputSchema,
  RecipeSchema,
  Recipe,
  GenerateRecipeAPIResponse,
} from "@/lib/schemas";
import { GoogleGenAI } from "@google/genai";

// Master Chef System Prompt enforcing strict JSON output conforming to RecipeSchema
const MASTER_CHEF_SYSTEM_PROMPT = `You are a world-class master chef assistant.
Your task is to take a user's available fridge ingredients and generate a creative, delicious, easy-to-follow recipe.

CRITICAL CONSTRAINTS:
1. You must return ONLY a raw valid JSON object.
2. DO NOT include any markdown code blocks, backticks (e.g. \`\`\`json), comments, preamble, or conversational text.
3. The returned JSON object MUST strictly adhere to the following structure:
{
  "title": "Descriptive Recipe Title",
  "description": "Appetizing 1-2 sentence description",
  "prepTime": "X mins",
  "cookTime": "X mins",
  "servings": 2,
  "ingredients": [
    {
      "id": "ing_1",
      "name": "ingredient name",
      "amount": 1.5,
      "unit": "tbsp"
    }
  ],
  "steps": [
    {
      "stepNumber": 1,
      "instruction": "Detailed step instruction."
    }
  ],
  "ingredientSwaps": [
    {
      "original": "ingredient to swap",
      "substitute": "alternative ingredient",
      "note": "Optional culinary tip regarding the swap"
    }
  ]
}`;

// Stage 2 Compliant Mock Fallback Generator (used when no live API key is set)
function generateStage2MockRecipe(ingredientsInput: string): Recipe {
  const parsedItems = ingredientsInput
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const mainItem = parsedItems[0] ? parsedItems[0] : "Mixed Vegetables";
  const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);

  return {
    title: `Gourmet ${capitalize(mainItem)} & Fridge Fusion Skillet`,
    description: `A delicious, comforting dish crafted using your available ingredients: ${parsedItems.join(", ")}.`,
    prepTime: "10 mins",
    cookTime: "15 mins",
    servings: 2,
    ingredients: [
      ...parsedItems.map((item, idx) => ({
        id: `ing_${idx + 1}`,
        name: item,
        amount: 1,
        unit: "portion",
      })),
      { id: `ing_${parsedItems.length + 1}`, name: "Olive Oil or Butter", amount: 2, unit: "tbsp" },
      { id: `ing_${parsedItems.length + 2}`, name: "Garlic (minced)", amount: 2, unit: "cloves" },
      { id: `ing_${parsedItems.length + 3}`, name: "Sea Salt & Black Pepper", amount: 0.5, unit: "tsp" },
    ],
    steps: [
      {
        stepNumber: 1,
        instruction: "Heat olive oil or butter in a heavy-bottom skillet over medium heat.",
      },
      {
        stepNumber: 2,
        instruction: "Add minced garlic and sauté for 60 seconds until fragrant and golden.",
      },
      {
        stepNumber: 3,
        instruction: `Incorporate ${parsedItems.slice(0, 2).join(" and ") || "main ingredients"} into the skillet. Cook for 5-7 minutes until lightly browned.`,
      },
      {
        stepNumber: 4,
        instruction: `Season with sea salt and black pepper, then fold in ${parsedItems.slice(2).join(", ") || "remaining items"}. Simmer for 4 minutes until tender.`,
      },
      {
        stepNumber: 5,
        instruction: "Plate hot straight from the skillet and garnish with freshly cracked pepper.",
      },
    ],
    ingredientSwaps: [
      {
        original: "Olive Oil",
        substitute: "Butter or Avocado Oil",
        note: "Provides a richer, creamier mouthfeel.",
      },
      {
        original: "Garlic",
        substitute: "Garlic Powder or Shallots",
        note: "Use 1/4 tsp garlic powder if fresh garlic is unavailable.",
      },
    ],
  };
}

export async function POST(req: NextRequest): Promise<NextResponse<GenerateRecipeAPIResponse>> {
  try {
    // 1. Parse JSON body
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid JSON request body payload.",
          code: "INVALID_INPUT",
        },
        { status: 400 }
      );
    }

    // 2. Validate input parameters via Zod
    const validationResult = GenerateRecipeInputSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed for ingredients input.",
          code: "INVALID_INPUT",
          details: validationResult.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { ingredientsText } = validationResult.data;
    const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;

    // 3. Fallback to Stage 2 Mock Recipe if no live API key is configured
    if (!apiKey || apiKey === "your_gemini_api_key_here" || apiKey === "your_openai_api_key_here") {
      const mockRecipe = generateStage2MockRecipe(ingredientsText);

      // Verify mock recipe against RecipeSchema to guarantee 100% schema compliance
      const mockValidation = RecipeSchema.safeParse(mockRecipe);
      if (!mockValidation.success) {
        return NextResponse.json(
          {
            success: false,
            error: "Internal mock recipe generator failed schema validation.",
            code: "INTERNAL_ERROR",
            details: mockValidation.error.flatten(),
          },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        isMock: true,
        message: "Stage 2 Mock Pipeline active: Evaluated and verified against RecipeSchema.",
        recipe: mockValidation.data,
        rawJson: JSON.stringify(mockValidation.data, null, 2),
      });
    }

    // 4. Live LLM Generation via Google Gemini with Master Chef System Prompt
    let rawLLMOutput = "";
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || apiKey });
      const prompt = `${MASTER_CHEF_SYSTEM_PROMPT}\n\nUSER INGREDIENTS:\n"${ingredientsText}"`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      rawLLMOutput = response.text || "";
    } catch (apiErr: unknown) {
      console.warn("External Gemini API call failed. Falling back to Stage 2 mock pipeline.", apiErr);
      const mockRecipe = generateStage2MockRecipe(ingredientsText);
      return NextResponse.json({
        success: true,
        isMock: true,
        message: `API Call failed (${apiErr instanceof Error ? apiErr.message : "API error"}). Switched to validated fallback mock.`,
        recipe: mockRecipe,
        rawJson: JSON.stringify(mockRecipe, null, 2),
      });
    }

    // 5. PARSING & VALIDATION PIPELINE (Stage 2 Requirement)
    // Strip markdown code fence backticks if model included any
    const cleanedJsonText = rawLLMOutput
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    let parsedObject: unknown;
    try {
      parsedObject = JSON.parse(cleanedJsonText);
    } catch (jsonErr: unknown) {
      console.error("JSON.parse failed on model output:", cleanedJsonText);
      // Return 422 Unprocessable Entity for malformed JSON
      return NextResponse.json(
        {
          success: false,
          error: "AI model output was malformed and could not be parsed as JSON.",
          code: "MALFORMED_AI_OUTPUT",
          details: jsonErr instanceof Error ? jsonErr.message : "SyntaxError in JSON string",
          rawOutput: rawLLMOutput,
        },
        { status: 422 }
      );
    }

    // Validate parsed JSON object against RecipeSchema using Zod safeParse
    const recipeParseResult = RecipeSchema.safeParse(parsedObject);

    if (!recipeParseResult.success) {
      console.error("Zod validation failed on AI output:", recipeParseResult.error.flatten());
      // Return 422 Unprocessable Entity for Zod schema validation failure
      return NextResponse.json(
        {
          success: false,
          error: "AI model output failed strict Zod schema validation.",
          code: "MALFORMED_AI_OUTPUT",
          details: recipeParseResult.error.flatten(),
          rawOutput: rawLLMOutput,
        },
        { status: 422 }
      );
    }

    // Successful validation! Return HTTP 200 with typed validated recipe object
    return NextResponse.json({
      success: true,
      isMock: false,
      recipe: recipeParseResult.data,
      rawJson: JSON.stringify(recipeParseResult.data, null, 2),
    });
  } catch (error: unknown) {
    console.error("Unhandled error in /api/generate-recipe:", error);
    return NextResponse.json(
      {
        success: false,
        error: "An internal server error occurred while generating the recipe.",
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}
