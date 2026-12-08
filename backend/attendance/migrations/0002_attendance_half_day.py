from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('attendance', '0001_initial'),
    ]

    operations = [
        migrations.AlterField(
            model_name='attendance',
            name='status',
            field=models.CharField(
                choices=[
                    ('P', 'Present'),
                    ('A', 'Absent'),
                    ('L', 'Late'),
                    ('H', 'Half Day'),
                ],
                default='P',
                max_length=1,
            ),
        ),
    ]