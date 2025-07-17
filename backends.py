"""
냉장고 파먹기 — 추론 백엔드
  gemini  : Google Gemini API (기본값, 인터넷 필요)
  ollama  : 로컬 Ollama (llama3.2-vision:11b + qwen2.5:7b)
  mlx     : Apple MLX (Qwen2.5-VL-7B, M-시리즈 최적화, 오프라인)
"""

import base64
import json
import logging
import os
import re
import tempfile
import time
from dataclasses import dataclass, field
from typing import List, Optional

import requests

logger = logging.getLogger(__name__)


# ── 공통 타입 ────────────────────────────────────────────────

@dataclass
class AnalyzeResult:
    ingredients: List[str]
    elapsed: float
    backend: str
    tps: Optional[float] = None          # tokens/sec (MLX에서 측정)
    token_count: Optional[int] = None


@dataclass
class RecipeResult:
    recipes: List[dict]
    elapsed: float
    backend: str
    tps: Optional[float] = None
    token_count: Optional[int] = None


def _extract_json(text: str) -> dict:
    """LLM 응답에서 JSON 블록을 추출. { } 사이 내용만 파싱."""
    text = text.strip()
    m = re.search(r'\{.*\}', text, re.DOTALL)
    if not m:
        raise ValueError(f"JSON 블록 없음: {text[:200]}")
    return json.loads(m.group())


def _recipe_prompt(
    ingredients: List[str],
    equipment: Optional[List[str]] = None,
    allergies: Optional[List[str]] = None,
    dietary: Optional[List[str]] = None,
) -> str:
    ingredient_str = ", ".join(ingredients)
    constraints = []
    if equipment:
        constraints.append(f"사용 가능한 도구: {', '.join(equipment)}")
    if allergies:
        constraints.append(f"알레르기 제외: {', '.join(allergies)}")
    if dietary:
        constraints.append(f"식이 제한: {', '.join(dietary)}")
    constraint_block = ""
    if constraints:
        constraint_block = "\n" + "\n".join(constraints) + "\n"
    return (
        f"다음 재료로 만들 수 있는 요리 5가지를 추천해줘.\n재료: {ingredient_str}\n"
        f"{constraint_block}\n"
        "반드시 아래 JSON 형식으로만 반환해. 다른 텍스트 없이:\n"
        '{"recipes":[{"name":"요리이름","description":"한줄설명",'
        '"required_ingredients":["재료1"],"steps":["1단계","2단계"],'
        '"calories":450,"cooking_time":"15분","allergens":["알레르기"]}]}'
    )


# ── Gemini ───────────────────────────────────────────────────

_GEMINI_FALLBACK_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-2.0-flash-lite",
]

class GeminiBackend:
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        if not self.api_key:
            raise EnvironmentError("GEMINI_API_KEY 환경변수가 없습니다.")
        primary = os.getenv("MODEL_NAME", "gemini-2.0-flash")
        self.name = f"Gemini ({primary})"
        self._models = [primary] + [m for m in _GEMINI_FALLBACK_MODELS if m != primary]

    @staticmethod
    def _model_url(model: str) -> str:
        return f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"

    def _call(self, payload: dict) -> str:
        last_exc: object = None
        for model in self._models:
            url = self._model_url(model)
            for attempt in range(3):
                try:
                    res = requests.post(
                        url,
                        headers={"Content-Type": "application/json"},
                        params={"key": self.api_key},
                        json=payload,
                        timeout=60,
                    )
                    if res.status_code == 503:
                        wait = 0.5 * (attempt + 1)
                        logger.warning("503 from %s (attempt %d/3), %.1fs 후 재시도", model, attempt + 1, wait)
                        time.sleep(wait)
                        last_exc = f"503 from {model}"
                        continue
                    res.raise_for_status()
                    return res.json()["candidates"][0]["content"]["parts"][0]["text"]
                except Exception as e:
                    last_exc = e
                    break
            logger.warning("모델 %s 실패, 다음 모델로 전환", model)
        raise RuntimeError(f"모든 Gemini 모델 실패: {last_exc}")

    def analyze(self, image_bytes: bytes, mime_type: str) -> AnalyzeResult:
        t0 = time.perf_counter()
        payload = {
            "contents": [{"parts": [
                {"inline_data": {"mime_type": mime_type, "data": base64.b64encode(image_bytes).decode()}},
                {"text": '냉장고 사진에서 보이는 식재료를 모두 찾아줘. {"ingredients":["재료1",...]} 형식 JSON만 반환.'},
            ]}],
            "generationConfig": {"response_mime_type": "application/json"},
        }
        text = self._call(payload)
        data = json.loads(text)
        return AnalyzeResult(
            ingredients=data.get("ingredients", []),
            elapsed=time.perf_counter() - t0,
            backend=self.name,
        )

    def get_recipes(
        self,
        ingredients: List[str],
        equipment: Optional[List[str]] = None,
        allergies: Optional[List[str]] = None,
        dietary: Optional[List[str]] = None,
    ) -> RecipeResult:
        t0 = time.perf_counter()
        payload = {
            "contents": [{"parts": [{"text": _recipe_prompt(ingredients, equipment, allergies, dietary)}]}],
            "generationConfig": {"response_mime_type": "application/json"},
        }
        text = self._call(payload)
        data = json.loads(text)
        return RecipeResult(
            recipes=data.get("recipes", []),
            elapsed=time.perf_counter() - t0,
            backend=self.name,
        )


# ── Ollama ───────────────────────────────────────────────────

