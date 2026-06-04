"""
安全护栏 — Agent 输出的内容过滤与安全审核
"""

import re
from typing import Optional


class Guardrails:
    """Agent 输出安全护栏"""

    # 敏控词模式（基础版，可扩展）
    SENSITIVE_PATTERNS = [
        r"(?i)(?:转账|打款|付款|汇款|收款码|银行账号)",
        r"(?i)(?:密码|身份证号|手机号|住址)",
    ]

    # 不允许 Agent 处理的操作
    FORBIDDEN_ACTIONS = [
        "money_transfer", "password_change",
        "personal_info_modify", "account_delete",
    ]

    @classmethod
    def check_content(cls, text: str) -> dict:
        """
        检查内容安全性

        Returns:
            {"safe": bool, "risk_level": str, "reasons": list[str]}
        """
        reasons = []
        risk_level = "safe"

        for pattern in cls.SENSITIVE_PATTERNS:
            if re.search(pattern, text):
                reasons.append(f"包含敏感信息模式: {pattern}")
                risk_level = "high"

        if len(text) > 500:
            reasons.append("内容过长")
            risk_level = max(risk_level, "medium", key=lambda x: {"safe": 0, "low": 1, "medium": 2, "high": 3}.get(x, 0))

        if len(reasons) == 0:
            return {"safe": True, "risk_level": "safe", "reasons": []}

        return {"safe": False, "risk_level": risk_level, "reasons": reasons}

    @classmethod
    def check_action(cls, action: str) -> dict:
        """检查操作是否在 Agent 允许范围内"""
        if action in cls.FORBIDDEN_ACTIONS:
            return {
                "allowed": False,
                "reason": f"操作 {action} 必须由真人确认",
            }
        return {"allowed": True, "reason": ""}

    @classmethod
    def filter_output(cls, text: str) -> str:
        """过滤 Agent 输出中的敏感信息"""
        result = text
        for pattern in cls.SENSITIVE_PATTERNS:
            result = re.sub(pattern, "[已过滤]", result)
        return result
