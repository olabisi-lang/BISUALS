import requests
import sys
from datetime import datetime

class CMSAPITester:
    def __init__(self, base_url="https://olabisi-portfolio.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json() if response.content else {}
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}")
                self.failed_tests.append(f"{name}: Expected {expected_status}, got {response.status_code}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append(f"{name}: {str(e)}")
            return False, {}

    def test_login(self):
        """Test admin login and get token"""
        print("\n🔐 Testing Authentication...")
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data={"email": "admin@olabisi.com", "password": "admin123"}
        )
        if success and 'token' in response:
            self.token = response['token']
            print(f"   Token obtained: {self.token[:20]}...")
            return True
        return False

    def test_public_cms_apis(self):
        """Test all public CMS APIs"""
        print("\n📖 Testing Public CMS APIs...")
        
        # Test GET /api/home
        success, home_data = self.run_test("GET /api/home", "GET", "home", 200)
        if success:
            required_fields = ['hero_name', 'hero_title', 'hero_tagline', 'hero_cta_text', 'skills_preview']
            for field in required_fields:
                if field in home_data:
                    print(f"   ✓ {field}: {str(home_data[field])[:50]}")
                else:
                    print(f"   ⚠️  Missing field: {field}")

        # Test GET /api/site-settings
        success, site_data = self.run_test("GET /api/site-settings", "GET", "site-settings", 200)
        if success:
            required_fields = ['site_title', 'meta_description', 'seo_keywords']
            for field in required_fields:
                if field in site_data:
                    print(f"   ✓ {field}: {str(site_data[field])[:50]}")
                else:
                    print(f"   ⚠️  Missing field: {field}")

        # Test GET /api/about (expanded)
        success, about_data = self.run_test("GET /api/about", "GET", "about", 200)
        if success:
            required_fields = ['name', 'role', 'tagline', 'tools', 'how_i_work', 'availability', 'social_links']
            for field in required_fields:
                if field in about_data:
                    print(f"   ✓ {field}: {str(about_data[field])[:50]}")
                else:
                    print(f"   ⚠️  Missing field: {field}")

        # Test GET /api/contact (expanded)
        success, contact_data = self.run_test("GET /api/contact", "GET", "contact", 200)
        if success:
            required_fields = ['headline', 'subtext', 'email']
            for field in required_fields:
                if field in contact_data:
                    print(f"   ✓ {field}: {str(contact_data[field])[:50]}")
                else:
                    print(f"   ⚠️  Missing field: {field}")

    def test_admin_cms_apis(self):
        """Test all admin CMS APIs (requires authentication)"""
        if not self.token:
            print("❌ No token available for admin tests")
            return

        print("\n🔧 Testing Admin CMS APIs...")

        # Test PUT /api/admin/home
        home_update_data = {
            "hero_name": "Test Hero Name",
            "hero_title": "Test Designer",
            "hero_tagline": "Test tagline for CMS testing",
            "hero_cta_text": "Test CTA",
            "skills_preview": ["Test Skill 1", "Test Skill 2"]
        }
        self.run_test("PUT /api/admin/home", "PUT", "admin/home", 200, data=home_update_data)

        # Test PUT /api/admin/site-settings
        site_update_data = {
            "site_title": "Test Portfolio Site",
            "meta_description": "Test meta description for CMS",
            "seo_keywords": "test, cms, portfolio"
        }
        self.run_test("PUT /api/admin/site-settings", "PUT", "admin/site-settings", 200, data=site_update_data)

        # Test PUT /api/admin/about (expanded)
        about_update_data = {
            "name": "Test Name",
            "role": "Test Role",
            "tagline": "Test tagline",
            "tools": ["Test Tool 1", "Test Tool 2"],
            "availability": "Available for testing",
            "social_links": {"linkedin": "https://linkedin.com/test", "twitter": "https://twitter.com/test"}
        }
        self.run_test("PUT /api/admin/about", "PUT", "admin/about", 200, data=about_update_data)

        # Test PUT /api/admin/contact (expanded)
        contact_update_data = {
            "headline": "Test Contact Headline",
            "subtext": "Test contact subtext for CMS testing"
        }
        self.run_test("PUT /api/admin/contact", "PUT", "admin/contact", 200, data=contact_update_data)

    def test_existing_apis(self):
        """Test existing APIs to ensure they still work"""
        print("\n🔄 Testing Existing APIs...")
        
        # Test basic endpoints
        self.run_test("GET /api/", "GET", "", 200)
        self.run_test("GET /api/projects", "GET", "projects", 200)
        self.run_test("GET /api/projects/featured", "GET", "projects/featured", 200)
        
        # Test auth endpoints
        if self.token:
            self.run_test("GET /api/auth/me", "GET", "auth/me", 200)

def main():
    print("🚀 Starting CMS API Testing...")
    print("=" * 50)
    
    tester = CMSAPITester()
    
    # Test authentication first
    if not tester.test_login():
        print("❌ Authentication failed, stopping tests")
        return 1
    
    # Test public CMS APIs
    tester.test_public_cms_apis()
    
    # Test admin CMS APIs
    tester.test_admin_cms_apis()
    
    # Test existing APIs for regression
    tester.test_existing_apis()
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results:")
    print(f"   Tests Run: {tester.tests_run}")
    print(f"   Tests Passed: {tester.tests_passed}")
    print(f"   Tests Failed: {tester.tests_run - tester.tests_passed}")
    print(f"   Success Rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if tester.failed_tests:
        print(f"\n❌ Failed Tests:")
        for failure in tester.failed_tests:
            print(f"   - {failure}")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())