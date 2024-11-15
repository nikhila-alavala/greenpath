import pandas as pd
#Given an budget, origin and destination, outputs flights along with carbon emssions.
#add Full_Flight_data.csv dataset path to file
def filter_flights(min_budget, max_budget, origin, destination):
    df = pd.read_csv('Full_Flight_data.csv')
    
    filtered_flights = df[
        (df['price'] >= min_budget) & 
        (df['price'] <= max_budget) & 
        (df['origin'] == origin) & 
        (df['destination'] == destination)
    ]
    sorted_flights = filtered_flights[['origin', 'destination', 'price', 'co2_emissions']].sort_values(by='price')
    
    return sorted_flights

# example use below
# result = filter_flights(1200, 1300, 'AEP', 'ALG')
# print(result)
