from datetime import timedelta
from decimal import Decimal
from io import BytesIO

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse
from django.utils import timezone
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from .models import ContactMessage, Inquiry, Property, PropertyImage

User = get_user_model()


def make_test_image(name='test.png'):
    buffer = BytesIO()
    Image.new('RGB', (10, 10), color='orange').save(buffer, format='PNG')
    return SimpleUploadedFile(name, buffer.getvalue(), content_type='image/png')


class AuthAPITests(APITestCase):
    def test_signup_hashes_password_and_returns_jwt(self):
        url = reverse('auth-signup')
        payload = {
            'name': 'Aarav Sharma',
            'email': 'Aarav@Example.com',
            'password': 'StrongPassword!2026',
            'confirm_password': 'StrongPassword!2026',
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        self.assertEqual(response.data['user']['email'], 'aarav@example.com')

        user = User.objects.get(email='aarav@example.com')
        self.assertNotEqual(user.password, payload['password'])
        self.assertTrue(user.check_password(payload['password']))

    def test_signup_rejects_duplicate_email(self):
        User.objects.create_user(
            username='dup@example.com',
            email='dup@example.com',
            password='StrongPassword!2026',
        )
        response = self.client.post(
            reverse('auth-signup'),
            {
                'name': 'Duplicate',
                'email': 'DUP@example.com',
                'password': 'StrongPassword!2026',
            },
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_and_me_endpoint(self):
        User.objects.create_user(
            username='maya@example.com',
            email='maya@example.com',
            password='StrongPassword!2026',
            first_name='Maya',
        )
        login_res = self.client.post(
            reverse('auth-login'),
            {'email': 'maya@example.com', 'password': 'StrongPassword!2026'},
            format='json',
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        access = login_res.data['access']

        # Unauthenticated /me/ is rejected
        unauth_res = self.client.get(reverse('auth-me'))
        self.assertEqual(unauth_res.status_code, status.HTTP_401_UNAUTHORIZED)

        # Authenticated /me/ succeeds
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access}')
        me_res = self.client.get(reverse('auth-me'))
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data['email'], 'maya@example.com')
        self.assertEqual(me_res.data['name'], 'Maya')

    def test_login_rejects_bad_credentials(self):
        User.objects.create_user(
            username='user@example.com',
            email='user@example.com',
            password='StrongPassword!2026',
        )
        res = self.client.post(
            reverse('auth-login'),
            {'email': 'user@example.com', 'password': 'WrongPassword'},
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)


class PropertyAPITests(APITestCase):
    def setUp(self):
        self.active_apt = Property.objects.create(
            title='The Aurelia Residence',
            description='Bright 3BHK apartment near tech parks.',
            location='Whitefield, Bengaluru',
            property_type=Property.TYPE_APARTMENT,
            price=Decimal('24500000'),
            bedrooms=3,
            bathrooms=3,
            area=2180,
            listing_purpose=Property.PURPOSE_BUY,
            status=Property.STATUS_ACTIVE,
            amenities='Swimming pool, Fitness centre, Covered parking',
        )
        PropertyImage.objects.create(
            property=self.active_apt,
            image=make_test_image('aurelia.png'),
            caption='Living room',
            is_primary=True,
        )
        self.active_villa = Property.objects.create(
            title='Palm Grove Villa',
            description='Spacious rental villa with private garden.',
            location='Indiranagar, Bengaluru',
            property_type=Property.TYPE_VILLA,
            price=Decimal('120000'),
            bedrooms=4,
            bathrooms=4,
            area=3400,
            listing_purpose=Property.PURPOSE_RENT,
            status=Property.STATUS_ACTIVE,
        )
        self.draft_prop = Property.objects.create(
            title='Hidden Draft Penthouse',
            description='Should not appear publicly.',
            location='Koramangala, Bengaluru',
            property_type=Property.TYPE_PENTHOUSE,
            price=Decimal('50000000'),
            bedrooms=4,
            bathrooms=4,
            area=4000,
            listing_purpose=Property.PURPOSE_BUY,
            status=Property.STATUS_DRAFT,
        )

    def test_public_list_only_returns_active_properties(self):
        res = self.client.get(reverse('property-list'))
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        titles = [item['title'] for item in res.data]
        self.assertIn('The Aurelia Residence', titles)
        self.assertIn('Palm Grove Villa', titles)
        self.assertNotIn('Hidden Draft Penthouse', titles)

    def test_property_filters(self):
        url = reverse('property-list')

        res_search = self.client.get(url, {'search': 'Aurelia'})
        self.assertEqual(len(res_search.data), 1)
        self.assertEqual(res_search.data[0]['id'], self.active_apt.id)

        res_purpose = self.client.get(url, {'purpose': 'rent'})
        self.assertEqual(len(res_purpose.data), 1)
        self.assertEqual(res_purpose.data[0]['title'], 'Palm Grove Villa')

        res_type_bed = self.client.get(url, {'type': 'apartment', 'bedrooms': '3'})
        self.assertEqual(len(res_type_bed.data), 1)
        self.assertEqual(res_type_bed.data[0]['id'], self.active_apt.id)

        res_price = self.client.get(url, {'min_price': '100000', 'max_price': '200000'})
        self.assertEqual(len(res_price.data), 1)
        self.assertEqual(res_price.data[0]['title'], 'Palm Grove Villa')

        res_loc = self.client.get(url, {'location': 'Whitefield'})
        self.assertEqual(len(res_loc.data), 1)

    def test_property_detail_active_and_draft(self):
        res_active = self.client.get(
            reverse('property-detail', kwargs={'pk': self.active_apt.id})
        )
        self.assertEqual(res_active.status_code, status.HTTP_200_OK)
        self.assertEqual(res_active.data['title'], 'The Aurelia Residence')
        self.assertEqual(len(res_active.data['images']), 1)
        self.assertEqual(
            res_active.data['amenities_list'],
            ['Swimming pool', 'Fitness centre', 'Covered parking'],
        )

        res_draft = self.client.get(
            reverse('property-detail', kwargs={'pk': self.draft_prop.id})
        )
        self.assertEqual(res_draft.status_code, status.HTTP_404_NOT_FOUND)


class InquiryAndContactAPITests(APITestCase):
    def setUp(self):
        self.prop = Property.objects.create(
            title='Skyline Loft',
            description='Modern loft.',
            location='Bandra, Mumbai',
            property_type=Property.TYPE_APARTMENT,
            price=Decimal('32000000'),
            bedrooms=2,
            bathrooms=2,
            area=1500,
            listing_purpose=Property.PURPOSE_BUY,
            status=Property.STATUS_ACTIVE,
        )

    def test_create_inquiry_validates_and_saves(self):
        tomorrow = (timezone.localdate() + timedelta(days=1)).isoformat()
        res = self.client.post(
            reverse('inquiry-list-create'),
            {
                'name': 'Rohan Verma',
                'email': 'rohan@example.com',
                'phone': '+91 98765 43210',
                'contact_method': 'whatsapp',
                'property': self.prop.id,
                'visit_date': tomorrow,
                'visit_time': 'morning',
                'message': 'Would like to schedule a viewing.',
            },
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Inquiry.objects.count(), 1)
        inquiry = Inquiry.objects.first()
        self.assertEqual(inquiry.property_id, self.prop.id)

    def test_inquiry_rejects_past_visit_date_and_bad_phone(self):
        yesterday = (timezone.localdate() - timedelta(days=1)).isoformat()
        res = self.client.post(
            reverse('inquiry-list-create'),
            {
                'name': 'Rohan',
                'email': 'rohan@example.com',
                'phone': '123',
                'contact_method': 'phone',
                'visit_date': yesterday,
                'message': 'Hello',
            },
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('phone', res.data)
        self.assertIn('visit_date', res.data)

    def test_contact_submission(self):
        res = self.client.post(
            reverse('contact-create'),
            {
                'name': 'Priya Nair',
                'email': 'priya@example.com',
                'phone': '+91 9876543210',
                'message': 'Need help finding a 3BHK in Bengaluru.',
            },
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ContactMessage.objects.count(), 1)

    def test_cors_allows_vite_origin_only(self):
        res_allowed = self.client.get(
            reverse('property-list'),
            HTTP_ORIGIN='http://localhost:5173',
        )
        self.assertEqual(
            res_allowed.headers.get('Access-Control-Allow-Origin'),
            'http://localhost:5173',
        )

        res_blocked = self.client.get(
            reverse('property-list'),
            HTTP_ORIGIN='https://evil.example.com',
        )
        self.assertIsNone(res_blocked.headers.get('Access-Control-Allow-Origin'))
