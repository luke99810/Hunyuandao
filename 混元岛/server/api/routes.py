"""
API 路由 — 混元岛 Agent RESTful 接口
"""

from fastapi import APIRouter, HTTPException
from agents.orchestrator import AgentOrchestrator
from models.schemas import (
    IcebreakRequest, IcebreakResponse,
    RouteMessageRequest, RouteMessageResponse,
    MemorySearchRequest, MemorySearchResponse,
    MemoryAddRequest,
    AvatarRespondRequest, AvatarRespondResponse,
    ContentAnalyzeRequest, ContentAnalyzeResponse,
    CollaborateMatchRequest, CollaborateMatchResponse,
)

router = APIRouter(prefix="/api/v1/agent")

# 全局 Orchestrator 实例（在 main.py 中初始化）
_orchestrator: AgentOrchestrator | None = None


def set_orchestrator(orch: AgentOrchestrator):
    global _orchestrator
    _orchestrator = orch


def get_orchestrator() -> AgentOrchestrator:
    if _orchestrator is None:
        raise RuntimeError("Orchestrator not initialized")
    return _orchestrator


# ── 破冰官 Agent ──

@router.post("/icebreak", response_model=IcebreakResponse)
async def icebreak(req: IcebreakRequest):
    """破冰官 Agent: 生成个性化作品评论"""
    result = await get_orchestrator().dispatch("icebreaker", **req.model_dump())
    if not result.get("success"):
        raise HTTPException(status_code=500, detail=result.get("error", "Unknown error"))
    return IcebreakResponse(
        comment=result["comment"],
        agent_id=result.get("agent_id", "icebreaker"),
    )


# ── 消息路由 Agent ──

@router.post("/message/route", response_model=RouteMessageResponse)
async def route_message(req: RouteMessageRequest):
    """消息路由 Agent: 智能分类消息优先级"""
    result = await get_orchestrator().dispatch("router", **req.model_dump())
    if not result.get("success"):
        raise HTTPException(status_code=500, detail=result.get("error", "Unknown error"))
    return RouteMessageResponse(
        category=result["category"],
        reason=result.get("reason", ""),
        priority=result.get("priority", 50),
    )


# ── 社交记忆 Agent ──

@router.post("/memory/search", response_model=MemorySearchResponse)
async def search_memory(req: MemorySearchRequest):
    """社交记忆 Agent: 语义检索互动记忆"""
    result = await get_orchestrator().dispatch(
        "memory", action="search",
        user_id=req.user_id, keyword=req.keyword,
        target_user_id=req.target_user_id, topic=req.topic, limit=req.limit,
    )
    if not result.get("success"):
        raise HTTPException(status_code=500, detail=result.get("error", "Unknown error"))
    return MemorySearchResponse(
        memories=result.get("memories", []),
        total=result.get("total", 0),
    )


@router.post("/memory/add")
async def add_memory(req: MemoryAddRequest):
    """社交记忆 Agent: 添加互动记忆"""
    result = await get_orchestrator().dispatch(
        "memory", action="add",
        user_id=req.user_id, target_user_id=req.target_user_id,
        topic=req.topic, content=req.content,
    )
    if not result.get("success"):
        raise HTTPException(status_code=500, detail=result.get("error", "Unknown error"))
    return result


# ── H 分身 Agent ──

@router.post("/avatar/respond", response_model=AvatarRespondResponse)
async def avatar_respond(req: AvatarRespondRequest):
    """H 分身 Agent: 模拟用户风格代为回复"""
    result = await get_orchestrator().dispatch("avatar", **req.model_dump())
    if not result.get("success"):
        raise HTTPException(status_code=500, detail=result.get("error", "Unknown error"))
    return AvatarRespondResponse(
        reply=result["reply"],
        is_confident=result.get("is_confident", True),
        should_forward=result.get("should_forward", False),
    )


# ── 内容分析 Agent ──

@router.post("/content/analyze", response_model=ContentAnalyzeResponse)
async def analyze_content(req: ContentAnalyzeRequest):
    """内容分析 Agent: 多维度分析作品"""
    result = await get_orchestrator().dispatch("content", **req.model_dump())
    if not result.get("success"):
        raise HTTPException(status_code=500, detail=result.get("error", "Unknown error"))
    return ContentAnalyzeResponse(**{k: v for k, v in result.items() if k != "success"})


# ── 协作匹配 Agent ──

@router.post("/collaborate/match", response_model=CollaborateMatchResponse)
async def collaborate_match(req: CollaborateMatchRequest):
    """协作匹配 Agent: 推荐协作创作者"""
    result = await get_orchestrator().dispatch("collaborator", **req.model_dump())
    if not result.get("success"):
        raise HTTPException(status_code=500, detail=result.get("error", "Unknown error"))
    return CollaborateMatchResponse(matches=result.get("matches", []))


# ── 系统信息 ──

@router.get("/info")
async def agent_info():
    """获取所有 Agent 信息"""
    orch = get_orchestrator()
    return {"agents": orch.get_agent_info(), "call_log_count": len(orch._call_log)}


@router.get("/log")
async def agent_log(limit: int = 20):
    """获取 Agent 调用日志"""
    orch = get_orchestrator()
    return {"logs": orch.get_call_log(limit)}
