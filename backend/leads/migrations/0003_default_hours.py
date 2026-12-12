from datetime import time

from django.db import migrations


def seed(apps, schema_editor):
    BookingSettings = apps.get_model("leads", "BookingSettings")
    WeeklyHours = apps.get_model("leads", "WeeklyHours")
    BookingSettings.objects.get_or_create(pk=1)
    if not WeeklyHours.objects.exists():
        for weekday in (6, 0, 1, 2, 3):  # Sunday to Thursday, Cairo working week
            WeeklyHours.objects.create(weekday=weekday, start=time(10), end=time(16))


class Migration(migrations.Migration):
    dependencies = [("leads", "0002_booking_slots")]
    operations = [migrations.RunPython(seed, migrations.RunPython.noop)]
