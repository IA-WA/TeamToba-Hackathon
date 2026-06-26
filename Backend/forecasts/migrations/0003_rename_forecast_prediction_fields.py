from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ("forecasts", "0002_remove_itemsalesprediction_difference_and_more"),
    ]

    operations = [
        migrations.RenameField(
            model_name="totalsalesprediction",
            old_name="totals",
            new_name="predicted",
        ),
        migrations.RenameField(
            model_name="totalsalesprediction",
            old_name="projected_growth",
            new_name="projected_change",
        ),
        migrations.RenameField(
            model_name="provincesalesprediction",
            old_name="totals",
            new_name="predicted",
        ),
        migrations.RenameField(
            model_name="provincesalesprediction",
            old_name="projected_growth",
            new_name="projected_change",
        ),
        migrations.RenameField(
            model_name="itemsalesprediction",
            old_name="totals",
            new_name="predicted",
        ),
        migrations.RenameField(
            model_name="itemsalesprediction",
            old_name="projected_growth",
            new_name="projected_change",
        ),
    ]
