from django.db import migrations

ADD = " It has now been updated as VESLINK: a new Arabic, English and Ukrainian interface, with sign-in by face recognition or a WhatsApp code."


def add_update(apps, schema_editor):
    """Add the VESLINK update to the Falcon story, keeping any edits made in the admin."""
    for story in apps.get_model("content", "ClientStory").objects.filter(client="Falcon Shipping"):
        if "VESLINK" not in story.summary:
            story.summary += ADD
            story.save(update_fields=["summary"])


class Migration(migrations.Migration):
    dependencies = [("content", "0004_trainingmodule")]
    operations = [migrations.RunPython(add_update, migrations.RunPython.noop)]
