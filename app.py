import asyncio
import logging
import os
import sys
import urllib.parse
from contextlib import asynccontextmanager
from typing import List, Optional

import requests
from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator
import re

_IMAGE_CACHE: dict = {}

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
logger = logging.getLogger(__name__)

INFERENCE_BACKEND = os.getenv("INFERENCE_BACKEND", "gemini")
MAX_IMAGE_SIZE = 10 * 1024 * 1024
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

_IMAGE_CACHE_MAX = 500       # max unique entries before eviction


# ── 앱 시작/종료 시 백엔드 초기화 ──────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    from backends import get_backend
    logger.info("백엔드 초기화: %s", INFERENCE_BACKEND)
    try:
        app.state.backend = get_backend(INFERENCE_BACKEND)
        logger.info("백엔드 준비 완료: %s", app.state.backend.name)
    except Exception as e:
        logger.error("백엔드 초기화 실패: %s", e)
        sys.exit(1)
    yield


app = FastAPI(
    title="냉장고 파먹기 API",
    description="냉장고 사진 → 재료 인식 → 레시피 추천 (Gemini / Ollama / MLX 지원)",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Pydantic 모델 ────────────────────────────────────────────

class IngredientResponse(BaseModel):
    ingredients: List[str]
    backend: str


class RecipeRequest(BaseModel):
    ingredients: List[str]
    equipment: List[str] = []
    allergies: List[str] = []
    dietary: List[str] = []


class Recipe(BaseModel):
    name: str
    description: str
    required_ingredients: List[str]
    steps: List[str]
    calories: Optional[int] = None
    cooking_time: str
    allergens: List[str]

    @field_validator("calories", mode="before")
    @classmethod
    def parse_calories(cls, v):
        if v is None:
            return None
        if isinstance(v, str):
            m = re.search(r"\d+", v)
            return int(m.group()) if m else None
        return v


class RecipeResponse(BaseModel):
    recipes: List[Recipe]
    backend: str


# ── 엔드포인트 ────────────────────────────────────────────────

def _cache_set(cache: dict, key: str, value) -> None:
    if len(cache) >= _IMAGE_CACHE_MAX:
        try:
            cache.pop(next(iter(cache)))
        except StopIteration:
            pass
    cache[key] = value


def _sync_fetch_image(name: str) -> str:
    """Synchronous helper: tries DuckDuckGo → Korean Wikipedia → Unsplash."""
    if name in _IMAGE_CACHE:
        return _IMAGE_CACHE[name]

    # 1. DuckDuckGo unofficial image search
    try:
        query = f"{name} 음식"
        encoded_query = urllib.parse.quote(query)
        headers = {
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        }
        html_res = requests.get(
            f"https://duckduckgo.com/?q={encoded_query}&t=h_&iax=images&ia=images",
            headers=headers,
            timeout=8,
        )
        vqd = None
        for pattern in [r'vqd=([0-9-]+)', r'"vqd"\s*:\s*"([^"]+)"']:
            m = re.search(pattern, html_res.text)
            if m:
                vqd = m.group(1)
                break
        if vqd:
            img_res = requests.get(
                f"https://duckduckgo.com/i.js?q={encoded_query}&vqd={vqd}&o=json&p=1",
                headers={**headers, "Referer": "https://duckduckgo.com/"},
                timeout=8,
            )
            img_data = img_res.json()
            results = img_data.get("results", [])
            if results:
                url = results[0].get("thumbnail") or results[0].get("image")
                if url:
                    _cache_set(_IMAGE_CACHE, name, url)
                    return url
    except Exception as e:
        logger.debug("DuckDuckGo image fetch failed for %s: %s", name, e)

    # 2. Korean Wikipedia thumbnail
    try:
        wiki_res = requests.get(
            f"https://ko.wikipedia.org/api/rest_v1/page/summary/{urllib.parse.quote(name)}",
            timeout=6,
        )
        if wiki_res.ok:
            data = wiki_res.json()
            thumb = data.get("thumbnail", {}).get("source")
            if thumb:
                thumb = re.sub(r'/\d+px-', '/400px-', thumb)
                _cache_set(_IMAGE_CACHE, name, thumb)
                return thumb
    except Exception as e:
        logger.debug("Wikipedia image fetch failed for %s: %s", name, e)

    # 3. Unsplash source fallback
    url = f"https://source.unsplash.com/600x400/?{urllib.parse.quote(name)},food"
    _cache_set(_IMAGE_CACHE, name, url)
    return url


async def _fetch_food_image(name: str) -> str:
    return await asyncio.to_thread(_sync_fetch_image, name)


_IMAGE_BYTES_CACHE: dict = {}   # name → (bytes, content_type)

def _download_image_bytes(url: str) -> tuple:
    r = requests.get(url, timeout=10, headers={
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
        "Referer": "https://duckduckgo.com/",
        "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
    }, allow_redirects=True)
    r.raise_for_status()
    ct = r.headers.get("content-type", "image/jpeg").split(";")[0]
    return r.content, ct


@app.get("/recipe-image-proxy", tags=["레시피"])
async def recipe_image_proxy(name: str):
    """음식 이미지를 서버에서 직접 프록시해 반환합니다."""
    from fastapi.responses import Response as FastResponse
    if name in _IMAGE_BYTES_CACHE:
        data, ct = _IMAGE_BYTES_CACHE[name]
        return FastResponse(content=data, media_type=ct)
    url = await _fetch_food_image(name)
    try:
        data, ct = await asyncio.to_thread(_download_image_bytes, url)
        _cache_set(_IMAGE_BYTES_CACHE, name, (data, ct))
        return FastResponse(content=data, media_type=ct)
    except Exception as e:
        logger.warning("이미지 프록시 실패 (%s → %s): %s", name, url, e)
        raise HTTPException(status_code=404, detail="이미지를 가져올 수 없습니다.")


@app.get("/health", tags=["상태"])
def health():
    backend = getattr(app.state, "backend", None)
    return {"status": "ok", "backend": getattr(backend, "name", "unknown")}


@app.post("/analyze-fridge", response_model=IngredientResponse, tags=["분석"])
async def analyze_fridge(file: UploadFile = File(...)):
    """냉장고 사진을 받아 식재료 목록을 반환합니다."""
    image_bytes = await file.read()

    if len(image_bytes) > MAX_IMAGE_SIZE:
        raise HTTPException(status_code=413, detail="이미지 크기는 10MB 이하여야 합니다.")
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="이미지 파일만 업로드할 수 있습니다.")

    logger.info("재료 분석 요청: %s (%d bytes) [%s]", file.filename, len(image_bytes), INFERENCE_BACKEND)

    try:
        result = app.state.backend.analyze(image_bytes, file.content_type)
    except Exception as e:
        logger.error("재료 분석 실패: %s", e)
        raise HTTPException(status_code=502, detail=str(e))

    logger.info("재료 인식 완료: %d개 — %s", len(result.ingredients), result.ingredients)
    return IngredientResponse(ingredients=result.ingredients, backend=result.backend)


@app.post("/get-recipes", response_model=RecipeResponse, tags=["레시피"])
async def get_recipes(request: RecipeRequest):
    """재료 목록을 받아 레시피 3가지를 반환합니다."""
    if not request.ingredients:
        raise HTTPException(status_code=400, detail="재료 목록이 비어 있습니다.")

    logger.info("레시피 생성 요청: %s [%s]", request.ingredients, INFERENCE_BACKEND)

    try:
        result = app.state.backend.get_recipes(
            request.ingredients,
            equipment=request.equipment or None,
            allergies=request.allergies or None,
            dietary=request.dietary or None,
        )
    except Exception as e:
        logger.error("레시피 생성 실패: %s", e)
        raise HTTPException(status_code=502, detail=str(e))

    recipes = []
    for r in result.recipes:
        try:
            recipes.append(Recipe(**r))
        except Exception as e:
            logger.warning("레시피 파싱 스킵: %s — %s", e, r)

    logger.info("레시피 생성 완료: %d개", len(recipes))
    return RecipeResponse(recipes=recipes, backend=result.backend)
