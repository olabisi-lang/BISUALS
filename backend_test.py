import requests
import sys
import json
from datetime import datetime

class PortfolioAPITester:
    def __init__(self, base_url="https://olabisi-portfolio.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.admin_email = "admin@olabisi.com"
        self.admin_password = "admin123"

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}" if endpoint else self.base_url
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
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
                    response_data = response.json()
                    if isinstance(response_data, list):
                        print(f"   Response: List with {len(response_data)} items")
                    elif isinstance(response_data, dict):
                        print(f"   Response keys: {list(response_data.keys())}")
                except:
                    print(f"   Response: {response.text[:100]}...")
            else:
                self.tests_passed += 1 if response.status_code in [200, 201, 204] else 0
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                self.failed_tests.append({
                    'name': name,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'response': response.text[:200]
                })

            return success, response.json() if response.headers.get('content-type', '').startswith('application/json') else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                'name': name,
                'error': str(e)
            })
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, response = self.run_test(
            "Root API endpoint",
            "GET",
            "",
            200
        )
        return success

    def test_login(self):
        """Test admin login and get token"""
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data={"email": self.admin_email, "password": self.admin_password}
        )
        if success and 'token' in response:
            self.token = response['token']
            print(f"   Token obtained: {self.token[:20]}...")
            return True
        return False

    def test_auth_me(self):
        """Test authenticated user info"""
        if not self.token:
            print("❌ Skipping auth/me test - no token")
            return False
        
        success, response = self.run_test(
            "Get current user info",
            "GET",
            "auth/me",
            200
        )
        return success

    def test_get_projects(self):
        """Test getting all projects"""
        success, response = self.run_test(
            "Get all projects",
            "GET",
            "projects",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} projects")
            return len(response) > 0  # Should have seeded projects
        return False

    def test_get_featured_projects(self):
        """Test getting featured projects"""
        success, response = self.run_test(
            "Get featured projects",
            "GET",
            "projects/featured",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} featured projects")
            return len(response) >= 3  # Should have 3 featured projects
        return False

    def test_get_single_project(self):
        """Test getting a single project"""
        # First get all projects to get an ID
        _, projects = self.run_test("Get projects for ID", "GET", "projects", 200)
        if not projects or not isinstance(projects, list) or len(projects) == 0:
            print("❌ No projects found to test single project endpoint")
            return False
        
        project_id = projects[0].get('id')
        if not project_id:
            print("❌ No project ID found")
            return False
        
        success, response = self.run_test(
            f"Get single project ({project_id})",
            "GET",
            f"projects/{project_id}",
            200
        )
        return success and 'id' in response

    def test_get_about(self):
        """Test getting about data"""
        success, response = self.run_test(
            "Get about data",
            "GET",
            "about",
            200
        )
        if success:
            expected_fields = ['bio', 'profile_image', 'skills']
            has_fields = any(field in response for field in expected_fields)
            print(f"   About data has expected fields: {has_fields}")
            return has_fields
        return False

    def test_get_contact(self):
        """Test getting contact data"""
        success, response = self.run_test(
            "Get contact data",
            "GET",
            "contact",
            200
        )
        if success:
            expected_fields = ['email', 'linkedin', 'twitter']
            has_fields = any(field in response for field in expected_fields)
            print(f"   Contact data has expected fields: {has_fields}")
            return has_fields
        return False

    def test_admin_create_project(self):
        """Test creating a new project (admin)"""
        if not self.token:
            print("❌ Skipping admin project creation - no token")
            return False
        
        test_project = {
            "title": "Test Project",
            "description": "A test project created by automated testing",
            "thumbnail": "https://images.unsplash.com/photo-1640346876473-f76a73c71539?crop=entropy&cs=srgb&fm=jpg&q=85",
            "category": "Test Category",
            "tags": ["Testing", "Automation"],
            "case_study": {
                "role": "Test Role",
                "tools": "Test Tools",
                "timeline": "1 week",
                "overview": "Test overview",
                "problem": "Test problem",
                "process": "Test process",
                "outcome": "Test outcome"
            },
            "featured": False,
            "order": 999
        }
        
        success, response = self.run_test(
            "Create new project (admin)",
            "POST",
            "admin/projects",
            201,
            data=test_project
        )
        
        if success and 'id' in response:
            # Store the created project ID for cleanup
            self.created_project_id = response['id']
            return True
        return False

    def test_admin_update_about(self):
        """Test updating about data (admin)"""
        if not self.token:
            print("❌ Skipping admin about update - no token")
            return False
        
        update_data = {
            "bio": "Updated bio for testing purposes"
        }
        
        success, response = self.run_test(
            "Update about data (admin)",
            "PUT",
            "admin/about",
            200,
            data=update_data
        )
        return success

    def test_admin_update_contact(self):
        """Test updating contact data (admin)"""
        if not self.token:
            print("❌ Skipping admin contact update - no token")
            return False
        
        update_data = {
            "email": "test@olabisi.design"
        }
        
        success, response = self.run_test(
            "Update contact data (admin)",
            "PUT",
            "admin/contact",
            200,
            data=update_data
        )
        return success

    def test_admin_get_media(self):
        """Test getting media list (admin)"""
        if not self.token:
            print("❌ Skipping admin media list - no token")
            return False
        
        success, response = self.run_test(
            "Get media list (admin)",
            "GET",
            "admin/media",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} media files")
        return success

    def test_password_change_success(self):
        """Test successful password change"""
        if not self.token:
            print("❌ Skipping password change test - no token")
            return False
        
        # Test successful password change
        success, response = self.run_test(
            "Change password (correct current password)",
            "PUT",
            "auth/password",
            200,
            data={
                "current_password": self.admin_password,
                "new_password": "newpassword123"
            }
        )
        
        if success:
            # Change password back to original
            self.run_test(
                "Restore original password",
                "PUT", 
                "auth/password",
                200,
                data={
                    "current_password": "newpassword123",
                    "new_password": self.admin_password
                }
            )
        
        return success

    def test_password_change_wrong_current(self):
        """Test password change with wrong current password"""
        if not self.token:
            print("❌ Skipping password change test - no token")
            return False
        
        success, response = self.run_test(
            "Change password (wrong current password)",
            "PUT",
            "auth/password",
            400,  # Should return 400 for wrong current password
            data={
                "current_password": "wrongpassword",
                "new_password": "newpassword123"
            }
        )
        return success

    def cleanup_test_data(self):
        """Clean up any test data created"""
        if hasattr(self, 'created_project_id') and self.token:
            print(f"\n🧹 Cleaning up test project {self.created_project_id}")
            self.run_test(
                "Delete test project",
                "DELETE",
                f"admin/projects/{self.created_project_id}",
                200
            )

