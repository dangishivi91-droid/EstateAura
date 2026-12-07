from django.contrib import admin

from .models import ContactMessage, Inquiry, Property, PropertyImage


class PropertyImageInline(admin.TabularInline):
    model = PropertyImage
    extra = 1
    fields = ('image', 'caption', 'is_primary', 'sort_order')


@admin.register(Property)
class PropertyAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'location',
        'property_type',
        'listing_purpose',
        'price',
        'bedrooms',
        'bathrooms',
        'area',
        'status',
        'created_at',
    )
    list_filter = ('status', 'listing_purpose', 'property_type', 'bedrooms')
    search_fields = ('title', 'location', 'description')
    list_editable = ('status',)
    inlines = [PropertyImageInline]


@admin.register(Inquiry)
class InquiryAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'email',
        'phone',
        'contact_method',
        'property',
        'property_reference',
        'visit_date',
        'visit_time',
        'created_at',
    )
    list_filter = ('contact_method', 'visit_time', 'created_at')
    search_fields = ('name', 'email', 'phone', 'property__title', 'property_reference', 'message')
    readonly_fields = ('created_at',)


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'phone', 'is_resolved', 'created_at')
    list_filter = ('is_resolved', 'created_at')
    list_editable = ('is_resolved',)
    search_fields = ('name', 'email', 'phone', 'message')
    readonly_fields = ('created_at',)
