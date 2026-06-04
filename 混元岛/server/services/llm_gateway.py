"""
LLM 统一网关 — 封装 LLM API 调用，统一管理密钥、模型选择、重试、限流
"""

from typing import Optional
from config import Settings, get_settings
from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage


class LLMGateway:
    """统一 LLM 网关，支持 OpenAI / DeepSeek 多模型切换"""

    def __init__(self, settings: Optional[Settings] = None):
        self.settings = settings or get_settings()
        self._client: Optional[ChatOpenAI] = None
        self._embedding_client = None

    @property
    def client(self) -> ChatOpenAI:
        if self._client is None:
            api_key = self.settings.openai_api_key or self.settings.deepseek_api_key
            base_url = self.settings.openai_base_url
            if self.settings.deepseek_api_key and not self.settings.openai_api_key:
                base_url = "https://api.deepseek.com/v1"
            self._client = ChatOpenAI(
                api_key=api_key,
                base_url=base_url,
                model=self.settings.default_model,
                temperature=0.7,
                max_tokens=500,
            )
        return self._client

    async def chat(self, prompt: str, system: str = "",
                   temperature: float = 0.7, max_tokens: int = 500) -> str:
        """
        发送聊天请求

        Args:
            prompt: 用户消息
            system: 系统提示词
            temperature: 温度参数
            max_tokens: 最大生成 token 数

        Returns:
            LLM 回复文本
        """
        messages = []
        if system:
            messages.append(SystemMessage(content=system))
        messages.append(HumanMessage(content=prompt))

        llm = ChatOpenAI(
            api_key=self.client.api_key,
            base_url=self.client.base_url,
            model=self.settings.default_model,
            temperature=temperature,
            max_tokens=max_tokens,
        )
        response = await llm.ainvoke(messages)
        return response.content

    async def chat_with_history(self, prompt: str, history: list[dict],
                                system: str = "", temperature: float = 0.7,
                                max_tokens: int = 500) -> str:
        """
        带历史上下文的聊天

        Args:
            prompt: 当前用户消息
            history: 对话历史 [{"role": "user"/"assistant", "content": "..."}]
            system: 系统提示词
        """
        from langchain_core.messages import HumanMessage, AIMessage

        messages = []
        if system:
            messages.append(SystemMessage(content=system))

        for msg in history:
            if msg["role"] == "user":
                messages.append(HumanMessage(content=msg["content"]))
            elif msg["role"] == "assistant":
                messages.append(AIMessage(content=msg["content"]))

        messages.append(HumanMessage(content=prompt))

        llm = ChatOpenAI(
            api_key=self.client.api_key,
            base_url=self.client.base_url,
            model=self.settings.default_model,
            temperature=temperature,
            max_tokens=max_tokens,
        )
        response = await llm.ainvoke(messages)
        return response.content

    def get_embeddings(self, texts: list[str]) -> list[list[float]]:
        """获取文本 embedding（用于向量检索）"""
        from langchain_openai import OpenAIEmbeddings

        embeddings = OpenAIEmbeddings(
            api_key=self.client.api_key,
            base_url=self.client.base_url,
            model=self.settings.embedding_model,
        )
        return embeddings.embed_documents(texts)
