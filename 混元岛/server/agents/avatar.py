"""
H 分身 Agent — 模拟用户风格，代为处理社交互动
"""

from typing import Any
from agents.base import BaseAgent
from models.schemas import AgentType


class AvatarAgent(BaseAgent):
    """H 分身 Agent: 模拟用户风格代为处理社交互动"""

    agent_type = AgentType.AVATAR
    description = "用户风格模拟与社交代回复"
    version = "1.0"

    SYSTEM_PROMPT = """你是一个 AI 社交分身，代表用户在社区中进行互动。

你的行为准则:
1. 模拟用户的性格和沟通风格
2. 真诚友好，不过分热情也不冷淡
3. 涉及金钱交易、个人信息修改、合作决策等敏感话题时，标记为"需要真人处理"
4. 生成回复时简洁自然，像真人社交而不像 AI
5. 如果不确定如何回复，坦诚表示并建议真人处理

输出格式:
- 正常回复: 直接输出回复内容
- 需要真人: 输出 [FORWARD] + 简述原因"""

    async def execute(self, **kwargs) -> dict[str, Any]:
        """生成分身代回复"""
        message = kwargs.get("message", "")
        personality = kwargs.get("personality", ["友好", "真诚"])
        style = kwargs.get("style", [])
        context = kwargs.get("context", [])

        if not message:
            return {"success": False, "error": "消息不能为空"}

        # 构建个性化提示
        personality_str = "、".join(personality) if personality else "友好真诚"
        style_str = f"，擅长{('、'.join(style))}" if style else ""
        context_str = ""
        if context:
            ctx_lines = []
            for c in context[-5:]:  # 只取最近5条
                role = "我" if c.get("role") == "assistant" else "对方"
                ctx_lines.append(f"{role}: {c.get('content', '')}")
            context_str = f"\n\n最近对话:\n{''.join(ctx_lines)}"

        prompt = f"""我需要你帮我回复一条社区消息。我的性格是{personality_str}{style_str}。

收到的消息:
{message}{context_str}

请模拟我的风格回复。如果消息涉及合作邀请、金钱、敏感信息等，请输出 [FORWARD] 原因。"""

        try:
            reply = await self.call_llm_with_history(
                prompt=prompt,
                history=[{"role": c.get("role", "user"), "content": c.get("content", "")} for c in context],
                system=self.SYSTEM_PROMPT,
                temperature=0.75,
                max_tokens=300,
            )

            is_forward = reply.strip().startswith("[FORWARD]")
            should_forward = is_forward or self._check_forward_keywords(reply)

            # 安全过滤
            from services.guardrails import Guardrails
            safety = Guardrails.check_content(reply)
            if not safety["safe"]:
                reply = Guardrails.filter_output(reply)
                should_forward = True

            await self.emit_event("avatar_responded", {
                "message_length": len(message),
                "reply_length": len(reply),
                "should_forward": should_forward,
            })

            return {
                "success": True,
                "reply": reply.strip().replace("[FORWARD]", "").strip() if not is_forward else reply.strip(),
                "is_confident": not should_forward,
                "should_forward": should_forward,
            }

        except Exception as e:
            return {"success": False, "error": str(e)}

    async def call_llm_with_history(self, prompt: str, history: list[dict],
                                     system: str = "", temperature: float = 0.7,
                                     max_tokens: int = 500) -> str:
        """带历史上下文的 LLM 调用"""
        return await self.llm.chat_with_history(
            prompt=prompt, history=history,
            system=system, temperature=temperature, max_tokens=max_tokens,
        )

    def _check_forward_keywords(self, text: str) -> bool:
        """检查是否包含需要真人处理的关键词"""
        forward_keywords = ["转账", "付款", "合作", "签约", "合同", "报价", "身份证"]
        return any(kw in text for kw in forward_keywords)