class OllamaBackend:
    name = "Ollama (llama3.2-vision + qwen2.5:7b)"
    VISION_MODEL = os.getenv("OLLAMA_VISION_MODEL", "llama3.2-vision:11b")
    TEXT_MODEL = os.getenv("OLLAMA_TEXT_MODEL", "qwen2.5:7b")
    BASE_URL = os.getenv("OLLAMA_HOST", "http://localhost:11434")

    def __init__(self):
        try:
            requests.get(f"{self.BASE_URL}/api/tags", timeout=3).raise_for_status()
        except Exception as e:
            raise ConnectionError(f"Ollama 서버 연결 실패 ({self.BASE_URL}): {e}")

    def _generate(self, model: str, prompt: str, images: Optional[List[str]] = None) -> str:
        payload: dict = {
            "model": model,
            "prompt": prompt,
            "stream": False,
            "options": {"temperature": 0.1, "num_predict": 1024},
        }
        if images:
            payload["images"] = images
        res = requests.post(f"{self.BASE_URL}/api/generate", json=payload, timeout=180)
        res.raise_for_status()
        return res.json()["response"]

    def analyze(self, image_bytes: bytes, mime_type: str) -> AnalyzeResult:
        t0 = time.perf_counter()
        b64 = base64.b64encode(image_bytes).decode()
        prompt = (
            "Look at this refrigerator photo. Find ALL visible food ingredients.\n"
            'Return ONLY this JSON (no other text): {"ingredients":["item1","item2"]}\n'
            "Use Korean ingredient names."
        )
        text = self._generate(self.VISION_MODEL, prompt, images=[b64])
        data = _extract_json(text)
        return AnalyzeResult(
            ingredients=data.get("ingredients", []),
            elapsed=time.perf_counter() - t0,
            backend=self.name,
        )

    def get_recipes(
        self,
        ingredients: List[str],
        equipment: Optional[List[str]] = None,
        allergies: Optional[List[str]] = None,
        dietary: Optional[List[str]] = None,
    ) -> RecipeResult:
        t0 = time.perf_counter()
        text = self._generate(self.TEXT_MODEL, _recipe_prompt(ingredients, equipment, allergies, dietary))
        data = _extract_json(text)
        return RecipeResult(
            recipes=data.get("recipes", []),
            elapsed=time.perf_counter() - t0,
            backend=self.name,
        )


# ── MLX (Apple Silicon 최적화) ───────────────────────────────

class MLXBackend:
    """
    Qwen2.5-VL-7B-Instruct 4bit 양자화 모델.
    Metal GPU를 직접 사용 — M4에서 가장 빠른 로컬 추론.
    첫 실행 시 모델 다운로드 (~4.5GB).
    """
    name = "MLX Qwen2.5-VL-7B (로컬)"
    MODEL_ID = os.getenv("MLX_MODEL", "mlx-community/Qwen2.5-VL-7B-Instruct-4bit")

    def __init__(self):
        try:
            from mlx_vlm import load, generate
            from mlx_vlm.prompt_utils import apply_chat_template
            from mlx_vlm.utils import load_config
        except ImportError:
            raise ImportError("pip install mlx-vlm 후 재시도하세요.")

        logger.info("MLX 모델 로딩 중: %s (최초 실행 시 약 4.5GB 다운로드)", self.MODEL_ID)
        t0 = time.perf_counter()
        self._model, self._processor = load(self.MODEL_ID)
        self._config = load_config(self.MODEL_ID)
        self._generate = generate
        self._apply_chat_template = apply_chat_template
        logger.info("MLX 모델 로딩 완료 (%.1fs)", time.perf_counter() - t0)

    def _run(self, prompt: str, image_path: Optional[str] = None) -> tuple[str, float, int]:
        """(생성 텍스트, tokens/sec, 토큰 수) 반환"""
        formatted = self._apply_chat_template(
            self._processor, self._config, prompt,
            num_images=1 if image_path else 0,
        )
        result = self._generate(
            self._model, self._processor, formatted,
            image=image_path,
            max_tokens=1024,
            verbose=False,
        )
        return result.text, result.generation_tps, result.generation_tokens

    def analyze(self, image_bytes: bytes, mime_type: str) -> AnalyzeResult:
        t0 = time.perf_counter()
        ext = mime_type.split("/")[-1].replace("jpeg", "jpg")
        with tempfile.NamedTemporaryFile(suffix=f".{ext}", delete=False) as f:
            f.write(image_bytes)
            tmp = f.name
        try:
            prompt = (
                "냉장고 사진에서 보이는 모든 식재료를 찾아줘.\n"
                '{"ingredients":["재료1","재료2"]} 형식 JSON만 반환. 다른 텍스트 없이.'
            )
            text, tps, tokens = self._run(prompt, image_path=tmp)
        finally:
            os.unlink(tmp)
        data = _extract_json(text)
        return AnalyzeResult(
            ingredients=data.get("ingredients", []),
            elapsed=time.perf_counter() - t0,
            backend=self.name,
            tps=round(tps, 1),
            token_count=tokens,
        )

    def get_recipes(
        self,
        ingredients: List[str],
        equipment: Optional[List[str]] = None,
        allergies: Optional[List[str]] = None,
        dietary: Optional[List[str]] = None,
    ) -> RecipeResult:
        t0 = time.perf_counter()
        text, tps, tokens = self._run(_recipe_prompt(ingredients, equipment, allergies, dietary))
        data = _extract_json(text)
        return RecipeResult(
            recipes=data.get("recipes", []),
            elapsed=time.perf_counter() - t0,
            backend=self.name,
            tps=round(tps, 1),
            token_count=tokens,
        )


# ── 팩토리 ───────────────────────────────────────────────────

def get_backend(name: str):
    _map = {"gemini": GeminiBackend, "ollama": OllamaBackend, "mlx": MLXBackend}
    cls = _map.get(name.lower())
    if not cls:
        raise ValueError(f"알 수 없는 백엔드: {name!r}. 선택 가능: {list(_map)}")
    return cls()
