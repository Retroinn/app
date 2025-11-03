import requests
import sys
import json
from datetime import datetime, timedelta

class TaskManagerAPITester:
    def __init__(self, base_url="https://taskdash-440.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.created_task_id = None
        self.created_category_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, auth_required=True):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if auth_required and self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_user_registration(self):
        """Test user registration"""
        test_user_data = {
            "email": f"test_user_{datetime.now().strftime('%H%M%S')}@example.com",
            "password": "TestPass123!",
            "name": "Test User"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_user_data,
            auth_required=False
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response['user']['id']
            print(f"   Token obtained: {self.token[:20]}...")
            return True, test_user_data
        return False, test_user_data

    def test_user_login(self, user_data):
        """Test user login"""
        login_data = {
            "email": user_data["email"],
            "password": user_data["password"]
        }
        
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data=login_data,
            auth_required=False
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response['user']['id']
            return True
        return False

    def test_get_current_user(self):
        """Test get current user"""
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        return success

    def test_get_categories(self):
        """Test get categories (should have default categories)"""
        success, response = self.run_test(
            "Get Categories",
            "GET",
            "categories",
            200
        )
        
        if success and isinstance(response, list) and len(response) > 0:
            self.created_category_id = response[0]['id']
            print(f"   Found {len(response)} default categories")
            return True
        return success

    def test_create_category(self):
        """Test create category"""
        category_data = {
            "name": "Test Category",
            "color": "#ff5722"
        }
        
        success, response = self.run_test(
            "Create Category",
            "POST",
            "categories",
            200,
            data=category_data
        )
        
        if success and 'id' in response:
            self.created_category_id = response['id']
            return True
        return success

    def test_create_task(self):
        """Test create task"""
        due_date = (datetime.now() + timedelta(days=7)).isoformat()
        task_data = {
            "title": "Test Task",
            "description": "This is a test task description",
            "status": "todo",
            "priority": "high",
            "category_id": self.created_category_id,
            "tags": ["test", "automation"],
            "due_date": due_date
        }
        
        success, response = self.run_test(
            "Create Task",
            "POST",
            "tasks",
            200,
            data=task_data
        )
        
        if success and 'id' in response:
            self.created_task_id = response['id']
            return True
        return success

    def test_get_tasks(self):
        """Test get tasks"""
        success, response = self.run_test(
            "Get All Tasks",
            "GET",
            "tasks",
            200
        )
        
        if success and isinstance(response, list):
            print(f"   Found {len(response)} tasks")
            return True
        return success

    def test_get_tasks_with_filters(self):
        """Test get tasks with filters"""
        # Test status filter
        success1, _ = self.run_test(
            "Get Tasks - Status Filter",
            "GET",
            "tasks?status=todo",
            200
        )
        
        # Test priority filter
        success2, _ = self.run_test(
            "Get Tasks - Priority Filter",
            "GET",
            "tasks?priority=high",
            200
        )
        
        # Test category filter
        success3, _ = self.run_test(
            "Get Tasks - Category Filter",
            "GET",
            f"tasks?category_id={self.created_category_id}",
            200
        )
        
        return success1 and success2 and success3

    def test_update_task(self):
        """Test update task"""
        if not self.created_task_id:
            print("❌ No task ID available for update test")
            return False
            
        update_data = {
            "title": "Updated Test Task",
            "status": "in_progress",
            "priority": "medium"
        }
        
        success, response = self.run_test(
            "Update Task",
            "PUT",
            f"tasks/{self.created_task_id}",
            200,
            data=update_data
        )
        return success

    def test_get_task_stats(self):
        """Test get dashboard stats"""
        success, response = self.run_test(
            "Get Task Stats",
            "GET",
            "tasks/stats",
            200
        )
        
        if success and isinstance(response, dict):
            required_fields = ['total_tasks', 'todo_tasks', 'in_progress_tasks', 'completed_tasks', 'overdue_tasks', 'high_priority_tasks']
            has_all_fields = all(field in response for field in required_fields)
            if has_all_fields:
                print(f"   Stats: Total={response['total_tasks']}, Todo={response['todo_tasks']}, InProgress={response['in_progress_tasks']}, Done={response['completed_tasks']}")
                return True
            else:
                print(f"   Missing required fields in stats response")
        return success

    def test_delete_task(self):
        """Test delete task"""
        if not self.created_task_id:
            print("❌ No task ID available for delete test")
            return False
            
        success, response = self.run_test(
            "Delete Task",
            "DELETE",
            f"tasks/{self.created_task_id}",
            200
        )
        return success

    def test_delete_category(self):
        """Test delete category"""
        if not self.created_category_id:
            print("❌ No category ID available for delete test")
            return False
            
        success, response = self.run_test(
            "Delete Category",
            "DELETE",
            f"categories/{self.created_category_id}",
            200
        )
        return success

    def test_invalid_auth(self):
        """Test invalid authentication"""
        # Save current token
        original_token = self.token
        self.token = "invalid_token"
        
        success, response = self.run_test(
            "Invalid Auth Test",
            "GET",
            "auth/me",
            401
        )
        
        # Restore token
        self.token = original_token
        return success

def main():
    print("🚀 Starting Task Manager API Tests")
    print("=" * 50)
    
    tester = TaskManagerAPITester()
    
    # Test sequence
    test_results = []
    
    # Authentication tests
    print("\n📋 AUTHENTICATION TESTS")
    print("-" * 30)
    
    success, user_data = tester.test_user_registration()
    test_results.append(("User Registration", success))
    
    if not success:
        print("❌ Registration failed, stopping tests")
        return 1
    
    success = tester.test_user_login(user_data)
    test_results.append(("User Login", success))
    
    success = tester.test_get_current_user()
    test_results.append(("Get Current User", success))
    
    success = tester.test_invalid_auth()
    test_results.append(("Invalid Auth Test", success))
    
    # Category tests
    print("\n📁 CATEGORY TESTS")
    print("-" * 30)
    
    success = tester.test_get_categories()
    test_results.append(("Get Categories", success))
    
    success = tester.test_create_category()
    test_results.append(("Create Category", success))
    
    # Task tests
    print("\n📝 TASK TESTS")
    print("-" * 30)
    
    success = tester.test_create_task()
    test_results.append(("Create Task", success))
    
    success = tester.test_get_tasks()
    test_results.append(("Get Tasks", success))
    
    success = tester.test_get_tasks_with_filters()
    test_results.append(("Get Tasks with Filters", success))
    
    success = tester.test_update_task()
    test_results.append(("Update Task", success))
    
    success = tester.test_get_task_stats()
    test_results.append(("Get Task Stats", success))
    
    # Cleanup tests
    print("\n🗑️ CLEANUP TESTS")
    print("-" * 30)
    
    success = tester.test_delete_task()
    test_results.append(("Delete Task", success))
    
    success = tester.test_delete_category()
    test_results.append(("Delete Category", success))
    
    # Print results
    print("\n" + "=" * 50)
    print("📊 TEST RESULTS SUMMARY")
    print("=" * 50)
    
    for test_name, result in test_results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} - {test_name}")
    
    print(f"\n📈 Overall: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("⚠️ Some tests failed!")
        return 1

if __name__ == "__main__":
    sys.exit(main())