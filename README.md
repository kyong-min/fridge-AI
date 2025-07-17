# 냉장고 파먹기 — Fridge Cleaner

> Snap your fridge. Know what to cook.

An AI-powered web app that turns a single fridge photo into personalized recipe recommendations. Upload a photo, review the detected ingredients, fill in your kitchen setup and dietary preferences, and get five tailored recipes — complete with step-by-step instructions, calorie counts, and allergen warnings.

---

## Demo Flow

```
📷 Upload fridge photo
        ↓
🤖 Gemini Vision detects ingredients
        ↓
✏️  Review & edit ingredient list
        ↓
⚙️  Survey: equipment · allergies · dietary prefs
        ↓
🍳 5 personalized recipes generated
```

---

## Features

| | Feature |
|---|---|
| 📸 | **Drag-and-drop image upload** with live preview |
| 🧠 | **AI ingredient recognition** via Gemini Vision API |
| ✏️ | **Editable ingredient list** — add missing items, remove false positives |
| 🍴 | **Kitchen equipment survey** — only recommends recipes you can actually make |
| 🚫 | **Allergy & dietary filter** — vegetarian, vegan, halal, gluten-free, and more |
| 🍽️ | **5 recipe cards** with cooking steps, time, calories, and allergens |
| 🔄 | **Auto-retry with model fallback** — survives Gemini 503s gracefully |
| 🌐 | **Backend image proxy** — serves food photos server-side, bypassing hotlink protection |
| 🎨 | **Immersive UI** — 3D card tilt, parallax kitchen scene, floating food characters, magnetic buttons, custom cursor |

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript |
| **Styling** | Inline styles, Noto Serif KR, CSS animations |
| **Backend** | Python 3.10, FastAPI, Uvicorn |
| **AI — Cloud** | Google Gemini Vision (gemini-3.5-flash-lite) |
| **AI — Local** | Ollama (llama3.2-vision + qwen2.5:7b) |
| **AI — On-device** | Apple MLX (Qwen2.5-VL-7B, M-series optimized) |
| **Infra** | Docker, Docker Compose, GCP Cloud Run |

---

## Architecture

```
┌─────────────────────────────────────────┐
│              Browser (Next.js)          │
│  Upload → Ingredients → Survey → Cards  │
└───────────────────┬─────────────────────┘
                    │ HTTP
┌───────────────────▼─────────────────────┐
│              FastAPI Backend            │
│                                         │
│  POST /analyze-fridge                   │  ──▶  Gemini Vision
│  POST /get-recipes                      │  ──▶  Gemini / Ollama / MLX
│  GET  /recipe-image-proxy               │  ──▶  DuckDuckGo / Wikipedia / Unsplash
│  GET  /health                           │
└─────────────────────────────────────────┘
```

**Image proxy** fetches food photos server-side (DuckDuckGo → Korean Wikipedia → Unsplash) and streams them back as bytes, cleanly bypassing browser hotlink restrictions and CORS issues.

**Model fallback chain** — when the primary Gemini model returns a 503, the backend retries up to 3 times with exponential backoff, then cascades through fallback models automatically.

---

## Project Structure

```
fridge-cleaner/
├── app.py                  # FastAPI app, endpoints, image proxy
├── backends.py             # Gemini / Ollama / MLX inference backends
├── requirements.txt
├── Dockerfile
├── docker-compose.yml
├── .env                    # API keys and config (not committed)
└── frontend/
    └── src/
        ├── app/
        │   ├── page.tsx    # Main page — all UI steps and state machine
        │   ├── layout.tsx  # Root layout, font loading
        │   └── globals.css
        ├── components/
        │   ├── FridgeUploader.tsx   # SMEG-styled fridge upload widget
        │   ├── IngredientTags.tsx   # Editable ingredient chip list
        │   ├── SurveyStep.tsx       # Equipment / allergy / dietary survey
        │   ├── RecipeCard.tsx       # 3D-tilt recipe card with expandable steps
        │   └── FoodCharacters.tsx   # Floating SVG food illustrations
        └── lib/
            ├── api.ts       # Typed API client
            └── types.ts     # Shared TypeScript interfaces
```

