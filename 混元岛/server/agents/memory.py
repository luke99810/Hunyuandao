"""
社交记忆 Agent — 基于 RAG 向量检索的互动历史管理与智能推荐
"""

from typing import Any
from agents.base import BaseAgent
from models.schemas import AgentType
from services.memory_store import MemoryStore


class SocialMemoryAgent(BaseAgent):
    """社交记忆 Agent: 管理互动记忆，提供 RAG 语义检索与关系洞察"""

    agent_type = AgentType.MEMORY
    description = "社交记忆管理与智能检索"
    version = "1.0"

    def __init__(self, llm_gateway, event_bus, memory_store: MemoryStore | None = None):
        super().__init__(llm_gateway, event_bus)
        self.store = memory_store or MemoryStore()

    async def execute(self, **kwargs) -> dict[str, Any]:
        """执行记忆操作（搜索/添加）"""
        action = kwargs.get("action", "search")
        if action == "add":
            return await self._add_memory(**kwargs)
        elif action == "search":
            return await self._search_memory(**kwargs)
        elif action == "get_context":
            return await self._get_context(**kwargs)
        else:
            return {"success": False, "error": f"Unknown action: {action}"}

    async def _add_memory(self, **kwargs) -> dict[str, Any]:
        """添加记忆"""
        user_id = kwargs.get("user_id", "")
        target_user_id = kwargs.get("target_user_id", "")
        topic = kwargs.get("topic", "互动")
        content = kwargs.get("content", "")

        if not user_id or not content:
            return {"success": False, "error": "user_id 和 content 必填"}

        memory = await self.store.add(
            user_id=user_id,
            target_user_id=target_user_id,
            topic=topic,
            content=content,
        )

        await self.emit_event("memory_added", {
            "memory_id": memory["id"],
            "topic": topic,
        })

        return {"success": True, "memory": memory}

    async def _search_memory(self, **kwargs) -> dict[str, Any]:
        """搜索记忆"""
        user_id = kwargs.get("user_id", "")
        keyword = kwargs.get("keyword")
        target_user_id = kwargs.get("target_user_id")
        topic = kwargs.get("topic")
        limit = kwargs.get("limit", 10)

        if not user_id:
            return {"success": False, "error": "user_id 必填"}

        memories = await self.store.search(
            user_id=user_id,
            keyword=keyword,
            target_user_id=target_user_id,
            topic=topic,
            limit=limit,
        )

        return {"success": True, "memories": memories, "total": len(memories)}

    async def _get_context(self, **kwargs) -> dict[str, Any]:
        """
        获取互动上下文（用于增强其他 Agent 的回复质量）

        当破冰官或分身需要回复时，调用此方法获取与目标用户的历史互动，
        让回复更有连续性和温度。
        """
        user_id = kwargs.get("user_id", "")
        target_user_id = kwargs.get("target_user_id", "")

        if not user_id or not target_user_id:
            return {"success": False, "error": "user_id 和 target_user_id 必填"}

        memories = await self.store.get_by_user(user_id, target_user_id)

        # 用 LLM 生成互动关系摘要
        if memories:
            memory_texts = [m["content"] for m in memories[-5:]]
            summary_prompt = f"""请用一句话概括以下互动历史:
{chr(10).join(f'- {t}' for t in memory_texts)}"""

            try:
                summary = await self.call_llm(
                    prompt=summary_prompt,
                    system="你是一个社交关系分析助手，用简洁的一句话总结。",
                    temperature=0.3,
                    max_tokens=100,
                )
            except Exception:
                summary = f"共{len(memories)}次互动"
        else:
            summary = "暂无互动历史"

        return {
            "success": True,
            "memories": memories,
            "summary": summary,
            "interaction_count": len(memories),
        }
