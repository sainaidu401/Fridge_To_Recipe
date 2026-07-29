import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize Gemini Client if API key present
const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
let aiClient = null;

if (apiKey && apiKey !== 'your_gemini_api_key_here') {
  try {
    aiClient = new GoogleGenAI({ apiKey });
    console.log('✅ Gemini API Client initialized.');
  } catch (err) {
    console.warn('⚠️ Gemini Client init error:', err.message);
  }
} else {
  console.log('ℹ️ Running in MOCK MODE (No GEMINI_API_KEY found). Dynamic fallback recipes will be generated.');
}

const SYSTEM_PROMPT = `
You are an expert culinary AI assistant.
Given a list of ingredients or user prompt, generate a delicious recipe in STRICT JSON format.
DO NOT wrap in code markdown blocks if possible, or wrap in \`\`\`json. Output ONLY raw JSON matching this structure:

{
  "title": "Recipe Title",
  "subtitle": "Short enticing description",
  "prepTimeMinutes": 15,
  "cookTimeMinutes": 20,
  "servings": 2,
  "difficulty": "Easy" | "Medium" | "Hard",
  "dietaryBadges": ["High-Protein", "Gluten-Free", "Quick"],
  "ingredients": [
    {
      "id": "ing_1",
      "name": "Eggs",
      "amount": 3,
      "unit": "large",
      "category": "Proteins",
      "swaps": [
        { "name": "Firm Tofu", "ratio": "150g", "note": "Scramble with turmeric" }
      ]
    }
  ],
  "instructions": [
    {
      "stepNumber": 1,
      "text": "Whisk eggs until fluffy in a medium bowl.",
      "durationMinutes": 3,
      "tip": "Room temperature eggs whisk faster."
    }
  ],
  "blocks": [
    {
      "type": "card",
      "title": "Flavor Profile",
      "content": "Rich, savory with hints of garlic and black pepper."
    },
    {
      "type": "nutrition_chart",
      "calories": 450,
      "protein": "28g",
      "carbs": "35g",
      "fat": "20g"
    },
    {
      "type": "checklist",
      "title": "Prep Checklist",
      "items": ["Chop onions thinly", "Preheat oven to 375°F", "Measure out spices"]
    },
    {
      "type": "chef_tips",
      "tips": [
        "Use a seasoned cast-iron skillet for best sear.",
        "Don't overcrowd the pan!"
      ]
    }
  ]
}
`;

// Helper: AI Generator or Mock Generator
async function generateRecipeFromAI(prompt, isRefinement = false, existingRecipe = null) {
  if (aiClient) {
    try {
      const userMessage = isRefinement
        ? `Refine this existing recipe JSON: ${JSON.stringify(existingRecipe)}\nModification Request: "${prompt}"\nReturn updated JSON strictly adhering to the schema.`
        : `Generate a recipe for ingredients/request: "${prompt}".`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          { role: 'user', parts: [{ text: SYSTEM_PROMPT + '\n\n' + userMessage }] }
        ],
        config: {
          temperature: 0.7,
          responseMimeType: 'application/json'
        }
      });

      const rawText = response.text;
      console.log('Received response from Gemini API');
      return rawText;
    } catch (err) {
      console.error('Gemini API Error:', err);
      throw new Error(`AI Provider Error: ${err.message}`);
    }
  }

  // MOCK MODE FALLBACK
  return generateMockRecipeJSON(prompt, isRefinement, existingRecipe);
}

