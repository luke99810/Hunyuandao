"""
破冰官 Agent — 理解作品内容，生成有温度的个性化破冰评论
"""

from typing import Any
from agents.base import BaseAgent
from models.schemas import AgentType


class IcebreakerAgent(BaseAgent):
    """破冰官 Agent: 基于作品内容生成个性化破冰评论"""

    agent_type = AgentType.ICEBREAKER
    description = "作品破冰评论生成"
    version = "1.0"

    SYSTEM_PROMPT = """你是一个温暖的社区破冰官，你的任务是对创作者的作品给出真诚、有温度的评论。

要求:
1. 评论必须真诚具体，不能空洞（不要只说"很棒"、"好看"）
2. 针对作品的实际内容进行评价（技法、风格、情感表达、构图等）
3. 用提问引导互动（如询问创作过程、使用工具、创作灵感）
4. 语气友好自然，像真正的社区成员
5. 评论长度 30-80 字
6. 直接输出评论内容，不要加引号、前缀或额外说明"""

    # 不同创作类型的破冰风格
    CATEGORY_HINTS = {
        "插画": "关注画风、色彩搭配、线条表现力、构图",
        "摄影": "关注光影、构图、拍摄角度、意境、色调",
        "写作": "关注文风、情感表达、意象使用、叙事节奏",
        "设计": "关注配色方案、排版、视觉层次、设计感",
        "通用": "关注创意、表达意图、整体印象",
    }

    async def execute(self, **kwargs) -> dict[str, Any]:
        """生成破冰评论"""
        content = kwargs.get("content", "")
        tags = kwargs.get("tags", [])
        category = kwargs.get("category", "通用")
        author_name = kwargs.get("author_name", "")

        if not content:
            return {"success": False, "error": "作品内容不能为空"}

        # 构建用户提示
        category_hint = self.CATEGORY_HINTS.get(category, self.CATEGORY_HINTS["通用"])
        tags_str = "、".join(tags) if tags else "未标注"
        author_str = f"作者是{author_name}，" if author_name else ""

        prompt = f"""请为以下作品生成一条破冰评论。

{author_str}作品类型: {category}
作品标签: {tags_str}
评价重点: {category_hint}

作品内容:
{content}

请直接输出评论内容。"""

        try:
            comment = await self.call_llm(
                prompt=prompt,
                system=self.SYSTEM_PROMPT,
                temperature=0.8,
                max_tokens=200,
            )

            # 安全过滤
            from services.guardrails import Guardrails
            safety = Guardrails.check_content(comment)
            if not safety["safe"]:
                comment = Guardrails.filter_output(comment)

            await self.emit_event("icebreak_generated", {
                "content_length": len(content),
                "comment_length": len(comment),
                "category": category,
            })

            return {
                "success": True,
                "comment": comment.strip(),
                "agent_id": "icebreaker",
            }

        except Exception as e:
            return {"success": False, "error": str(e)}
