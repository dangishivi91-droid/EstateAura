from decimal import Decimal
from django.conf import settings
from django.db import models


class Property(models.Model):
    """Real estate listing managed through Django Admin and exposed via API."""

    PURPOSE_BUY = 'buy'
    PURPOSE_RENT = 'rent'
    PURPOSE_CHOICES = [
        (PURPOSE_BUY, 'Buy'),
        (PURPOSE_RENT, 'Rent'),
    ]

    STATUS_ACTIVE = 'active'
    STATUS_DRAFT = 'draft'
    STATUS_SOLD = 'sold'
    STATUS_RENTED = 'rented'
    STATUS_CHOICES = [
        (STATUS_ACTIVE, 'Active / Published'),
        (STATUS_DRAFT, 'Draft'),
        (STATUS_SOLD, 'Sold'),
        (STATUS_RENTED, 'Rented'),
    ]

    TYPE_APARTMENT = 'apartment'
    TYPE_VILLA = 'villa'
    TYPE_PENTHOUSE = 'penthouse'
    TYPE_HOUSE = 'house'
    TYPE_PLOT = 'plot'
    TYPE_STUDIO = 'studio'
    TYPE_COMMERCIAL = 'commercial'
    PROPERTY_TYPE_CHOICES = [
        (TYPE_APARTMENT, 'Apartment'),
        (TYPE_VILLA, 'Villa'),
        (TYPE_PENTHOUSE, 'Penthouse'),
        (TYPE_HOUSE, 'Independent House'),
        (TYPE_PLOT, 'Plot / Land'),
        (TYPE_STUDIO, 'Studio'),
        (TYPE_COMMERCIAL, 'Commercial'),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField()
    location = models.CharField(max_length=200)
    property_type = models.CharField(
        max_length=50,
        choices=PROPERTY_TYPE_CHOICES,
        default=TYPE_APARTMENT,
    )
    price = models.DecimalField(max_digits=14, decimal_places=2)
    price_label = models.CharField(
        max_length=60,
        blank=True,
        help_text='Optional custom display price (e.g. ₹2.45 Cr or ₹45,000/month).',
    )
    bedrooms = models.PositiveSmallIntegerField(default=0)
    bathrooms = models.PositiveSmallIntegerField(default=0)
    area = models.PositiveIntegerField(help_text='Built-up area in sq. ft.')
    listing_purpose = models.CharField(
        max_length=10,
        choices=PURPOSE_CHOICES,
        default=PURPOSE_BUY,
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default=STATUS_ACTIVE,
    )
    cover_image = models.ImageField(
        upload_to='properties/',
        blank=True,
        null=True,
    )
    amenities = models.TextField(
        blank=True,
        help_text='Comma-separated amenities (e.g. Swimming pool, Covered parking).',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'Properties'

    def __str__(self):
        return f'{self.title} ({self.location})'

    @property
    def formatted_price(self):
        if self.price_label:
            return self.price_label

        amount = Decimal(self.price)
        if amount >= Decimal('10000000'):
            formatted = f'₹{amount / Decimal("10000000"):.2f} Cr'
        elif amount >= Decimal('100000'):
            formatted = f'₹{amount / Decimal("100000"):.2f} Lac'
        else:
            formatted = f'₹{amount:,.0f}'

        if self.listing_purpose == self.PURPOSE_RENT:
            return f'{formatted}/mo'
        return formatted

    @property
    def listing_badge(self):
        if self.status != self.STATUS_ACTIVE:
            return self.get_status_display()
        return 'For Rent' if self.listing_purpose == self.PURPOSE_RENT else 'For Sale'


class PropertyImage(models.Model):
    """Additional gallery images for a property."""

    property = models.ForeignKey(
        Property,
        related_name='images',
        on_delete=models.CASCADE,
    )
    image = models.ImageField(upload_to='properties/gallery/')
    caption = models.CharField(max_length=150, blank=True)
    is_primary = models.BooleanField(default=False)
    sort_order = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['sort_order', 'id']

    def __str__(self):
        return f'Image for {self.property.title}'


class Inquiry(models.Model):
    """Property inquiry submitted by a visitor or signed-in user."""

    CONTACT_PHONE = 'phone'
    CONTACT_WHATSAPP = 'whatsapp'
    CONTACT_EMAIL = 'email'
    CONTACT_METHOD_CHOICES = [
        (CONTACT_PHONE, 'Phone call'),
        (CONTACT_WHATSAPP, 'WhatsApp'),
        (CONTACT_EMAIL, 'Email'),
    ]

    TIME_MORNING = 'morning'
    TIME_AFTERNOON = 'afternoon'
    TIME_EVENING = 'evening'
    VISIT_TIME_CHOICES = [
        (TIME_MORNING, 'Morning'),
        (TIME_AFTERNOON, 'Afternoon'),
        (TIME_EVENING, 'Evening'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='inquiries',
    )
    property = models.ForeignKey(
        Property,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='inquiries',
    )
    property_reference = models.CharField(
        max_length=255,
        blank=True,
        help_text='Free-text property name, area, or ID supplied when no property ID is linked.',
    )
    name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=30)
    contact_method = models.CharField(
        max_length=20,
        choices=CONTACT_METHOD_CHOICES,
        default=CONTACT_PHONE,
    )
    visit_date = models.DateField(null=True, blank=True)
    visit_time = models.CharField(
        max_length=20,
        choices=VISIT_TIME_CHOICES,
        blank=True,
    )
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'Inquiries'

    def __str__(self):
        target = self.property.title if self.property else (self.property_reference or 'General')
        return f'Inquiry from {self.name} ({target})'


class ContactMessage(models.Model):
    """General contact message submitted from the Contact page."""

    name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=30)
    message = models.TextField()
    is_resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'Contact from {self.name} ({self.email})'
