"""
消息路由 Agent — NLP 语义分析 + 优先级判定，替代硬编码关键词匹配
"""

from typing import Any
from agents.base import BaseAgent
from models.schemas import AgentType, MessageType


class MessageRouterAgent(BaseAgent):
    """消息路由 Agent: 语义分析消息内容，智能判定优先级分类"""

    agent_type = AgentType.ROUTER
    description = "消息智能分类与优先级判定"
    version = "1.0"

    SYSTEM_PROMPT = """你是一个消息分类助手，需要将收到的社区消息分为三类:

1. urgent (紧急): @了你、合作邀请、重要私信、需要立即处理的消息
2. normal (普通): 评论回复、一般互动、创作讨论、需要关注的消息
3. archive (归档): 点赞通知、关注推送、系统公告、可以批量处理的低优先级消息

判断维度:
- 是否@了你或直接私信
- 消息内容的重要性和紧急程度
- 是否涉及合作、机会等有价值信息
- 发送者与你的关系亲疏

输出格式(JSON):
{"category": "urgent/normal/archive", "reason": "一句话理由", "priority": 0-100}"""

    # 快速规则前置判断（避免每次都调 LLM）
    QUICK_RULES = {
        "urgent": ["@", "合作", "邀请", "项目", "紧急", "重要"],
        "archive": ["点赞了", "关注了你", "系统通知", "恭喜你获得"],
    }

    async def execute(self, **kwargs) -> dict[str, Any]:
        """分类消息"""
        content = kwargs.get("content", "")
        sender_name = kwargs.get("sender_name", "")
        is_direct = kwargs.get("is_direct", False)
        mentions_user = kwargs.get("mentions_user", False)

        if not content:
            return {"success": False, "error": "消息不能为空"}

        # 快速规则前置（高频模式无需调 LLM）
        quick_result = self._quick_classify(content, is_direct, mentions_user)
        if quick_result:
            return {"success": True, **quick_result}

        # LLM 语义分类
        try:
            prompt = f"""请分类以下消息:
消息内容: "{content}"
发送者: {sender_name or "未知"}
是否私信: {"是" if is_direct else "否"}
是否@了你: {"是" if mentions_user else "否"}

请直接输出JSON。"""

            response = await self.call_llm(
                prompt=prompt,
                system=self.SYSTEM_PROMPT,
                temperature=0.1,  # 低温度，确保输出稳定
                max_tokens=150,
            )

            result = self._parse_response(response)
            if result:
                await self.emit_event("message_routed", {
                    "category": result.get("category", "normal"),
                })
                return {"success": True, **result}

            # 解析失败时使用默认分类
            return {
                "success": True,
                "category": MessageType.NORMAL,
                "reason": "LLM 解析失败，使用默认分类",
                "priority": 50,
            }

        except Exception as e:
            return {"success": False, "error": str(e)}

    def _quick_classify(self, content: str, is_direct: bool,
                        mentions_user: bool) -> dict[str, Any] | None:
        """快速规则前置分类"""
        if mentions_user or is_direct:
            return {
                "category": MessageType.URGENT,
                "reason": f"{'@了你' if mentions_user else '私信消息'}",
                "priority": 80,
            }

        for keyword in self.QUICK_RULES["archive"]:
            if keyword in content:
                return {
                    "category": MessageType.ARCHIVE,
                    "reason": f"包含'{keyword}'，低优先级",
                    "priority": 10,
                }

        for keyword in self.QUICK_RULES["urgent"]:
            if keyword in content:
                return {
                    "category": MessageType.URGENT,
                    "reason": f"包含'{keyword}'",
                    "priority": 85,
                }

        return None  # 需要调用 LLM

    def _parse_response(self, response: str) -> dict[str, Any] | None:
        """解析 LLM 返回的 JSON"""
        import json

        text = response.strip()
        # 提取 JSON 部分
        if "```json" in text:
            text = text.split("```json")[1].split("```")[0]
        elif "```" in text:
            text = text.split("```")[1].split("```")[0]

        try:
            data = json.loads(text)
            category = data.get("category", "normal")
            if category not in ("urgent", "normal", "archive"):
                category = "normal"
            return {
                "category": MessageType(category),
                "reason": data.get("reason", ""),
                "priority": int(data.get("priority", 50)),
            }
        except (json.JSONDecodeError, ValueError):
            return None