---

## Getting Started

### Prerequisites

- **Gemini API key** — get one free at [Google AI Studio](https://aistudio.google.com/app/apikey)
- Docker + Docker Compose **or** Python 3.10+ and Node.js 20+

### 1. Configure environment

```bash
# Copy the example and fill in your key
cp .env.example .env
```

```env
# .env
GEMINI_API_KEY=your_key_here
MODEL_NAME=gemini-3.5-flash-lite
INFERENCE_BACKEND=gemini
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### 2a. Run with Docker (recommended)

```bash
docker-compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| Swagger UI | http://localhost:8000/docs |

### 2b. Run manually

**Backend**

```bash
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

**Frontend**

```bash
cd frontend
npm install
NEXT_PUBLIC_API_URL=http://localhost:8000 npm run dev
```

---

## API Reference

### `POST /analyze-fridge`

Upload a fridge image and receive a list of detected ingredients.

**Request** — `multipart/form-data`

| Field | Type | Description |
|---|---|---|
| `file` | image/* | Fridge photo (max 10 MB) |

**Response**

```json
{
  "ingredients": ["egg", "milk", "spinach", "garlic"],
  "backend": "Gemini (gemini-3.5-flash-lite)"
}
```

---

### `POST /get-recipes`

Generate recipe recommendations from an ingredient list with optional constraints.

**Request** — `application/json`

```json
{
  "ingredients": ["egg", "milk", "spinach"],
  "equipment": ["frying pan", "microwave"],
  "allergies": ["nuts", "shellfish"],
  "dietary": ["vegetarian"]
}
```

**Response**

```json
{
  "recipes": [
    {
      "name": "Spinach Omelette",
      "description": "A quick, protein-rich breakfast.",
      "required_ingredients": ["egg", "spinach", "milk"],
      "steps": ["Whisk eggs with milk.", "Sauté spinach.", "Pour egg mixture and fold."],
      "calories": 320,
      "cooking_time": "10 min",
      "allergens": ["egg", "milk"]
    }
  ],
  "backend": "Gemini (gemini-3.5-flash-lite)"
}
```

---

### `GET /recipe-image-proxy?name={dish_name}`

Fetches and returns a food photo for the given dish name. Searches DuckDuckGo → Korean Wikipedia → Unsplash as a fallback chain. Results are cached in memory.

---

### `GET /health`

```json
{ "status": "ok", "backend": "Gemini (gemini-3.5-flash-lite)" }
```

---

## AI Backends

Switch backends by setting `INFERENCE_BACKEND` in `.env`.

| Backend | Value | Notes |
|---|---|---|
| Google Gemini | `gemini` | Default. Requires `GEMINI_API_KEY`. Includes auto-retry + model fallback on 503. |
| Ollama | `ollama` | Local. Requires Ollama running with `llama3.2-vision` and `qwen2.5:7b`. |
| Apple MLX | `mlx` | On-device. M-series Macs only. Downloads Qwen2.5-VL-7B-4bit (~4.5 GB) on first run. |

**Gemini fallback order** (auto-triggered on 503):
```
gemini-3.5-flash-lite → gemini-3.1-flash-lite → gemini-flash-lite-latest → gemini-2.0-flash-lite
```

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `GEMINI_API_KEY` | — | Google Gemini API key (required for gemini backend) |
| `MODEL_NAME` | `gemini-2.0-flash` | Primary Gemini model name |
| `INFERENCE_BACKEND` | `gemini` | Active backend: `gemini`, `ollama`, or `mlx` |
| `ALLOWED_ORIGINS` | `*` | Comma-separated CORS origins |
| `OLLAMA_HOST` | `http://localhost:11434` | Ollama server URL |
| `OLLAMA_VISION_MODEL` | `llama3.2-vision:11b` | Ollama vision model |
| `OLLAMA_TEXT_MODEL` | `qwen2.5:7b` | Ollama text model |
| `MLX_MODEL` | `mlx-community/Qwen2.5-VL-7B-Instruct-4bit` | MLX model ID |

---

## Author

**Kyungmin Kang**  
AI Engineering · Vision · NLP · Production AI Systems  
digd6382@gmail.com
