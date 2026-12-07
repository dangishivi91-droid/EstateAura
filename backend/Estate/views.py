from decimal import Decimal, InvalidOperation

from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import ContactMessage, Inquiry, Property
from .serializers import (
    ContactMessageSerializer,
    InquirySerializer,
    LoginSerializer,
    PropertySerializer,
    SignupSerializer,
    UserSerializer,
)


def build_auth_response(user, http_status=status.HTTP_200_OK):
    refresh = RefreshToken.for_user(user)
    return Response(
        {
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': UserSerializer(user).data,
        },
        status=http_status,
    )


def parse_decimal_param(raw_value, param_name):
    try:
        value = Decimal(raw_value)
    except (InvalidOperation, TypeError):
        raise ValidationError({param_name: f'Invalid numeric value for {param_name}.'})
    if value < 0:
        raise ValidationError({param_name: f'{param_name} cannot be negative.'})
    return value


class SignupView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = SignupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return build_auth_response(user, http_status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={'request': request})
        if not serializer.is_valid():
            errors = serializer.errors
            detail = errors.get('non_field_errors')
            if detail:
                return Response({'detail': detail[0]}, status=status.HTTP_401_UNAUTHORIZED)
            return Response(errors, status=status.HTTP_400_BAD_REQUEST)
        user = serializer.validated_data['user']
        return build_auth_response(user, http_status=status.HTTP_200_OK)


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data, status=status.HTTP_200_OK)


class PropertyListView(generics.ListAPIView):
    serializer_class = PropertySerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = (
            Property.objects.filter(status=Property.STATUS_ACTIVE)
            .prefetch_related('images')
        )
        params = self.request.query_params

        search = (params.get('search') or '').strip()
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search)
                | Q(description__icontains=search)
                | Q(location__icontains=search)
                | Q(property_type__icontains=search)
                | Q(amenities__icontains=search)
            )

        location = (params.get('location') or '').strip()
        if location:
            queryset = queryset.filter(location__icontains=location)

        prop_type = (params.get('type') or '').strip()
        if prop_type:
            queryset = queryset.filter(property_type__iexact=prop_type)

        purpose = (params.get('purpose') or '').strip()
        if purpose:
            queryset = queryset.filter(listing_purpose__iexact=purpose)

        min_price = (params.get('min_price') or '').strip()
        if min_price:
            queryset = queryset.filter(price__gte=parse_decimal_param(min_price, 'min_price'))

        max_price = (params.get('max_price') or '').strip()
        if max_price:
            queryset = queryset.filter(price__lte=parse_decimal_param(max_price, 'max_price'))

        bedrooms = (params.get('bedrooms') or '').strip()
        if bedrooms:
            if bedrooms.endswith('+'):
                count_str = bedrooms[:-1]
                if not count_str.isdigit():
                    raise ValidationError({'bedrooms': 'Invalid bedrooms filter.'})
                queryset = queryset.filter(bedrooms__gte=int(count_str))
            elif bedrooms.isdigit():
                queryset = queryset.filter(bedrooms=int(bedrooms))
            else:
                raise ValidationError({'bedrooms': 'Invalid bedrooms filter.'})

        min_bedrooms = (params.get('min_bedrooms') or '').strip()
        if min_bedrooms:
            if not min_bedrooms.isdigit():
                raise ValidationError({'min_bedrooms': 'Invalid min_bedrooms filter.'})
            queryset = queryset.filter(bedrooms__gte=int(min_bedrooms))

        return queryset


class PropertyDetailView(generics.RetrieveAPIView):
    serializer_class = PropertySerializer
    permission_classes = [AllowAny]

    def get_object(self):
        return get_object_or_404(
            Property.objects.prefetch_related('images'),
            pk=self.kwargs['pk'],
            status=Property.STATUS_ACTIVE,
        )


class InquiryCreateListView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [IsAuthenticated()]
        return [AllowAny()]

    def get(self, request):
        if request.user.is_staff:
            inquiries = Inquiry.objects.select_related('property').all()
        else:
            inquiries = Inquiry.objects.select_related('property').filter(user=request.user)
        serializer = InquirySerializer(inquiries, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = InquirySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user if request.user.is_authenticated else None
        inquiry = serializer.save(user=user)
        return Response(
            {
                'message': 'Thank you! Your inquiry has been received.',
                'inquiry': InquirySerializer(inquiry).data,
            },
            status=status.HTTP_201_CREATED,
        )


class ContactMessageCreateView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ContactMessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        contact = serializer.save()
        return Response(
            {
                'message': 'Thank you! Your message has been received.',
                'contact': ContactMessageSerializer(contact).data,
            },
            status=status.HTTP_201_CREATED,
        )
