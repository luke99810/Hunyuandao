"""
Agent 基类 — 所有专项 Agent 继承此类
"""

from abc import ABC, abstractmethod
from typing import Any, Optional
from services.llm_gateway import LLMGateway
from services.event_bus import EventBus
from models.schemas import AgentType


class BaseAgent(ABC):
    """Agent 基类，提供统一的接口和共享服务"""

    agent_type: AgentType = AgentType.ICEBREAKER
    description: str = ""
    version: str = "1.0"

    def __init__(self, llm_gateway: LLMGateway, event_bus: EventBus):
        self.llm = llm_gateway
        self.event_bus = event_bus

    @abstractmethod
    async def execute(self, **kwargs) -> dict[str, Any]:
        """
        执行 Agent 任务。每个 Agent 必须实现此方法。

        Args:
            **kwargs: Agent 特定的输入参数

        Returns:
            Agent 执行结果字典
        """
        raise NotImplementedError

    async def emit_event(self, event_type: str, payload: dict[str, Any]) -> None:
        """发送事件到事件总线"""
        await self.event_bus.publish(
            event_type=event_type,
            agent_type=self.agent_type,
            payload=payload,
        )

    async def call_llm(self, prompt: str, system: str = "", temperature: float = 0.7,
                       max_tokens: int = 500) -> str:
        """调用 LLM Gateway"""
        return await self.llm.chat(prompt=prompt, system=system,
                                   temperature=temperature, max_tokens=max_tokens)

    def __repr__(self) -> str:
        return f"<{self.agent_type.value} Agent v{self.version}>"
