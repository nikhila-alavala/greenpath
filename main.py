from flask import Flask, request, jsonify
from flask_cors import CORS  # Import CORS
import pandas as pd

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Path to Full_Flight_data.csv
DATA_FILE = 'Full_Flight_data.csv'

# Filter flights function
def filter_flights(max_budget, origin, destination):
    df = pd.read_csv(DATA_FILE)
    
    filtered_flights = df[
        (df['price'] <= max_budget) & 
        (df['origin'] == origin) & 
        (df['destination'] == destination)
    ]
    sorted_flights = filtered_flights[['origin', 'destination', 'price', 'co2_emissions']].sort_values(by='price')
    
    return sorted_flights.to_dict(orient='records')

# API endpoint for flight search
@app.route('/search_flights', methods=['POST'])
def search_flights():
    data = request.json
    max_budget = data.get('max_budget')
    origin = data.get('origin')
    destination = data.get('destination')
    
    if not max_budget or not origin or not destination:
        return jsonify({"error": "Missing required fields"}), 400
    
    result = filter_flights(float(max_budget), origin, destination)
    return jsonify(result)

if __name__ == '__main__':
    app.run(debug=True)
