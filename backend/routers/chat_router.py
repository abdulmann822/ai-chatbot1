from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from schemas import ChatRequest, ChatResponse, SessionOut, SessionWithMessages, MessageOut
import models
import auth
from services.claude_service import get_claude_response, generate_session_title, build_message_history

router = APIRouter(prefix="/api/chat", tags=["Chat"])


@router.post("/send", response_model=ChatResponse)
def send_message(
    payload: ChatRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    """Send a message and get an AI response."""

    # ── Get or create a chat session ────────────────────────────────────────
    if payload.session_id:
        session = db.query(models.ChatSession).filter(
            models.ChatSession.id == payload.session_id,
            models.ChatSession.user_id == current_user.id
        ).first()
        if not session:
            raise HTTPException(status_code=404, detail="Chat session not found")
    else:
        # New session — generate a title from the first message
        title = generate_session_title(payload.message)
        session = models.ChatSession(user_id=current_user.id, title=title)
        db.add(session)
        db.commit()
        db.refresh(session)

    # ── Load previous messages for context ──────────────────────────────────
    previous_messages = (
        db.query(models.Message)
        .filter(models.Message.session_id == session.id)
        .order_by(models.Message.created_at.asc())
        .all()
    )
    history = build_message_history(previous_messages)

    # ── Call Claude API ──────────────────────────────────────────────────────
    try:
        ai_reply = get_claude_response(history, payload.message)
    except Exception as e:
        print("=" * 60)
        print("CHAT ERROR:", repr(e))
        print("=" * 60)
        raise HTTPException(status_code=500, detail=str(e))

    # ── Save both messages to DB ─────────────────────────────────────────────
    user_msg = models.Message(session_id=session.id, role="user", content=payload.message)
    ai_msg   = models.Message(session_id=session.id, role="assistant", content=ai_reply)
    db.add(user_msg)
    db.add(ai_msg)
    db.commit()
    db.refresh(user_msg)
    db.refresh(ai_msg)

    return ChatResponse(
        session_id=session.id,
        session_title=session.title,
        user_message=MessageOut.model_validate(user_msg),
        assistant_message=MessageOut.model_validate(ai_msg)
    )


@router.get("/sessions", response_model=List[SessionOut])
def get_sessions(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    """Get all chat sessions for the current user."""
    sessions = (
        db.query(models.ChatSession)
        .filter(models.ChatSession.user_id == current_user.id)
        .order_by(models.ChatSession.created_at.desc())
        .all()
    )
    return sessions


@router.get("/sessions/{session_id}", response_model=SessionWithMessages)
def get_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    """Get a specific chat session with all its messages."""
    session = db.query(models.ChatSession).filter(
        models.ChatSession.id == session_id,
        models.ChatSession.user_id == current_user.id
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session


@router.delete("/sessions/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    """Delete a chat session and all its messages."""
    session = db.query(models.ChatSession).filter(
        models.ChatSession.id == session_id,
        models.ChatSession.user_id == current_user.id
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    db.delete(session)
    db.commit()
