"""Builds adapter instances from settings. The only place that knows concrete classes."""
import threading
import time
from functools import lru_cache

import httpx

from ..config import get_settings
from .base import ImageEmbedder, LLM, STT, TextEmbedder, VisionLanguageModel
from .embeddings import HashEmbedder, OllamaEmbedder, OpenClipEmbedder, SentenceTransformerEmbedder
from .llm import ExtractiveLLM, GroqLLM, OllamaLLM
from .ocr_stt_storage import FasterWhisperSTT, LocalStore, NoSTT, TesseractOCR
from .vlm import BasicVLM, OllamaVLM


def _split(spec: str) -> tuple[str, str]:
    kind, _, arg = spec.partition(":")
    return kind.strip(), arg.strip()


@lru_cache
def text_embedder() -> TextEmbedder:
    s = get_settings()
    kind, arg = _split(s.text_embedder)
    if kind == "ollama":
        return OllamaEmbedder(arg or "bge-m3", s.ollama_base_url)
    if kind == "st":
        return SentenceTransformerEmbedder(arg or "BAAI/bge-m3")
    return HashEmbedder()


_image_lock = threading.Lock()
_image: dict = {}


def image_embedder() -> ImageEmbedder | None:
    """The image model, loaded once. Workers, the startup warm-up and searches can all ask at the same moment, and
    a plain cache would then load the ~1.7 GB model several times in parallel, so loading holds a lock."""
    if "m" in _image:
        return _image["m"]
    with _image_lock:
        if "m" not in _image:
            kind, _ = _split(get_settings().image_embedder)
            try:
                _image["m"] = OpenClipEmbedder() if kind == "openclip" else None
            except ImportError:  # optional packages not installed: text, tags and OCR still work
                _image["m"] = None
        return _image["m"]


@lru_cache
def vlm() -> VisionLanguageModel:
    s = get_settings()
    kind, arg = _split(s.vlm)
    return OllamaVLM(arg, s.ollama_base_url) if kind == "ollama" else BasicVLM()


_NOT_CHAT = ("embed", "bge", "nomic", "minilm", "llava", "vl", "vision", "moondream")
_auto: dict = {"at": 0.0, "pick": None}


def _local_chat_model(base_url: str) -> str | None:
    """First chat model the local Ollama server has (skips embedding and vision models), or None if it isn't running."""
    try:
        r = httpx.get(f"{base_url.rstrip('/')}/api/tags", timeout=1.5)
        names = [m["name"] for m in r.json().get("models", [])]
    except Exception:  # noqa: BLE001 - not installed / not running
        return None
    return next((n for n in names if not any(x in n.lower() for x in _NOT_CHAT)), None)


def _groq_key() -> tuple[str, str]:
    from ..app_settings import _env_value
    return _env_value("GROQ_API_KEY"), _env_value("GROQ_MODEL") or "openai/gpt-oss-120b"


def llm() -> LLM:
    """LLM=ollama:<model> | groq:<model> | extractive | auto. "auto" prefers the local Ollama model (files stay on this
    machine), then Groq when GROQ_API_KEY is set, else offline extractive answers. Re-checked every minute."""
    s = get_settings()
    kind, arg = _split(s.llm)
    if kind == "ollama":
        return OllamaLLM(arg, s.ollama_base_url)
    if kind == "groq":
        key, model = _groq_key()
        return GroqLLM(arg or model, key) if key else ExtractiveLLM()
    if kind != "auto":
        return ExtractiveLLM()
    if time.monotonic() - _auto["at"] > 60 or _auto["pick"] is None:
        local = _local_chat_model(s.ollama_base_url)
        key, model = _groq_key()
        _auto["pick"] = ("ollama", local) if local else ("groq", model) if key else ("extractive", "")
        _auto["at"] = time.monotonic()
    kind, arg = _auto["pick"]
    if kind == "ollama":
        return OllamaLLM(arg, s.ollama_base_url)
    if kind == "groq":
        return GroqLLM(arg, _groq_key()[0])
    return ExtractiveLLM()


_stt_lock = threading.Lock()
_stt: dict = {}


def stt() -> STT:
    """Speech-to-text for videos, loaded once (both workers may ask at the same moment, as with the image model).
    STT=faster_whisper:<size> picks a Whisper size; STT=auto uses faster-whisper "small" when it is installed;
    STT=none (or anything else) turns transcription off."""
    if "m" in _stt:
        return _stt["m"]
    with _stt_lock:
        if "m" not in _stt:
            kind, arg = _split(get_settings().stt)
            model = None
            if kind in ("faster_whisper", "auto"):
                try:
                    model = FasterWhisperSTT(arg or "small")
                except ImportError:  # optional package not installed: videos still get frames, tags and OCR
                    model = None
            _stt["m"] = model or NoSTT()
        return _stt["m"]


@lru_cache
def ocr() -> TesseractOCR:
    return TesseractOCR()


@lru_cache
def store() -> LocalStore:
    return LocalStore(get_settings().data_path / "objects")


def describe_adapters() -> dict:
    ie = image_embedder()
    return {
        "text_embedder": text_embedder().name,
        "image_embedder": ie.name if ie else "none",
        "vlm": vlm().name,
        "llm": llm().name,
        "stt": type(stt()).__name__,
        "ocr": ",".join(ocr().langs) if ocr().available else "unavailable",
    }
