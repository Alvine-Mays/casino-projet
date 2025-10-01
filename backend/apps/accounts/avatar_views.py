import os, time
from django.conf import settings
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status

class MeAvatarUploadView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        f = request.FILES.get('image')
        if not f:
            return Response({'status':'error','message':'Champ image manquant'}, status=status.HTTP_400_BAD_REQUEST)
        name, ext = os.path.splitext(f.name)
        ts = int(time.time())
        rel_path = f"users/{request.user.id}/{ts}{ext or '.jpg'}"
        saved_path = default_storage.save(rel_path, ContentFile(f.read()))
        url = request.build_absolute_uri(settings.MEDIA_URL + saved_path)
        request.user.avatar_url = url
        request.user.save(update_fields=['avatar_url'])
        return Response({'status':'success','message':'Avatar mis à jour','data': {'avatar_url': url}})
