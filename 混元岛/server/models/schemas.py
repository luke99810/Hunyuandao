from pydantic import BaseModel, Field
from typing import Optional, Any
from enum import Enum


class MessageType(str, Enum):
    """消息路由 Agent 的分类结果"""
    URGENT = "urgent"      # 紧急：@你、合作邀请、重要私信
    NORMAL = "normal"      # 普通：评论、互动通知
    ARCHIVE = "archive"     # 归档：点赞、关注推送、系统通知


class AgentType(str, Enum):
    """Agent 类型枚举"""
    ICEBREAKER = "icebreaker"
    AVATAR = "avatar"
    ROUTER = "router"
    MEMORY = "memory"
    COLLABORATOR = "collaborator"
    CONTENT = "content"


class IcebreakRequest(BaseModel):
    """破冰官请求"""
    content: str = Field(..., description="作品文本内容")
    tags: list[str] = Field(default_factory=list, description="作品标签")
    author_id: str = Field(..., description="作者ID")
    author_name: str = Field(default="", description="作者名称")
    image_url: Optional[str] = Field(None, description="作品图片URL")
    category: Optional[str] = Field(None, description="创作类型：插画/摄影/写作/设计/通用")


class IcebreakResponse(BaseModel):
    """破冰官响应"""
    comment: str = Field(..., description="生成的破冰评论")
    agent_id: str = Field(default="icebreaker", description="Agent标识")
    confidence: float = Field(default=0.0, description="生成置信度")


class RouteMessageRequest(BaseModel):
    """消息路由请求"""
    content: str = Field(..., description="消息内容")
    sender_id: str = Field(default="", description="发送者ID")
    sender_name: str = Field(default="", description="发送者名称")
    is_direct: bool = Field(default=False, description="是否私信")
    mentions_user: bool = Field(default=False, description="是否@了当前用户")


class RouteMessageResponse(BaseModel):
    """消息路由响应"""
    category: MessageType = Field(..., description="消息分类")
    reason: str = Field(default="", description="分类理由")
    priority: int = Field(default=0, description="优先级 0-100")


class MemorySearchRequest(BaseModel):
    """记忆检索请求"""
    user_id: str = Field(..., description="当前用户ID")
    keyword: Optional[str] = Field(None, description="搜索关键词")
    target_user_id: Optional[str] = Field(None, description="目标用户ID")
    topic: Optional[str] = Field(None, description="话题类型：互动/关注/评论/作品")
    limit: int = Field(default=10, description="返回数量上限")


class MemorySearchResponse(BaseModel):
    """记忆检索响应"""
    memories: list[dict[str, Any]] = Field(default_factory=list, description="记忆列表")
    total: int = Field(default=0, description="总匹配数")


class MemoryAddRequest(BaseModel):
    """记忆添加请求"""
    user_id: str = Field(..., description="当前用户ID")
    target_user_id: str = Field(..., description="目标用户ID")
    topic: str = Field(..., description="话题类型")
    content: str = Field(..., description="记忆内容")


class AvatarRespondRequest(BaseModel):
    """H 分身代回复请求"""
    user_id: str = Field(..., description="用户ID")
    message: str = Field(..., description="需要回复的消息")
    context: Optional[list[dict]] = Field(default_factory=list, description="对话上下文")
    personality: list[str] = Field(default_factory=list, description="分身性格标签")
    style: list[str] = Field(default_factory=list, description="分身风格标签")


class AvatarRespondResponse(BaseModel):
    """H 分身代回复响应"""
    reply: str = Field(..., description="分身生成的回复")
    is_confident: bool = Field(default=True, description="是否确信可以代回复")
    should_forward: bool = Field(default=False, description="是否建议转给真人")


class ContentAnalyzeRequest(BaseModel):
    """内容分析请求"""
    content: str = Field(..., description="作品文本内容")
    tags: list[str] = Field(default_factory=list, description="已有标签")
    category: Optional[str] = Field(None, description="创作类型")


class ContentAnalyzeResponse(BaseModel):
    """内容分析响应"""
    tags: list[str] = Field(default_factory=list, description="提取的标签")
    emotion: str = Field(default="neutral", description="情绪分析")
    quality_score: float = Field(default=0.0, description="内容质量评分 0-100")
    summary: str = Field(default="", description="内容摘要")
    themes: list[str] = Field(default_factory=list, description="主题提取")


class CollaborateMatchRequest(BaseModel):
    """协作匹配请求"""
    user_id: str = Field(..., description="当前用户ID")
    skills: list[str] = Field(default_factory=list, description="用户技能")
    interests: list[str] = Field(default_factory=list, description="用户兴趣")
    category: Optional[str] = Field(None, description="创作类型")
    limit: int = Field(default=5, description="推荐数量")


class CollaborateMatchResponse(BaseModel):
    """协作匹配响应"""
    matches: list[dict[str, Any]] = Field(default_factory=list, description="匹配的创作者列表")


class AgentEvent(BaseModel):
    """Agent 事件（用于事件总线）"""
    event_type: str = Field(..., description="事件类型")
    agent_type: AgentType = Field(..., description="触发Agent")
    payload: dict[str, Any] = Field(default_factory=dict, description="事件数据")
    timestamp: float = Field(default_factory=lambda: __import__("time").time())
