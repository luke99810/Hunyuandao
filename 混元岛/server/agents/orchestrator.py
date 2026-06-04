"""
Agent Orchestrator — 基于 LangGraph 的事件驱动编排器
"""

from typing import Any, Optional
from services.llm_gateway import LLMGateway
from services.event_bus import EventBus
from services.guardrails import Guardrails
from agents.base import BaseAgent
from agents.icebreaker import IcebreakerAgent
from agents.avatar import AvatarAgent
from agents.router import MessageRouterAgent
from agents.memory import SocialMemoryAgent
from agents.collaborator import CollaboratorAgent
from agents.content import ContentAnalysisAgent


class AgentOrchestrator:
    """
    Agent 编排器 — 接收事件，路由到对应 Agent，执行安全检查

    职责:
      1. 事件路由: 根据事件类型分发到对应 Agent
      2. 安全检查: 执行四大原则 + Guardrails 过滤
      3. 上下文传递: 跨 Agent 传递会话上下文
      4. 日志追踪: 记录每次 Agent 调用
    """

    def __init__(self, llm_gateway: Optional[LLMGateway] = None):
        self.llm = llm_gateway or LLMGateway()
        self.event_bus = EventBus()
        self.guardrails = Guardrails()

        # 初始化 6 大专项 Agent
        self.agents: dict[str, BaseAgent] = {}
        self._register_agents()

        # 调用日志
        self._call_log: list[dict[str, Any]] = []

    def _register_agents(self) -> None:
        """注册所有 Agent"""
        agent_classes = [
            ("icebreaker", IcebreakerAgent),
            ("avatar", AvatarAgent),
            ("router", MessageRouterAgent),
            ("memory", SocialMemoryAgent),
            ("collaborator", CollaboratorAgent),
            ("content", ContentAnalysisAgent),
        ]
        for name, cls in agent_classes:
            self.agents[name] = cls(self.llm, self.event_bus)

    async def dispatch(self, agent_name: str, **kwargs) -> dict[str, Any]:
        """
        调度 Agent 执行任务

        Args:
            agent_name: Agent 名称
            **kwargs: 传递给 Agent 的参数

        Returns:
            Agent 执行结果
        """
        import time

        agent = self.agents.get(agent_name)
        if not agent:
            return {"error": f"Agent '{agent_name}' not found", "success": False}

        # 权限与安全检查
        action = kwargs.get("action", "")
        action_check = self.guardrails.check_action(action)
        if not action_check["allowed"]:
            return {"error": action_check["reason"], "success": False}

        # 执行
        start_time = time.time()
        try:
            result = await agent.execute(**kwargs)
            elapsed = time.time() - start_time

            # 记录日志
            log_entry = {
                "agent": agent_name,
                "timestamp": time.time(),
                "elapsed_ms": round(elapsed * 1000),
                "success": result.get("success", True),
                "params": {k: v for k, v in kwargs.items() if k not in ("api_key",)},
            }
            self._call_log.append(log_entry)
            if len(self._call_log) > 500:
                self._call_log = self._call_log[-500:]

            return result

        except Exception as e:
            return {"error": str(e), "success": False}

    def get_call_log(self, limit: int = 20) -> list[dict]:
        """获取最近的 Agent 调用日志"""
        return self._call_log[-limit:]

    def get_agent_info(self) -> list[dict]:
        """获取所有 Agent 的信息"""
        return [
            {
                "name": name,
                "type": agent.agent_type.value,
                "description": agent.description,
                "version": agent.version,
            }
            for name, agent in self.agents.items()
        ]