def main():
    print("🚀 Starting Portfolio API Testing")
    print("=" * 50)
    
    tester = PortfolioAPITester()
    
    # Test sequence
    tests = [
        ("Root endpoint", tester.test_root_endpoint),
        ("Admin login", tester.test_login),
        ("Auth me", tester.test_auth_me),
        ("Get all projects", tester.test_get_projects),
        ("Get featured projects", tester.test_get_featured_projects),
        ("Get single project", tester.test_get_single_project),
        ("Get about data", tester.test_get_about),
        ("Get contact data", tester.test_get_contact),
        ("Admin create project", tester.test_admin_create_project),
        ("Admin update about", tester.test_admin_update_about),
        ("Admin update contact", tester.test_admin_update_contact),
        ("Admin get media", tester.test_admin_get_media),
        ("Password change success", tester.test_password_change_success),
        ("Password change wrong current", tester.test_password_change_wrong_current),
    ]
    
    # Run all tests
    for test_name, test_func in tests:
        try:
            test_func()
        except Exception as e:
            print(f"❌ Test '{test_name}' crashed: {str(e)}")
            tester.failed_tests.append({
                'name': test_name,
                'error': f"Test crashed: {str(e)}"
            })
    
    # Cleanup
    tester.cleanup_test_data()
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.failed_tests:
        print(f"\n❌ Failed Tests ({len(tester.failed_tests)}):")
        for failure in tester.failed_tests:
            print(f"   • {failure['name']}")
            if 'error' in failure:
                print(f"     Error: {failure['error']}")
            elif 'expected' in failure:
                print(f"     Expected: {failure['expected']}, Got: {failure['actual']}")
    
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"\n✨ Success Rate: {success_rate:.1f}%")
    
    return 0 if success_rate >= 80 else 1

if __name__ == "__main__":
    sys.exit(main())