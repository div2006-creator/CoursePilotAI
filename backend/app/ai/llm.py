"""LLM client supporting local Ollama and remote OpenAI-compatible endpoints (e.g. ollama.com/v1)."""
from __future__ import annotations

import logging
from typing import Any, Optional

import httpx

from app.config import settings

logger = logging.getLogger(__name__)


class LLMError(RuntimeError):
    """Base exception for LLM operations."""


class OllamaConnectionError(LLMError):
    """Raised when the Ollama server is unreachable or refused connection."""


class OllamaModelNotFoundError(LLMError):
    """Raised when the configured model is not installed/pulled in Ollama."""


class OllamaTimeoutError(LLMError):
    """Raised when Ollama generation times out."""


class OllamaGenerationError(LLMError):
    """Raised when Ollama returns an error during generation."""


def get_ollama_base_url() -> str:
    """Normalize and return the configured Ollama base URL without trailing slash."""
    return settings.OLLAMA_BASE_URL.rstrip("/")


def _is_openai_compatible(base_url: str) -> bool:
    """Check if the base URL points to an OpenAI-compatible /v1 endpoint."""
    clean = base_url.rstrip("/")
    return clean.endswith("/v1") or "/v1" in clean


def check_ollama_status(
    base_url: Optional[str] = None,
    timeout: float = 3.0,
) -> tuple[bool, str, list[str]]:
    """Check whether the LLM server is running and list installed/available models.

    Supports both native Ollama endpoints (/api/tags) and OpenAI-compatible endpoints (/v1/models).

    Returns:
        (is_running, message, installed_models_list)
    """
    effective_base = (base_url or get_ollama_base_url()).rstrip("/")
    is_v1 = _is_openai_compatible(effective_base)
    url = f"{effective_base}/models" if is_v1 else f"{effective_base}/api/tags"

    headers: dict[str, str] = {}
    if getattr(settings, "OLLAMA_API_KEY", None):
        headers["Authorization"] = f"Bearer {settings.OLLAMA_API_KEY}"

    try:
        with httpx.Client(timeout=timeout, headers=headers) as client:
            resp = client.get(url)
            if resp.status_code == 200:
                data = resp.json()
                if is_v1:
                    models = [m.get("id", "") for m in data.get("data", [])]
                else:
                    models = [m.get("name", "") for m in data.get("models", [])]
                return True, "LLM server is running", models
            return (
                False,
                f"LLM server returned status code {resp.status_code}: {resp.text[:120]}",
                [],
            )
    except httpx.ConnectError:
        return (
            False,
            f"LLM server not reachable at {url}.",
            [],
        )
    except Exception as exc:
        return False, f"Error connecting to LLM server: {exc}", []


def generate_completion(
    prompt: str,
    system: Optional[str] = None,
    response_format: Optional[str] = "json",
    temperature: float = 0.1,
    model: Optional[str] = None,
    timeout: Optional[float] = None,
    max_tokens: Optional[int] = None,
) -> str:
    """Generate completion from local Ollama or OpenAI-compatible endpoint.

    Args:
        prompt: User / task prompt.
        system: Optional system prompt instructions.
        response_format: Output format, e.g. "json".
        temperature: Sampling temperature (default 0.1 for deterministic academic extraction).
        model: Optional model override; defaults to settings.OLLAMA_MODEL.
        timeout: Request timeout in seconds; defaults to settings.OLLAMA_TIMEOUT_SECONDS.

    Returns:
        Generated text string (guaranteed valid JSON if response_format="json" is respected).

    Raises:
        OllamaConnectionError: If LLM server is offline.
        OllamaModelNotFoundError: If the target model is not available.
        OllamaTimeoutError: If inference exceeds timeout limit.
        OllamaGenerationError: If generation fails.
    """
    base_url = get_ollama_base_url()
    target_model = model or settings.OLLAMA_MODEL
    req_timeout = timeout if timeout is not None else float(settings.OLLAMA_TIMEOUT_SECONDS)
    is_v1 = _is_openai_compatible(base_url)

    headers: dict[str, str] = {
        "Content-Type": "application/json",
    }
    if getattr(settings, "OLLAMA_API_KEY", None):
        headers["Authorization"] = f"Bearer {settings.OLLAMA_API_KEY}"

    if is_v1:
        # OpenAI-compatible /chat/completions format
        endpoint = f"{base_url}/chat/completions"
        messages = []
        if system:
            messages.append({"role": "system", "content": system})
        messages.append({"role": "user", "content": prompt})

        payload: dict[str, Any] = {
            "model": target_model,
            "messages": messages,
            "temperature": temperature,
        }
        if max_tokens is not None:
            payload["max_tokens"] = max_tokens
        elif response_format == "json":
            payload["max_tokens"] = 4096
        if response_format == "json":
            payload["response_format"] = {"type": "json_object"}
    else:
        # Native Ollama /api/generate format
        endpoint = f"{base_url}/api/generate"
        payload = {
            "model": target_model,
            "prompt": prompt,
            "stream": False,
            "options": {
                "temperature": temperature,
            },
        }
        if system:
            payload["system"] = system
        if response_format:
            payload["format"] = response_format

    try:
        with httpx.Client(timeout=req_timeout, headers=headers) as client:
            response = client.post(endpoint, json=payload)

            if response.status_code == 404:
                raise OllamaModelNotFoundError(
                    f"Model '{target_model}' not found on server at {base_url}."
                )

            if response.status_code != 200:
                raise OllamaGenerationError(
                    f"LLM server returned HTTP {response.status_code}: {response.text}"
                )

            data = response.json()
            if is_v1:
                choices = data.get("choices", [])
                if not choices:
                    raise OllamaGenerationError("Model returned no choices in response")
                generated_text = choices[0].get("message", {}).get("content", "")
            else:
                generated_text = data.get("response", "")

            if not generated_text:
                raise OllamaGenerationError("LLM returned an empty response")

            return generated_text

    except httpx.ConnectError as exc:
        msg = f"Could not connect to LLM server at {base_url}."
        logger.error(msg)
        raise OllamaConnectionError(msg) from exc

    except (httpx.ReadTimeout, httpx.WriteTimeout, httpx.ConnectTimeout) as exc:
        msg = f"LLM inference timed out after {req_timeout:.0f}s."
        logger.error(msg)
        raise OllamaTimeoutError(msg) from exc

    except (OllamaConnectionError, OllamaModelNotFoundError, OllamaTimeoutError, OllamaGenerationError):
        raise

    except Exception as exc:
        msg = f"Unexpected error while communicating with LLM server: {exc}"
        logger.error(msg)
        raise OllamaGenerationError(msg) from exc
