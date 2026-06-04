"""
社交记忆存储 — 基于 ChromaDB 的向量检索 + 本地 SQLite 结构化存储
"""

import json
import hashlib
from typing import Optional
from datetime import datetime


class MemoryStore:
    """
    社交记忆存储服务

    结构化数据: 内存 dict（生产环境可替换为 PostgreSQL）
    向量检索: ChromaDB（可选依赖）
    """

    def __init__(self, chroma_persist_dir: str = "./chroma_data"):
        self._memories: list[dict] = []
        self._chroma_collection = None
        self._init_chroma(chroma_persist_dir)

    def _init_chroma(self, persist_dir: str) -> None:
        """初始化 ChromaDB（可选）"""
        try:
            import chromadb
            client = chromadb.PersistentClient(path=persist_dir)
            self._chroma_collection = client.get_or_create_collection(
                name="social_memories",
                metadata={"hnsw:space": "cosine"},
            )
        except ImportError:
            print("[MemoryStore] ChromaDB not installed, using in-memory storage")
            self._chroma_collection = None
        except Exception as e:
            print(f"[MemoryStore] ChromaDB init failed: {e}, using in-memory")
            self._chroma_collection = None

    def _text_hash(self, text: str) -> str:
        return hashlib.md5(text.encode()).hexdigest()[:12]

    async def add(self, user_id: str, target_user_id: str,
                  topic: str, content: str) -> dict:
        """添加一条记忆"""
        memory = {
            "id": f"mem_{self._text_hash(content)}_{len(self._memories)}",
            "user_id": user_id,
            "target_user_id": target_user_id,
            "topic": topic,
            "content": content,
            "created_at": datetime.now().isoformat(),
        }
        self._memories.append(memory)

        # 同时写入向量数据库
        if self._chroma_collection:
            try:
                self._chroma_collection.upsert(
                    ids=[memory["id"]],
                    documents=[content],
                    metadatas=[{
                        "user_id": user_id,
                        "target_user_id": target_user_id,
                        "topic": topic,
                    }],
                )
            except Exception as e:
                print(f"[MemoryStore] ChromaDB upsert error: {e}")

        return memory

    async def search(self, user_id: str, keyword: Optional[str] = None,
                      target_user_id: Optional[str] = None,
                      topic: Optional[str] = None,
                      limit: int = 10) -> list[dict]:
        """
        搜索记忆

        优先使用 ChromaDB 向量检索，回退到关键词匹配
        """
        results = []

        # 向量检索（如果有 ChromaDB 且有关键词）
        if self._chroma_collection and keyword:
            try:
                query_result = self._chroma_collection.query(
                    query_texts=[keyword],
                    n_results=min(limit, 20),
                    where={"user_id": user_id} if user_id else None,
                )
                if query_result and query_result["ids"]:
                    for i, doc_id in enumerate(query_result["ids"][0]):
                        # 从内存中找完整记录
                        mem = next((m for m in self._memories if m["id"] == doc_id), None)
                        if mem:
                            # 后置过滤
                            if target_user_id and mem.get("target_user_id") != target_user_id:
                                continue
                            if topic and mem.get("topic") != topic:
                                continue
                            results.append(mem)
                            if len(results) >= limit:
                                return results
            except Exception as e:
                print(f"[MemoryStore] ChromaDB query error: {e}")

        # 回退：内存关键词匹配
        if not results:
            user_memories = [m for m in self._memories if m.get("user_id") == user_id]

            for mem in user_memories:
                if target_user_id and mem.get("target_user_id") != target_user_id:
                    continue
                if topic and mem.get("topic") != topic:
                    continue
                if keyword and keyword not in mem.get("content", ""):
                    continue
                results.append(mem)
                if len(results) >= limit:
                    break

        return results

    async def get_by_user(self, user_id: str, target_user_id: str) -> list[dict]:
        """获取与特定用户的互动记忆"""
        return [
            m for m in self._memories
            if m.get("user_id") == user_id
            and m.get("target_user_id") == target_user_id
        ]

    async def delete(self, memory_id: str) -> bool:
        """删除记忆"""
        before = len(self._memories)
        self._memories = [m for m in self._memories if m.get("id") != memory_id]

        if self._chroma_collection:
            try:
                self._chroma_collection.delete(ids=[memory_id])
            except Exception:
                pass

        return len(self._memories) < before
