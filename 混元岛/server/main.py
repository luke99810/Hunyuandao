"""
混元岛 v2.0 — Multi-Agent 智能社交后端服务
FastAPI 入口
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from agents.orchestrator import AgentOrchestrator
from api.routes import router, set_orchestrator
from config import get_settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期管理"""
    settings = get_settings()
    print(f"[混元岛] Starting Agent System...")
    print(f"[混元岛] Model: {settings.default_model}")

    # 初始化 Orchestrator
    orchestrator = AgentOrchestrator()
    set_orchestrator(orchestrator)

    print(f"[混元岛] Registered {len(orchestrator.agents)} agents:")
    for name, agent in orchestrator.agents.items():
        print(f"  - {name}: {agent.description}")

    yield

    print("[混元岛] Shutting down...")


app = FastAPI(
    title="混元岛 Agent API",
    description="Multi-Agent 智能社交后端服务 — 让 Agent 处理连接",
    version="2.0.0",
    lifespan=lifespan,
)

# CORS 配置（允许前端跨域调用）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(router)


@app.get("/api/v1/health")
async def health_check():
    """健康检查"""
    return {
        "status": "ok",
        "service": "混元岛 Agent System",
        "version": "2.0.0",
    }
