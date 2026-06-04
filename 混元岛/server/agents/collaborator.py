"""
协作匹配 Agent — 基于技能图谱与兴趣相似度的创作者配对
"""

from typing import Any
from agents.base import BaseAgent
from models.schemas import AgentType


class CollaboratorAgent(BaseAgent):
    """协作匹配 Agent: 基于技能互补与兴趣相似度匹配创作协作者"""

    agent_type = AgentType.COLLABORATOR
    description = "创作者协作智能匹配"
    version = "1.0"

    SYSTEM_PROMPT = """你是一个创作者配对助手，基于用户的技能、兴趣和创作方向，推荐最合适的协作者。

匹配逻辑:
1. 技能互补: 一个人擅长写文案，另一个人擅长视觉设计，两者可以组合
2. 风格相似: 创作风格和审美相近的人更容易愉快合作
3. 兴趣交叉: 有共同兴趣领域但各有所长的创作者
4. 活跃度: 更活跃的创作者更值得推荐

输出格式(JSON array):
[{"reason": "推荐理由", "match_score": 0-100, "collaboration_hint": "可以如何合作"}]"""

    # 模拟创作者池（生产环境从数据库读取）
    MOCK_CREATORS = [
        {"id": "c1", "name": "水彩小王子", "skills": ["水彩", "手绘"], "interests": ["风景", "城市速写"], "category": "插画"},
        {"id": "c2", "name": "光影猎人", "skills": ["摄影", "后期修图"], "interests": ["人像", "街拍"], "category": "摄影"},
        {"id": "c3", "name": "文案小魔", "skills": ["文案", "排版"], "interests": ["诗歌", "散文"], "category": "写作"},
        {"id": "c4", "name": "UI小能手", "skills": ["UI设计", "动效"], "interests": ["极简风", "交互设计"], "category": "设计"},
        {"id": "c5", "name": "像素画家", "skills": ["像素画", "游戏美术"], "interests": ["复古风", "游戏"], "category": "插画"},
        {"id": "c6", "name": "诗意镜头", "skills": ["摄影", "视频"], "interests": ["自然", "微距"], "category": "摄影"},
        {"id": "c7", "name": "设计哲学家", "skills": ["品牌设计", "Logo"], "interests": ["极简主义", " typography"], "category": "设计"},
        {"id": "c8", "name": "故事编织者", "skills": ["小说", "编剧"], "interests": ["科幻", "悬疑"], "category": "写作"},
    ]

    async def execute(self, **kwargs) -> dict[str, Any]:
        """匹配协作创作者"""
        user_skills = kwargs.get("skills", [])
        user_interests = kwargs.get("interests", [])
        user_category = kwargs.get("category")
        limit = kwargs.get("limit", 5)

        if not user_skills and not user_interests:
            return {"success": False, "error": "skills 或 interests 至少需要一个"}

        # 1. 基础匹配（技能交集 + 兴趣相似度）
        candidates = []
        for creator in self.MOCK_CREATORS:
            if creator["id"] == kwargs.get("user_id"):
                continue

            score = self._calculate_match_score(
                user_skills, user_interests, user_category,
                creator["skills"], creator["interests"], creator["category"],
            )
            if score > 0:
                candidates.append({"creator": creator, "score": score})

        candidates.sort(key=lambda x: x["score"], reverse=True)
        top = candidates[:limit]

        # 2. LLM 生成推荐理由
        if top:
            creators_desc = "\n".join(
                f"- {c['creator']['name']}: 擅长{('、'.join(c['creator']['skills']))}, 兴趣{('、'.join(c['creator']['interests']))}"
                for c in top
            )
            prompt = f"""用户技能: {('、'.join(user_skills))}
用户兴趣: {('、'.join(user_interests))}

候选创作者:
{creators_desc}

请为每个候选者生成推荐理由和合作建议。直接输出JSON array。"""

            try:
                response = await self.call_llm(
                    prompt=prompt,
                    system=self.SYSTEM_PROMPT,
                    temperature=0.5,
                    max_tokens=500,
                )
                parsed = self._parse_matches(response)
                for i, p in enumerate(parsed[:len(top)]):
                    top[i]["reason"] = p.get("reason", "")
                    top[i]["collaboration_hint"] = p.get("collaboration_hint", "")
            except Exception:
                pass  # LLM 失败时使用基础匹配结果

        matches = [
            {
                "id": c["creator"]["id"],
                "name": c["creator"]["name"],
                "skills": c["creator"]["skills"],
                "interests": c["creator"]["interests"],
                "category": c["creator"]["category"],
                "match_score": c["score"],
                "reason": c.get("reason", "技能与兴趣匹配"),
                "collaboration_hint": c.get("collaboration_hint", "可以尝试合作创作"),
            }
            for c in top
        ]

        await self.emit_event("collaboration_matched", {
            "user_skills": user_skills,
            "match_count": len(matches),
        })

        return {"success": True, "matches": matches}

    def _calculate_match_score(self, u_skills, u_interests, u_category,
                               c_skills, c_interests, c_category) -> float:
        """计算匹配分数"""
        score = 0.0

        # 技能互补（对方有你没有的技能 → 高互补价值）
        c_new_skills = set(c_skills) - set(u_skills)
        c_shared_skills = set(c_skills) & set(u_skills)
        score += len(c_new_skills) * 15  # 互补技能更值钱
        score += len(c_shared_skills) * 5  # 共同技能有基础

        # 兴趣相似
        shared_interests = set(u_interests) & set(c_interests)
        score += len(shared_interests) * 10

        # 同类创作
        if u_category and c_category == u_category:
            score += 10
        elif u_category and c_category != u_category:
            score += 15  # 跨领域更有创意碰撞

        return min(score, 100)

    def _parse_matches(self, response: str) -> list[dict]:
        """解析 LLM 返回的匹配结果"""
        import json
        text = response.strip()
        if "```json" in text:
            text = text.split("```json")[1].split("```")[0]
        elif "```" in text:
            text = text.split("```")[1].split("```")[0]
        try:
            return json.loads(text)
        except (json.JSONDecodeError, ValueError):
            return []
