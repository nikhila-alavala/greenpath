from flask import Flask, request, jsonify
from flask_cors import CORS  
import pandas as pd
import time
from geopy.geocoders import Nominatim

app = Flask(__name__)
CORS(app)  

DATA_FILE = 'Full_Flight_Data_Folder.csv/Full_Flight_data.csv'

geolocator = Nominatim(user_agent="flight_app")
geo_cache = {}

def get_lat_long(location, retries=3, base_delay=2):
    """Get latitude and longitude for a given location with retries."""
    if location in geo_cache:
        return geo_cache[location]
    
    for attempt in range(retries):
        try:
            loc = geolocator.geocode(f"{location} Airport", timeout=10)
            if loc:
                print(f"Geolocation for {location}: Latitude={loc.latitude}, Longitude={loc.longitude}")
                coords = (loc.latitude, loc.longitude)
                geo_cache[location] = coords
                return coords
            else:
                print(f"Geolocation not found for {location}")
                return None, None
        except Exception as e:
            print(f"Attempt {attempt + 1} failed for {location}: {e}")
            time.sleep(base_delay * (attempt + 1))
    print(f"All retries failed for {location}")
    return None, None

def normalize_flight_data():
    df = pd.read_csv(DATA_FILE)
    columns_to_normalize = ['duration', 'avg_co2_emissions', 'stops', 'price']
    for col in columns_to_normalize:
        min_val = df[col].min()
        max_val = df[col].max()
        df[f'{col}_normalized'] = (df[col] - min_val) / (max_val - min_val)
        df[f'{col}_normalized'] = df[f'{col}_normalized'].fillna(0)

    df.to_csv(DATA_FILE, index=False)
    print("Normalized columns added to Full_Flight_Data.csv.")

def check_and_normalize():
    df = pd.read_csv(DATA_FILE)
    if not all([f'{col}_normalized' in df.columns for col in ['duration', 'avg_co2_emissions', 'stops', 'price']]):
        print("Normalizing data and adding columns to Full_Flight_Data.csv...")
        normalize_flight_data()
    else:
        print("Data already normalized. Skipping normalization.")

def calculate_scores(preferences, filtered_flights):
    scored_flights = pd.DataFrame(filtered_flights)

    scored_flights['customer_preference_score'] = (
        preferences['duration'] * (1 - scored_flights['duration_normalized']) +
        preferences['co2'] * (1 - scored_flights['avg_co2_emissions_normalized']) +
        preferences['stops'] * (1 - scored_flights['stops_normalized']) +
        preferences['price'] * (1 - scored_flights['price_normalized'])
    )
    
    scored_flights = scored_flights.sort_values(by='customer_preference_score', ascending=False)
    return scored_flights[[
        'origin', 'destination', 'price', 'duration', 'co2_emissions', 'stops', 'customer_preference_score'
    ]].to_dict(orient='records')

def filter_flights(max_budget, origin):
    df = pd.read_csv(DATA_FILE)

    filtered_flights = df[
        (df['price'] <= max_budget) & 
        (df['origin'] == origin)
    ]

    sorted_flights = filtered_flights[['origin', 'destination', 'price', 'co2_emissions', 'duration', 'stops', 'duration_normalized', 'avg_co2_emissions_normalized','stops_normalized','price_normalized']].sort_values(by='price')
    return sorted_flights.to_dict(orient='records')

@app.route('/search_flights', methods=['POST'])
def search_flights():
    data = request.json
    max_budget = data.get('max_budget')
    origin = data.get('origin')
    preferences = data.get('preferences', {})
    
    if not max_budget or not origin:
        return jsonify({"error": "Missing required fields"}), 400
    
    filtered_flights = filter_flights(float(max_budget), origin)
    if not filtered_flights:
        print("No flights found after filtering.")
        return jsonify([])  
    filtered_flights_df = pd.DataFrame(filtered_flights)

    filtered_flights_df = filtered_flights_df.dropna()
    if filtered_flights_df.empty:
        print("No flights left after removing NaN values.")
        return jsonify([])

    scored_flights = calculate_scores(preferences, filtered_flights_df.to_dict(orient='records'))
    if not scored_flights:
        print("No flights found after scoring.")
        return jsonify([])

    # Ensure unique recommendations based on destinations
    unique_recommendations = []
    seen_destinations = set()

    for flight in scored_flights:
        if flight['destination'] not in seen_destinations:
            seen_destinations.add(flight['destination'])
            lat, lon = get_lat_long(flight['destination'])
            flight['latitude'] = lat
            flight['longitude'] = lon
            unique_recommendations.append(flight)

    print("Returning Unique Scored Flights:")
    print(unique_recommendations)

    return jsonify(unique_recommendations)

@app.route('/get_origin', methods=['POST'])
def get_origin():
    data = request.json
    origin = data.get('origin')
    
    if not origin:
        return jsonify({"error": "Origin is required"}), 400
    
    origin_lat, origin_lon = get_lat_long(origin)
    if origin_lat is None or origin_lon is None:
        return jsonify({"error": "Unable to locate origin"}), 400

    response = {
        "origin": {
            "latitude": origin_lat,
            "longitude": origin_lon,
            "name": origin
        }
    }
    return jsonify(response)



if __name__ == '__main__':
    check_and_normalize()
    app.run(debug=True)
