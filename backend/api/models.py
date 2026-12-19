from django.db import models


class VerifiedEmail(models.Model):
    """
    Stores emails that have already verified their inbox via 6-digit OTP.
    Once verified, the user never needs to verify via OTP again for future messages.
    """
    email = models.CharField(max_length=254, unique=True, db_index=True)
    verified_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.email
