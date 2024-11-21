import requests

API_KEY = "bAp3mlWTTkJCYN9qCo8Vgg"  # Replace with your actual API key
VEHICLE_MAKES_URL = "https://www.carboninterface.com/api/v1/vehicle_makes"
ESTIMATES_URL = "https://www.carboninterface.com/api/v1/estimates"

headers = {
    "Authorization": f"Bearer {API_KEY}",
    "Content-Type": "application/json"
}

# Step 1: Fetch the vehicle make and model
def get_vehicle_model_id(make_name, model_name, year):
    try:
        # Fetch vehicle makes
        response = requests.get(VEHICLE_MAKES_URL, headers=headers)
        response.raise_for_status()
        makes = response.json()

        # Find the desired make
        make_id = None
        for make in makes:
            if make["data"]["attributes"]["name"].lower() == make_name.lower():
                make_id = make["data"]["id"]
                break

        if not make_id:
            raise ValueError(f"Make '{make_name}' not found!")

        # Fetch models for the make
        models_url = f"{VEHICLE_MAKES_URL}/{make_id}/vehicle_models"
        response = requests.get(models_url, headers=headers)
        response.raise_for_status()
        models = response.json()

        # Find the desired model and year
        for model in models:
            attributes = model["data"]["attributes"]
            if attributes["name"].lower() == model_name.lower() and attributes["year"] == year:
                return model["data"]["id"]

        raise ValueError(f"Model '{model_name}' ({year}) not found!")
    except requests.exceptions.RequestException as e:
        raise RuntimeError(f"Failed to fetch vehicle data: {e}")

# Step 2: Fetch carbon emission estimate
def get_emission_estimate(vehicle_model_id, distance):
    try:
        data = {
            "type": "vehicle",
            "distance_unit": "km",
            "distance_value": distance,
            "vehicle_model_id": vehicle_model_id
        }
        response = requests.post(ESTIMATES_URL, json=data, headers=headers)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        raise RuntimeError(f"Failed to fetch emission data: {e}")

# Main execution
try:
    # Fetch the vehicle model ID for a 2012 Honda Civic
    vehicle_model_id = get_vehicle_model_id("Honda", "Civic", 2012)
    print(f"Vehicle Model ID: {vehicle_model_id}")

    # Get the carbon emission estimate
    emission_data = get_emission_estimate(vehicle_model_id, 1234)
    print("Carbon Emission Data:", emission_data)
except Exception as e:
    print(e)
