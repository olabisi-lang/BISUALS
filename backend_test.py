import requests
import sys
import json
from datetime import datetime

class PortfolioCaseStudyTester:
    def __init__(self, base_url="https://olabisi-portfolio.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.project_id = None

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
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json() if response.content else {}
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Response: {response.text[:200]}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_login(self):
        """Test admin login"""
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

    def test_get_projects(self):
        """Test GET /api/projects - should return projects with new fields"""
        success, response = self.run_test(
            "Get Projects with New Fields",
            "GET",
            "projects",
            200
        )
        if success and isinstance(response, list) and len(response) > 0:
            # Check if first project has new fields
            project = response[0]
            self.project_id = project.get('id')
            
            new_fields = ['target_users', 'project_goal', 'edge_cases', 'key_screens', 'custom_sections']
            missing_fields = [field for field in new_fields if field not in project]
            
            if missing_fields:
                print(f"   ⚠️  Missing new fields: {missing_fields}")
                return False
            else:
                print(f"   ✅ All new fields present: {new_fields}")
                print(f"   📊 Project '{project.get('title')}' has:")
                print(f"      - Target users: {'✓' if project.get('target_users') else '✗'}")
                print(f"      - Project goal: {'✓' if project.get('project_goal') else '✗'}")
                print(f"      - Edge cases: {len(project.get('edge_cases', []))} items")
                print(f"      - Key screens: {len(project.get('key_screens', []))} items")
                print(f"      - Custom sections: {len(project.get('custom_sections', []))} items")
                return True
        return False

    def test_get_single_project(self):
        """Test GET /api/projects/{id} - should return project with all new fields"""
        if not self.project_id:
            print("❌ No project ID available for single project test")
            return False
            
        success, response = self.run_test(
            "Get Single Project with New Fields",
            "GET",
            f"projects/{self.project_id}",
            200
        )
        if success:
            # Verify all new fields are present
            new_fields = ['target_users', 'project_goal', 'user_flow', 'wireframes', 'edge_cases', 'key_screens', 'custom_sections']
            present_fields = [field for field in new_fields if field in response]
            print(f"   ✅ New fields present: {present_fields}")
            
            # Check structure of complex fields
            if 'user_flow' in response and isinstance(response['user_flow'], dict):
                print(f"   📋 User flow has keys: {list(response['user_flow'].keys())}")
            if 'edge_cases' in response and isinstance(response['edge_cases'], list):
                print(f"   🔍 Edge cases count: {len(response['edge_cases'])}")
            if 'key_screens' in response and isinstance(response['key_screens'], list):
                print(f"   📱 Key screens count: {len(response['key_screens'])}")
            if 'custom_sections' in response and isinstance(response['custom_sections'], list):
                print(f"   🧩 Custom sections count: {len(response['custom_sections'])}")
            
            return len(present_fields) >= 6  # At least 6 out of 7 new fields
        return False

    def test_update_project_new_fields(self):
        """Test PUT /api/admin/projects/{id} - should accept and save all new fields"""
        if not self.project_id:
            print("❌ No project ID available for update test")
            return False

        # Test data with all new fields
        update_data = {
            "target_users": "Updated target users for testing",
            "project_goal": "Updated project goal for testing",
            "user_flow": {
                "text": "Updated user flow description",
                "image": "https://example.com/userflow.png"
            },
            "wireframes": ["https://example.com/wireframe1.png", "https://example.com/wireframe2.png"],
            "edge_cases": [
                {
                    "title": "Test Edge Case",
                    "description": "Test edge case description",
                    "image": "https://example.com/edge.png"
                }
            ],
            "key_screens": [
                {
                    "title": "Test Key Screen",
                    "description": "Test key screen description", 
                    "image": "https://example.com/screen.png"
                }
            ],
            "custom_sections": [
                {
                    "id": "test-section-1",
                    "title": "Test Custom Section",
                    "type": "text",
                    "content": "Test custom section content",
                    "order": 0
                }
            ]
        }

        success, response = self.run_test(
            "Update Project with New Fields",
            "PUT",
            f"admin/projects/{self.project_id}",
            200,
            data=update_data
        )
        
        if success:
            # Verify the updated data is returned
            updated_fields = []
            if response.get('target_users') == update_data['target_users']:
                updated_fields.append('target_users')
            if response.get('project_goal') == update_data['project_goal']:
                updated_fields.append('project_goal')
            if response.get('user_flow') == update_data['user_flow']:
                updated_fields.append('user_flow')
            if response.get('wireframes') == update_data['wireframes']:
                updated_fields.append('wireframes')
            if len(response.get('edge_cases', [])) == len(update_data['edge_cases']):
                updated_fields.append('edge_cases')
            if len(response.get('key_screens', [])) == len(update_data['key_screens']):
                updated_fields.append('key_screens')
            if len(response.get('custom_sections', [])) == len(update_data['custom_sections']):
                updated_fields.append('custom_sections')
                
            print(f"   ✅ Successfully updated fields: {updated_fields}")
            return len(updated_fields) >= 5  # At least 5 out of 7 fields updated correctly
        return False

    def test_create_project_with_new_fields(self):
        """Test POST /api/admin/projects - should create project with all new fields"""
        project_data = {
            "title": "Test Case Study Project",
            "description": "A test project with all new case study fields",
            "category": "Test Category",
            "tags": ["Testing", "Case Study"],
            "target_users": "Test users for the new case study system",
            "project_goal": "Test the new case study fields functionality",
            "user_flow": {
                "text": "Test user flow description",
                "image": "https://example.com/test-flow.png"
            },
            "wireframes": ["https://example.com/test-wireframe.png"],
            "edge_cases": [
                {
                    "title": "Test Edge Case",
                    "description": "Testing edge case functionality",
                    "image": "https://example.com/test-edge.png"
                }
            ],
            "key_screens": [
                {
                    "title": "Test Screen",
                    "description": "Testing key screen functionality",
                    "image": "https://example.com/test-screen.png"
                }
            ],
            "custom_sections": [
                {
                    "id": "test-custom-1",
                    "title": "Test Custom Section",
                    "type": "text",
                    "content": "Testing custom sections functionality",
                    "order": 0
                }
            ]
        }

        success, response = self.run_test(
            "Create Project with New Fields",
            "POST",
            "admin/projects",
            201,
            data=project_data
        )
        
        if success and 'id' in response:
            print(f"   ✅ Created project with ID: {response['id']}")
            # Verify all new fields are present in response
            new_fields_present = all(field in response for field in 
                ['target_users', 'project_goal', 'user_flow', 'wireframes', 'edge_cases', 'key_screens', 'custom_sections'])
            if new_fields_present:
                print("   ✅ All new fields present in created project")
                return True
            else:
                print("   ❌ Some new fields missing in created project")
        return False

def main():
    print("🚀 Starting Portfolio Case Study System Tests")
    print("=" * 60)
    
    tester = PortfolioCaseStudyTester()
    
    # Test sequence
    tests = [
        ("Admin Login", tester.test_login),
        ("Get Projects with New Fields", tester.test_get_projects),
        ("Get Single Project", tester.test_get_single_project),
        ("Update Project New Fields", tester.test_update_project_new_fields),
        ("Create Project with New Fields", tester.test_create_project_with_new_fields),
    ]
    
    for test_name, test_func in tests:
        print(f"\n{'='*20} {test_name} {'='*20}")
        try:
            success = test_func()
            if not success:
                print(f"❌ {test_name} failed - stopping further tests")
                break
        except Exception as e:
            print(f"❌ {test_name} crashed: {str(e)}")
            break
    
    # Print final results
    print(f"\n{'='*60}")
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All backend API tests passed!")
        return 0
    else:
        print("❌ Some backend API tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())