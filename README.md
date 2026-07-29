<div align="center">

# 🥘 Fridge-to-Recipe

### Turn whatever's in your fridge into a chef-quality meal — in seconds.

![Next.js](https://img.shields.io/badge/Next.js_14-App_Router-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-06B6D4?style=for-the-badge&logo=tailwindcss)
![Zod](https://img.shields.io/badge/Zod-3.x-7B66FF?style=for-the-badge&logo=zod)
![Gemini](https://img.shields.io/badge/Google_Gemini-AI-4285F4?style=for-the-badge&logo=google)

</div>

---

## 📖 Project Overview

**Fridge-to-Recipe** is a full-stack AI-powered web application built with **Next.js 14 App Router**, **TypeScript**, **Tailwind CSS**, and **Zod**. Users enter a free-form list of ingredients they have on hand, and the application generates a structured, interactive recipe — complete with a **dynamic serving scaler**, **step-by-step checklist with a live progress bar**, and **intelligent ingredient substitution cards**.

### Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5.x |
| Styling | Tailwind CSS 3.x |
| Schema Validation | Zod 3.x |
| AI Provider | Google Gemini (`gemini-2.5-flash`) |
| Icons | Lucide React |
| Runtime | Node.js 18+ |

### Key Architecture Decisions

- **API Route Protection**: The LLM API key (`GEMINI_API_KEY`) is stored exclusively in `.env.local` and is accessed only within the `app/api/generate-recipe/route.ts` server-side route. It is never referenced in any client component, preventing key exposure in the browser bundle.
- **Strict Zod Runtime Validation**: All AI-generated output is validated at runtime against a strict `RecipeSchema` using `RecipeSchema.safeParse()`. TypeScript types alone are insufficient for this — Zod provides actual runtime enforcement of field types (e.g., ensuring `servings` is a `number`, not a string).
- **Mock Fallback Pipeline**: When no API key is present in `.env.local`, the server returns a fully structured, schema-compliant mock recipe, enabling immediate local development and testing without requiring API credits.
- **Race Condition Guard**: A custom `useRecipeGenerator` hook uses `AbortController` to cancel any inflight API request when a new request is initiated. A monotonically incrementing request ID prevents out-of-order stale responses from corrupting UI state.
- **Stage-based Development**: The application was built across 5 incremental stages (Setup → Schema → Interactive UI → Resilience → Documentation) to ensure each layer was production-validated before proceeding.

---

## ⚙️ Local Setup Instructions

### Prerequisites

- **Node.js** v18.0+ ([download](https://nodejs.org))
- **npm** v9.0+
- *(Optional)* A **Google Gemini API Key** for live recipe generation. The app works fully in mock mode without one.

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/your-username/fridge-to-recipe.git
cd fridge-to-recipe

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.local.example .env.local
```

Open `.env.local` and populate your API key *(optional — app works offline with mock data)*:
```env
# .env.local
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

```bash
# 4. Start the development server
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

> **Note**: Without `GEMINI_API_KEY` set, the application automatically falls back to structured mock recipe data. The full interactive workspace (servings scaler, ingredient swaps, step progress) remains fully functional.

---

## 🤖 AI-Usage Note

This project was developed in collaboration with **AI coding assistants**. Below is an honest breakdown of how AI tools were used:

| Usage Area | Details |
|---|---|
| **Architecture Planning** | AI assisted with planning the stage-by-stage implementation structure, identifying the correct Next.js App Router patterns, and deciding on Zod for runtime validation vs. TypeScript types alone. |
| **Scaffolding** | Initial file structure, API route scaffold, and component boilerplate were generated with AI assistance, then reviewed and modified. |
| **Prompt Engineering** | The Master Chef System Prompt — which instructs the LLM to return strictly raw JSON adhering to `RecipeSchema` — was iteratively refined using AI collaboration to improve reliability and prevent schema deviations. |
| **UI Design** | Glassmorphism panel styling, animated skeleton loaders, and responsive Tailwind grid layouts were designed collaboratively with AI, then manually reviewed for mobile responsiveness and accessibility compliance. |
| **Bug Fixing** | AI tools helped identify edge cases such as `AbortError` silencing, stale request ID tracking patterns, and the correct pattern for cleaning up `AbortController` in React component unmount effects. |
| **Documentation** | This README and the demo script were drafted with AI assistance, then reviewed for accuracy against the actual codebase. |

> **Developer Role**: All AI-generated code was reviewed, understood, tested, and adapted by the developer. No AI output was committed to the project without human review and validation.

---

## 🛡️ AI Resilience & Edge-Case Strategy

The application implements a multi-layer strategy to handle unreliable AI model outputs:

### 1. Input Validation (Zod — Server Side)
Before calling the LLM, all incoming request bodies are validated against `GenerateRecipeInputSchema`. Invalid inputs (empty strings, payloads over 1000 characters, or malformed JSON bodies) are rejected with an HTTP **400 Bad Request** before the AI is ever invoked.

### 2. JSON Parsing Guard
Raw LLM text output is processed through `JSON.parse()` inside a `try/catch` block. LLMs occasionally produce:
- Truncated JSON
- Markdown code fences (` ```json ... ``` `)
- Conversational preamble before the JSON object

Code fences are stripped before parsing. A `SyntaxError` during `JSON.parse` triggers an HTTP **422 Unprocessable Entity** response.

### 3. Zod Schema Validation (Runtime Type Enforcement)
After JSON parsing succeeds, the parsed object is evaluated against `RecipeSchema.safeParse()`. This catches structural issues TypeScript cannot, such as:
- `"servings": "two"` instead of `"servings": 2`
- Missing required fields like `steps` or `ingredients`
- Ingredients without numeric `amount` values

Failures here also return HTTP **422** with structured `fieldErrors` for debugging.

### 4. Mock Fallback Pipeline
If no `GEMINI_API_KEY` is configured, or if the external API call itself fails (e.g., network error, quota exceeded), the server automatically falls back to a deterministic, schema-compliant mock recipe. This response is flagged with `isMock: true` and surfaced to the user via an amber-coloured status banner.

### 5. AbortController — Race Condition & Stale Response Guard
Implemented in `hooks/useRecipeGenerator.ts`:
- **Cancellation**: Each new `generateRecipe()` call aborts the previous `AbortController`, cancelling any active `fetch` request.
- **Stale Response Guard**: A monotonically incrementing `activeRequestIdRef` ensures that if a slow previous request completes after a newer one was initiated, its response is silently dropped rather than overwriting the newer result.
- **Unmount Cleanup**: A `useEffect` cleanup function aborts the active request if the component unmounts mid-fetch.

### 6. Client-Side Error UI
The `ErrorCard` component displays:
- A human-readable explanation of what failed
- The HTTP status code and error code (`MALFORMED_AI_OUTPUT`, `INVALID_INPUT`, `INTERNAL_ERROR`)
- An expandable technical section with Zod field errors and raw model output
- A prominent **"Try Again (Retry)"** button that re-executes the last request without requiring re-entry of ingredients

---

## ⏱️ Time Spent & Roadmap

### Time Investment Breakdown (~8 hours total)

| Stage | Description | Time |
|---|---|---|
| **Stage 1** | Project setup, Next.js scaffold, `.env.local` protection, server API route, basic frontend | ~1.5 hrs |
| **Stage 2** | Zod schema definition, Master Chef prompt engineering, JSON parsing & 422 validation pipeline, debug viewer | ~2 hrs |
| **Stage 3** | Servings Scaler component, Checkable Steps with progress bar, Ingredient Swaps, unified RecipeView dashboard | ~2 hrs |
| **Stage 4** | `useRecipeGenerator` custom hook, `AbortController` race guard, Skeleton loader, Error Card with retry, Idle state, mobile audit | ~1.5 hrs |
| **Stage 5** | README, audit checklist, demo script, packaging | ~1 hr |

### What I Would Build Next (Roadmap)

- **Streaming Responses**: Replace the current full-response-wait approach with streamed token output using the Gemini Streaming API. This would enable a word-by-word progressive recipe reveal, dramatically improving perceived performance.
- **Session Persistence**: Save generated recipes to `localStorage` or a database (e.g., Supabase, PlanetScale) so users can recall past recipes across browser sessions.
- **Multi-recipe Comparison**: Allow users to generate 2–3 recipe variations from the same ingredients and compare them side-by-side.
- **Image Generation**: Integrate an image generation API (e.g., Gemini Imagen, DALL·E 3) to render a photorealistic dish preview above the recipe.
- **Nutritional Analysis Panel**: Call a nutrition API (e.g., Edamam, USDA FoodData Central) to append per-serving macro and calorie breakdowns.
- **Share & Export**: Enable users to copy a shareable recipe link or export the recipe as a formatted PDF.
- **Voice Input**: Integrate the Web Speech API for hands-free ingredient dictation — especially useful in kitchen environments.

### Known Limitations

- **AI Output Consistency**: While the system prompt enforces strict JSON output, LLM responses can occasionally be non-deterministic. The fallback pipeline mitigates impact, but a retry-with-backoff strategy would improve reliability for the live API path.
- **No Streaming**: The full recipe JSON is generated and returned as a single response, causing a noticeable loading pause without a streaming alternative.
- **No Auth / Persistence**: Recipes are session-only. Refreshing the page clears the current recipe.

---

## 📁 Project Structure

```
fridge-to-recipe/
├── app/
│   ├── api/generate-recipe/route.ts  # ← Server API route (protected, key never exposed)
│   ├── globals.css                    # Global styles & glassmorphism utilities
│   ├── layout.tsx                     # Root layout with metadata
│   └── page.tsx                       # Main application page
├── components/
│   ├── Header.tsx                     # Sticky responsive header
│   ├── RecipeForm.tsx                 # Ingredient input form (mobile touch-audited)
│   ├── RecipeView.tsx                 # Main interactive workspace dashboard
│   ├── ServingsScaler.tsx             # Dynamic serving adjuster
│   ├── RecipeSteps.tsx                # Checkable steps with progress bar
│   ├── IngredientSwaps.tsx            # Substitution swap cards
│   ├── RecipeSkeleton.tsx             # Animated skeleton loader
│   ├── ErrorCard.tsx                  # Actionable error card with retry
│   └── IdleState.tsx                  # Welcome state with sample prompts
├── hooks/
│   └── useRecipeGenerator.ts          # AbortController + race guard + state
├── lib/
│   ├── schemas.ts                     # Zod RecipeSchema + TypeScript types
│   └── utils.ts                       # formatQuantity() fraction formatter
├── .env.local.example                 # Key template (never commit .env.local)
└── package.json
```

---

## 📄 License

MIT © 2024
