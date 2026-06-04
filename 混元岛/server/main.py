"""
混元岛 v2.0 — Multi-Agent 智能社交后端服务
FastAPI 入口
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import json
import asyncio

from agents.orchestrator import AgentOrchestrator
from api.routes import router, set_orchestrator
from config import get_settings


class ConnectionManager:
    """WebSocket 连接管理器"""

    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def send_to_all(self, message: dict):
        """广播消息到所有连接"""
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                pass

    async def send_to_user(self, websocket: WebSocket, message: dict):
        """发送消息到指定连接"""
        try:
            await websocket.send_json(message)
        except Exception:
            pass


# 全局连接管理器
manager = ConnectionManager()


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

    # 清理连接
    manager.active_connections.clear()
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


# WebSocket 端点
@app.websocket("/ws/agent")
async def websocket_endpoint(websocket: WebSocket):
    """
    WebSocket 实时 Agent 消息推送

    客户端消息格式:
    {
        "type": "subscribe" | "agent_call",
        "agent": "icebreaker" | "avatar" | ...,
        "data": {...}  // Agent 调用参数
    }

    服务端消息格式:
    {
        "type": "agent_response" | "event" | "error",
        "agent": "agent_name",
        "data": {...}
    }
    """
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            try:
                msg = json.loads(data)
                msg_type = msg.get("type", "")

                if msg_type == "ping":
                    # 心跳保活
                    await websocket.send_json({"type": "pong", "timestamp": asyncio.get_event_loop().time()})

                elif msg_type == "subscribe":
                    # 订阅事件（预留）
                    await websocket.send_json({
                        "type": "subscribed",
                        "channels": msg.get("channels", [])
                    })

                elif msg_type == "agent_call":
                    # Agent 调用
                    from api.routes import get_orchestrator
                    orchestrator = get_orchestrator()
                    agent_name = msg.get("agent", "")
                    agent_data = msg.get("data", {})

                    # 异步执行 Agent
                    result = await orchestrator.dispatch(agent_name, **agent_data)

                    await websocket.send_json({
                        "type": "agent_response",
                        "agent": agent_name,
                        "request_id": msg.get("request_id"),
                        "data": result
                    })

                else:
                    await websocket.send_json({
                        "type": "error",
                        "error": f"Unknown message type: {msg_type}"
                    })

            except json.JSONDecodeError:
                await websocket.send_json({
                    "type": "error",
                    "error": "Invalid JSON"
                })
            except Exception as e:
                await websocket.send_json({
                    "type": "error",
                    "error": str(e)
                })

    except WebSocketDisconnect:
        manager.disconnect(websocket)
        print(f"[WebSocket] Client disconnected")
    except Exception as e:
        print(f"[WebSocket] Error: {e}")
        manager.disconnect(websocket)


@app.get("/ws/status")
async def ws_status():
    """WebSocket 连接状态"""
    return {
        "active_connections": len(manager.active_connections)
    }
