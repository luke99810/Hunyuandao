"""
事件总线 — Agent 间异步通信与事件广播
"""

import asyncio
from typing import Any, Callable, Optional
from collections import defaultdict
from models.schemas import AgentType


class EventBus:
    """轻量级异步事件总线，用于 Agent 间解耦通信"""

    def __init__(self):
        self._subscribers: dict[str, list[Callable]] = defaultdict(list)
        self._history: list[dict[str, Any]] = []
        self._max_history = 1000

    async def publish(self, event_type: str, agent_type: AgentType,
                      payload: dict[str, Any]) -> None:
        """发布事件，通知所有订阅者"""
        import time
        event = {
            "event_type": event_type,
            "agent_type": agent_type.value,
            "payload": payload,
            "timestamp": time.time(),
        }
        self._history.append(event)
        if len(self._history) > self._max_history:
            self._history = self._history[-self._max_history:]

        # 通知所有匹配的订阅者
        handlers = self._subscribers.get(event_type, [])
        for handler in handlers:
            try:
                if asyncio.iscoroutinefunction(handler):
                    await handler(event)
                else:
                    handler(event)
            except Exception as e:
                print(f"[EventBus] Handler error for {event_type}: {e}")

    def subscribe(self, event_type: str, handler: Callable) -> None:
        """订阅特定类型的事件"""
        self._subscribers[event_type].append(handler)

    def unsubscribe(self, event_type: str, handler: Callable) -> None:
        """取消订阅"""
        if event_type in self._subscribers:
            self._subscribers[event_type] = [
                h for h in self._subscribers[event_type] if h != handler
            ]

    def get_history(self, event_type: Optional[str] = None,
                    limit: int = 50) -> list[dict[str, Any]]:
        """获取事件历史"""
        events = self._history
        if event_type:
            events = [e for e in events if e["event_type"] == event_type]
        return events[-limit:]
