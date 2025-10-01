from django.db import migrations
from django.contrib.auth.hashers import make_password


def seed_admin(apps, schema_editor):
    User = apps.get_model('accounts', 'User')
    if not User.objects.filter(username='admin').exists():
        User.objects.create(
            username='admin',
            email='admin@example.com',
            role='admin',
            is_staff=True,
            is_superuser=True,
            must_change_password=True,
            password=make_password('admin'),
        )


class Migration(migrations.Migration):
    dependencies = [
        ('accounts', '0002_user_must_change_password'),
    ]

    operations = [
        migrations.RunPython(seed_admin),
    ]
