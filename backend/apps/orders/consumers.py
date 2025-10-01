import json
from channels.generic.websocket import AsyncJsonWebsocketConsumer


class StaffOrdersConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        user = self.scope.get('user')
        if not user or not getattr(user, 'is_authenticated', False):
            await self.close(code=4401)
            return
        if getattr(user, 'role', None) not in ('preparateur','caissier','admin') and not getattr(user, 'is_staff', False):
            await self.close(code=4403)
            return
        await self.channel_layer.group_add('staff-orders', self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard('staff-orders', self.channel_name)

    async def order_status_update(self, event):
        await self.send_json(event['data'])
