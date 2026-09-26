import os
import sys
import unittest

# Ensure backend directory is in sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app


class FlaskApiTestCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.client = self.app.test_client()

    def test_health_endpoint(self):
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertEqual(data.get("status"), "healthy")

    def test_enso_endpoint(self):
        response = self.client.get("/api/enso")
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertTrue(data.get("is_placeholder"))
        self.assertIn("Oceanic Niño Index (ONI)", data.get("target_indices", []))

    def test_regions_endpoint(self):
        response = self.client.get("/api/regions")
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertTrue(data.get("is_placeholder"))
        self.assertTrue(len(data.get("study_regions", [])) > 0)

    def test_forecast_endpoint(self):
        response = self.client.get("/api/forecast")
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertTrue(data.get("is_placeholder"))

    def test_drought_endpoint(self):
        response = self.client.get("/api/drought")
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertTrue(data.get("is_placeholder"))

    def test_water_requirement_endpoint(self):
        response = self.client.get("/api/water-requirement")
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertTrue(data.get("is_placeholder"))

    def test_model_metrics_endpoint(self):
        response = self.client.get("/api/model-metrics")
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertTrue(data.get("is_placeholder"))


if __name__ == "__main__":
    unittest.main()
