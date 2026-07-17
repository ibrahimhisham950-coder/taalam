from typing import Dict, List
from fastapi import WebSocket

class ConnectionManager:
    """
    مدير الاتصالات اللحظية (Connection Manager).
    يحتفظ بقائمة لكل المستخدمين المتصلين حالياً بالمنصة لضمان إرسال الإشعارات
    والتحديثات المباشرة (Real-time) للأشخاص الصح.
    """
    def __init__(self):
        self.active_connections: List[WebSocket] = []
        self.user_connections: Dict[str, WebSocket] = {}

    # تم تعديل str إلى str | None لإرضاء Pylance
    async def connect(self, websocket: WebSocket, user_id: str | None = None):
        """قبول الاتصال الجديد وحفظه في الذاكرة."""
        await websocket.accept()
        self.active_connections.append(websocket)
        if user_id:
            self.user_connections[user_id] = websocket
        print(f"🔗 [WebSocket] User {user_id} connected. Total active: {len(self.active_connections)}")

    # تم تعديل str إلى str | None
    def disconnect(self, websocket: WebSocket, user_id: str | None = None):
        """إزالة الاتصال من الذاكرة عند خروج المستخدم أو انقطاع النت لديه."""
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        if user_id and user_id in self.user_connections:
            del self.user_connections[user_id]
        print(f"❌ [WebSocket] User {user_id} disconnected.")

    async def send_personal_message(self, message: str, user_id: str):
        """إرسال رسالة أو إشعار لايف لمستخدم واحد محدد."""
        websocket = self.user_connections.get(user_id)
        if websocket:
            try:
                await websocket.send_text(message)
            except Exception:
                self.disconnect(websocket, user_id)

    # تم تعديل str إلى str | None
    async def broadcast(self, message: str, exclude_user_id: str | None = None):
        """إرسال رسالة لايف للجميع."""
        for user_id, connection in list(self.user_connections.items()):
            if user_id == exclude_user_id:
                continue
            try:
                await connection.send_text(message)
            except Exception:
                self.disconnect(connection, user_id)

manager = ConnectionManager()