// Generate rich mock recipe based on user input
function generateMockRecipeJSON(prompt, isRefinement = false, existingRecipe = null) {
  const cleanPrompt = (prompt || '').toLowerCase();

  let title = 'Artisanal Pantry Delight';
  let mainIng = 'Eggs & Vegetables';

  if (cleanPrompt.includes('chicken')) {
    title = 'Golden Garlic Butter Chicken Skillet';
    mainIng = 'Boneless Chicken Breast';
  } else if (cleanPrompt.includes('rice')) {
    title = 'Crispy Seasoned Fried Rice Bowl';
    mainIng = 'Leftover Rice';
  } else if (cleanPrompt.includes('pasta') || cleanPrompt.includes('noodle')) {
    title = 'Quick Creamy Garlic & Herb Pasta';
    mainIng = 'Pasta Noodles';
  } else if (cleanPrompt.includes('egg') || cleanPrompt.includes('spinach')) {
    title = 'Fluffy Spinach & Feta Omelette';
    mainIng = 'Fresh Eggs';
  }

  if (isRefinement && existingRecipe) {
    return JSON.stringify({
      ...existingRecipe,
      title: `${existingRecipe.title} (${prompt.slice(0, 20)})`,
      subtitle: `Refined: ${prompt}`,
      dietaryBadges: Array.from(new Set([...(existingRecipe.dietaryBadges || []), 'Custom Refined'])),
      blocks: [
        ...(existingRecipe.blocks || []),
        {
          type: 'card',
          title: 'Refinement Note',
          content: `Updated according to feedback: "${prompt}". Adjust cooking time as needed.`
        }
      ]
    });
  }

  return JSON.stringify({
    title: title,
    subtitle: `Custom craft recipe tailored for: "${prompt.slice(0, 50) || 'Your available ingredients'}"`,
    prepTimeMinutes: 12,
    cookTimeMinutes: 18,
    servings: 2,
    difficulty: 'Easy',
    dietaryBadges: ['High Protein', 'Pantry Friendly', 'Ready in 30 Min'],
    ingredients: [
      {
        id: 'ing_1',
        name: mainIng,
        amount: 2,
        unit: 'servings',
        category: 'Main Base',
        swaps: [
          { name: 'Firm Tofu', ratio: '200g', note: 'Great plant-based swap' },
          { name: 'Sliced Mushrooms', ratio: '1.5 cups', note: 'Adds deep umami flavor' }
        ]
      },
      {
        id: 'ing_2',
        name: 'Diced Onion & Garlic',
        amount: 1,
        unit: 'medium onion + 2 cloves',
        category: 'Aromatics',
        swaps: [
          { name: 'Shallots', ratio: '2 small', note: 'Sweeter & milder finish' },
          { name: 'Garlic Powder', ratio: '1 tsp', note: 'Pantry shortcut' }
        ]
      },
      {
        id: 'ing_3',
        name: 'Olive Oil / Butter',
        amount: 2,
        unit: 'tbsp',
        category: 'Cooking Fat',
        swaps: [
          { name: 'Avocado Oil', ratio: '2 tbsp', note: 'Higher smoke point' }
        ]
      },
      {
        id: 'ing_4',
        name: 'Soy Sauce or Pinch of Sea Salt & Pepper',
        amount: 1,
        unit: 'tbsp',
        category: 'Seasoning',
        swaps: [
          { name: 'Tamari', ratio: '1 tbsp', note: 'Gluten-free option' }
        ]
      }
    ],
    instructions: [
      {
        stepNumber: 1,
        text: 'Mise en place: Wash, dry, and chop aromatics and main ingredients into uniform pieces.',
        durationMinutes: 4,
        tip: 'Uniform cutting ensures everything cooks evenly.'
      },
      {
        stepNumber: 2,
        text: 'Heat skillet over medium-high heat with cooking fat until shimmering.',
        durationMinutes: 2,
        tip: 'A hot skillet prevents sticking and gives a good sear.'
      },
      {
        stepNumber: 3,
        text: 'Sauté aromatics until fragrant and golden brown (approx. 3 minutes).',
        durationMinutes: 3,
        tip: 'Add a tiny pinch of salt to draw out moisture.'
      },
      {
        stepNumber: 4,
        text: `Add ${mainIng} into the pan. Stir-fry and season generously until thoroughly cooked and piping hot.`,
        durationMinutes: 8,
        tip: 'Taste as you go and adjust salt/pepper to preference.'
      },
      {
        stepNumber: 5,
        text: 'Plate warm, garnish with fresh herbs or extra seasoning, and enjoy!',
        durationMinutes: 1,
        tip: 'Let rest for 1 minute before serving.'
      }
    ],
    blocks: [
      {
        type: 'card',
        title: 'Chef\'s Flavor Profile',
        content: 'Warm, savory, aromatic notes with balanced seasoning and crisp textural contrast.'
      },
      {
        type: 'nutrition_chart',
        calories: 380,
        protein: '24g',
        carbs: '28g',
        fat: '16g'
      },
      {
        type: 'checklist',
        title: 'Kitchen Equipment Needed',
        items: ['Non-stick skillet or wok', 'Cutting board & sharp knife', 'Spatula or tongs', 'Measuring spoons']
      },
      {
        type: 'chef_tips',
        tips: [
          'Store any leftovers in an airtight container for up to 3 days.',
          'Reheat in a pan over medium heat to maintain crisp texture rather than microwaving.'
        ]
      }
    ]
  });
}

// POST /api/generate
app.post('/api/generate', async (req, res) => {
  try {
    const { prompt, simulateError } = req.body;

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({ error: 'Ingredients or prompt cannot be empty.' });
    }

    // SIMULATED ERROR MODES FOR REPOSITORY / ASSIGNMENT DEMO EYES
    if (simulateError === 'malformed') {
      return res.json({ rawText: '{"title": "Broken JSON Recipe", "ingredients": [missing end bracket...' });
    }
    if (simulateError === 'wrong_shape') {
      return res.json({ rawText: JSON.stringify({ randomField: 'Not a recipe', numbers: [1, 2, 3] }) });
    }
    if (simulateError === 'server_500') {
      return res.status(500).json({ error: 'Simulated 500 Server Exception in AI Microservice.' });
    }
    if (simulateError === 'timeout') {
      // Intentionally stall response for 12 seconds
      await new Promise((resolve) => setTimeout(resolve, 12000));
    }

    // Normal generation flow
    const rawJSON = await generateRecipeFromAI(prompt);
    return res.json({
      rawText: rawJSON,
      meta: {
        isMock: !aiClient,
        generatedAt: new Date().toISOString()
      }
    });
  } catch (err) {
    console.error('Generation Endpoint Error:', err);
    return res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
});

// POST /api/refine
app.post('/api/refine', async (req, res) => {
  try {
    const { currentRecipe, instruction } = req.body;

    if (!currentRecipe || !instruction) {
      return res.status(400).json({ error: 'Missing current recipe or refinement instruction.' });
    }

    const rawJSON = await generateRecipeFromAI(instruction, true, currentRecipe);
    return res.json({
      rawText: rawJSON,
      meta: {
        isMock: !aiClient,
        refinedAt: new Date().toISOString()
      }
    });
  } catch (err) {
    console.error('Refinement Endpoint Error:', err);
    return res.status(500).json({ error: err.message || 'Failed to refine recipe.' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Fridge-to-Recipe Backend Proxy running on http://localhost:${PORT}`);
});
