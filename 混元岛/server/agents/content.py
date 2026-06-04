"""
内容分析 Agent — 多模态作品理解、情绪分析、标签提取、质量评估
"""

from typing import Any
from agents.base import BaseAgent
from models.schemas import AgentType


class ContentAnalysisAgent(BaseAgent):
    """内容分析 Agent: 深度理解作品，提取标签、情绪、主题与质量评分"""

    agent_type = AgentType.CONTENT
    description = "作品多维度内容分析与理解"
    version = "1.0"

    SYSTEM_PROMPT = """你是一个作品内容分析助手，需要从创作者的作品中提取关键信息。

分析维度:
1. 标签(tags): 提取 3-5 个最能代表作品主题和风格的标签
2. 情绪(emotion): 判断作品的情感基调 (positive/negative/neutral/inspiring/melancholic)
3. 质量评分(quality_score): 0-100 分评估内容质量
4. 摘要(summary): 用一句话概括作品内容
5. 主题(themes): 提取 2-3 个核心主题词

输出格式(JSON):
{"tags": ["tag1", "tag2"], "emotion": "positive", "quality_score": 75, "summary": "...", "themes": ["theme1"]}"""

    async def execute(self, **kwargs) -> dict[str, Any]:
        """分析作品内容"""
        content = kwargs.get("content", "")
        tags = kwargs.get("tags", [])
        category = kwargs.get("category")

        if not content:
            return {"success": False, "error": "作品内容不能为空"}

        tags_str = f"已有标签: {('、'.join(tags))}" if tags else "无标签"
        category_str = f"创作类型: {category}" if category else ""

        prompt = f"""请分析以下作品内容:
{category_str}
{tags_str}

作品内容:
{content}

请直接输出JSON分析结果。"""

        try:
            response = await self.call_llm(
                prompt=prompt,
                system=self.SYSTEM_PROMPT,
                temperature=0.2,  # 低温度确保分析稳定
                max_tokens=300,
            )

            result = self._parse_analysis(response)

            await self.emit_event("content_analyzed", {
                "emotion": result.get("emotion", "neutral"),
                "quality_score": result.get("quality_score", 0),
            })

            return {"success": True, **result}

        except Exception as e:
            return {"success": False, "error": str(e)}

    def _parse_analysis(self, response: str) -> dict[str, Any]:
        """解析 LLM 返回的分析结果"""
        import json

        text = response.strip()
        if "```json" in text:
            text = text.split("```json")[1].split("```")[0]
        elif "```" in text:
            text = text.split("```")[1].split("```")[0]

        try:
            data = json.loads(text)
            return {
                "tags": data.get("tags", []),
                "emotion": data.get("emotion", "neutral"),
                "quality_score": float(data.get("quality_score", 0)),
                "summary": data.get("summary", ""),
                "themes": data.get("themes", []),
            }
        except (json.JSONDecodeError, ValueError):
            return {
                "tags": [], "emotion": "neutral",
                "quality_score": 0, "summary": response[:100],
                "themes": [],
            }
