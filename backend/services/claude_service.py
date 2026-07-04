import httpx
from config import settings
from typing import List, Dict

SYSTEM_PROMPT = """You are a helpful, friendly, and intelligent AI assistant. 
You provide clear, accurate, and concise answers. 
You can help with a wide range of topics including coding, writing, analysis, math, and general knowledge.
Always be polite and professional."""

GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"


def build_message_history(db_messages: list) -> List[Dict]:
    """Convert DB message objects into Gemini API format."""
    history = []
    for msg in db_messages:
        # Gemini uses "user" and "model" roles
        role = "model" if msg.role == "assistant" else "user"
        history.append({
            "role": role,
            "parts": [{"text": msg.content}]
        })
    return history


def get_claude_response(message_history: List[Dict], new_user_message: str) -> str:
    """
    Send conversation history + new message to Gemini and return the reply.
    """
    # Add new user message
    messages = message_history + [{
        "role": "user",
        "parts": [{"text": new_user_message}]
    }]

    url = GEMINI_URL.format(
        model=settings.GEMINI_MODEL,
        key=settings.GEMINI_API_KEY
    )

    payload = {
        "system_instruction": {
            "parts": [{"text": SYSTEM_PROMPT}]
        },
        "contents": messages,
        "generationConfig": {
            "maxOutputTokens": settings.MAX_TOKENS,
            "temperature": 0.7,
        }
    }

    try:
        with httpx.Client(timeout=30) as client:
            response = client.post(url, json=payload)
            response.raise_for_status()
            data = response.json()
            return data["candidates"][0]["content"]["parts"][0]["text"]

    except httpx.HTTPStatusError as e:
        raise Exception(f"Gemini API error: {e.response.text}")
    except Exception as e:
        raise Exception(f"AI error: {str(e)}")


def generate_session_title(first_message: str) -> str:
    """Generate a short title for a chat session based on the first message."""
    try:
        url = GEMINI_URL.format(
            model=settings.GEMINI_MODEL,
            key=settings.GEMINI_API_KEY
        )
        payload = {
            "contents": [{
                "role": "user",
                "parts": [{"text": f"Give a very short title (max 5 words) for a chat that starts with: '{first_message}'. Reply with ONLY the title, no punctuation."}]
            }],
            "generationConfig": {"maxOutputTokens": 20}
        }
        with httpx.Client(timeout=10) as client:
            response = client.post(url, json=payload)
            data = response.json()
            return data["candidates"][0]["content"]["parts"][0]["text"].strip()
    except Exception:
        return first_message[:40] + ("..." if len(first_message) > 40 else "")
