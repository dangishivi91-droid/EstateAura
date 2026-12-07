import re

from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.utils import timezone
from rest_framework import serializers

from .models import ContactMessage, Inquiry, Property, PropertyImage

User = get_user_model()


def validate_phone_number(value):
    """Ensure phone numbers contain at least 7 digits and only standard characters."""
    cleaned = value.strip()
    if not cleaned:
        raise serializers.ValidationError('Phone number is required.')
    if not re.match(r'^[+\d\s().-]+$', cleaned):
        raise serializers.ValidationError('Enter a valid phone number.')
    digits = re.sub(r'\D', '', cleaned)
    if len(digits) < 7 or len(digits) > 15:
        raise serializers.ValidationError('Phone number must contain between 7 and 15 digits.')
    return cleaned


def build_file_url(request, file_field):
    """Return an absolute URL for a Django FileField/ImageField when present."""
    if not file_field:
        return None
    url = file_field.url
    if request is not None:
        return request.build_absolute_uri(url)
    return url


class PropertyImageSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = PropertyImage
        fields = ('id', 'image', 'caption', 'is_primary', 'sort_order')

    def get_image(self, obj):
        return build_file_url(self.context.get('request'), obj.image)


class PropertySerializer(serializers.ModelSerializer):
    property_type_display = serializers.CharField(
        source='get_property_type_display',
        read_only=True,
    )
    listing_purpose_display = serializers.CharField(
        source='get_listing_purpose_display',
        read_only=True,
    )
    price_display = serializers.CharField(source='formatted_price', read_only=True)
    area_display = serializers.SerializerMethodField()
    listing_badge = serializers.CharField(read_only=True)
    image = serializers.SerializerMethodField()
    images = PropertyImageSerializer(many=True, read_only=True)
    amenities_list = serializers.SerializerMethodField()

    class Meta:
        model = Property
        fields = (
            'id',
            'title',
            'description',
            'location',
            'property_type',
            'property_type_display',
            'price',
            'price_display',
            'bedrooms',
            'bathrooms',
            'area',
            'area_display',
            'listing_purpose',
            'listing_purpose_display',
            'status',
            'listing_badge',
            'image',
            'images',
            'amenities_list',
            'created_at',
        )

    def get_area_display(self, obj):
        return f'{obj.area:,} sq. ft.'

    def get_image(self, obj):
        request = self.context.get('request')
        if obj.cover_image:
            return build_file_url(request, obj.cover_image)
        gallery = list(obj.images.all())
        primary = next((item for item in gallery if item.is_primary), None)
        chosen = primary or (gallery[0] if gallery else None)
        return build_file_url(request, chosen.image) if chosen else None

    def get_amenities_list(self, obj):
        if not obj.amenities:
            return []
        parts = re.split(r'[,\n]+', obj.amenities)
        return [item.strip() for item in parts if item.strip()]


class UserSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ('id', 'name', 'email')

    def get_name(self, obj):
        full_name = f'{obj.first_name} {obj.last_name}'.strip()
        return full_name or obj.username


class SignupSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True, required=False)

    def validate_name(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Full name is required.')
        return cleaned

    def validate_email(self, value):
        cleaned = value.strip().lower()
        if (
            User.objects.filter(email__iexact=cleaned).exists()
            or User.objects.filter(username__iexact=cleaned).exists()
        ):
            raise serializers.ValidationError('An account with this email already exists.')
        return cleaned

    def validate(self, attrs):
        password = attrs.get('password')
        confirm_password = attrs.get('confirm_password')
        if confirm_password is not None and password != confirm_password:
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})

        candidate = User(
            username=attrs.get('email', ''),
            email=attrs.get('email', ''),
            first_name=attrs.get('name', ''),
        )
        validate_password(password, user=candidate)
        return attrs

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data['email'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data['name'],
        )


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get('email', '').strip().lower()
        password = attrs.get('password', '')

        matched_user = User.objects.filter(email__iexact=email).first()
        if matched_user is None:
            matched_user = User.objects.filter(username__iexact=email).first()

        if matched_user is None:
            raise serializers.ValidationError('Email or password is incorrect.')

        user = authenticate(
            request=self.context.get('request'),
            username=matched_user.username,
            password=password,
        )
        if user is None or not user.is_active:
            raise serializers.ValidationError('Email or password is incorrect.')

        attrs['user'] = user
        return attrs


class InquirySerializer(serializers.ModelSerializer):
    property_title = serializers.CharField(source='property.title', read_only=True)

    class Meta:
        model = Inquiry
        fields = (
            'id',
            'property',
            'property_title',
            'property_reference',
            'name',
            'email',
            'phone',
            'contact_method',
            'visit_date',
            'visit_time',
            'message',
            'created_at',
        )
        read_only_fields = ('id', 'property_title', 'created_at')

    def validate_name(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Full name is required.')
        return cleaned

    def validate_phone(self, value):
        return validate_phone_number(value)

    def validate_message(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Message is required.')
        return cleaned

    def validate_property(self, value):
        if value is not None and value.status != Property.STATUS_ACTIVE:
            raise serializers.ValidationError('Selected property is not currently available.')
        return value

    def validate_visit_date(self, value):
        if value is not None and value < timezone.localdate():
            raise serializers.ValidationError('Preferred visit date cannot be in the past.')
        return value

    def validate(self, attrs):
        prop = attrs.get('property')
        ref = (attrs.get('property_reference') or '').strip()
        attrs['property_reference'] = ref
        if prop is None and ref.isdigit():
            matched = Property.objects.filter(id=int(ref), status=Property.STATUS_ACTIVE).first()
            if matched is not None:
                attrs['property'] = matched
        return attrs


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ('id', 'name', 'email', 'phone', 'message', 'created_at')
        read_only_fields = ('id', 'created_at')

    def validate_name(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Full name is required.')
        return cleaned

    def validate_phone(self, value):
        return validate_phone_number(value)

    def validate_message(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Message is required.')
        return cleaned
