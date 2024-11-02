

document.getElementById('calculate').addEventListener('click', () => {
    const start = document.getElementById('start').value;
    const end = document.getElementById('end').value;
    const transportation = document.getElementById('transportation').value;
    const vehicleMake = document.getElementById('vehicleMake').value;
    const vehicleModel = document.getElementById('vehicleModel').value;
    const vehicleYear = document.getElementById('vehicleYear').value;

    if (start && end) {
        if (transportation === 'driving' && vehicleMake && vehicleModel && vehicleYear) {
            getVehicleModelId(vehicleMake, vehicleModel, vehicleYear)
                .then(vehicleId => {
                    console.log('id', vehicleId)
                    getRoute(start, end, transportation, vehicleId);
                });
        } else {
            getRoute(start, end, transportation);
        }
    } else {
        alert('Please enter both starting location and destination.');
    }
});

function getVehicleModelId(make, model, year) {
    const apiUrl = 'https://www.carboninterface.com/api/v1/vehicle_makes';
    var make_id
    return axios.get(apiUrl, {
        headers: {
            'Authorization': 'Bearer GAuh3ne5GLspz33V865Owg',
            'Content-Type': 'application/json'
        },
        params: { make}
    })
    .then(response => {
        data = response.data
        if (response.data.length > 0){
            data.forEach(entry =>{
                //console.log(entry.data.attributes.name)
                if (entry.data.attributes.name.toUpperCase() === make.toUpperCase()) {
                    make_id = entry.data.id
                }
            })
            var temp = getVehicleId(make_id, model, year)
            console.log(temp)
        } else {
            alert('Vehicle not found. Please check your input.');
            throw new Error('Vehicle not found');
        }
    })
    .catch(error => {
        console.error('Error fetching vehicle ID:', error);
        alert('Could not retrieve vehicle information. Please try again.');
        throw error;
    });
}

function getVehicleId(makeId, model, year){
    var vehicle_id
    const apiUrl = `https://www.carboninterface.com/api/v1/vehicle_makes/${makeId}/vehicle_models`
    return axios.get(apiUrl, {
        headers: {
            'Authorization': 'Bearer GAuh3ne5GLspz33V865Owg',
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        data = response.data
        if (response.data.length > 0){
            data.forEach(entry =>{
                //console.log(entry.data.attributes.name)
                if ((entry.data.attributes.name.toUpperCase() === model.toUpperCase()) && (entry.data.attributes.year === Number(year))) {
                    //console.log(entry.data.id)
                    vehicle_id = entry.data.id
                    return vehicle_id
                }
            })
        } else {
            alert('Vehicle not found. Please check your input.');
            throw new Error('Vehicle not found');
        }
    })
    .catch(error => {
        console.error('Error fetching vehicle ID:', error);
        alert('Could not retrieve vehicle information. Please try again.');
        throw error;
    });
}


function getRoute(start, end, transportation, vehicleId) {
    const directionsService = new google.maps.DirectionsService();

    directionsService.route(
        {
            origin: start,
            destination: end,
            travelMode: google.maps.TravelMode[transportation.toUpperCase()],
        },
        (response, status) => {
            if (status === 'OK') {
                const distance = response.routes[0].legs[0].distance.value; // distance in meters
                if (transportation === 'driving' && vehicleId) {
                    calculateCarbonFootprintWithVehicle(distance, vehicleId);
                } else {
                    calculateCarbonFootprint(distance, transportation);
                }
            } else {
                alert('Directions request failed due to ' + status);
            }
        }
    );
}

function calculateCarbonFootprintWithVehicle(distance, vehicleId) {
    const distanceKm = distance / 1000; // convert to km

    const apiUrl = 'https://www.carboninterface.com/api/v1/estimates/vehicle';
    const payload = {
        "vehicle_id": vehicleId,
        "distance": distanceKm
    };

    axios.post(apiUrl, payload, {
        headers: {
            'Authorization': 'Bearer 8FWiJu9PSqrlD1ktngoUvg',
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        const carbonFootprint = response.data.data.carbon_grams / 1000; // Convert grams to kg
        displayResult(carbonFootprint);
    })
    .catch(error => {
        console.error('Error fetching carbon footprint with vehicle:', error);
        alert('Could not retrieve carbon footprint data. Please try again later.');
    });
}

function displayResult(carbonFootprint) {
    document.getElementById('result').innerText = `Estimated Carbon Footprint: ${carbonFootprint.toFixed(2)} kg CO2`;
}

let map;
let directionsService;
let directionsRenderer;
let geocoder;

function initMap() {
  // Initialize the map centered on a location
  map = new google.maps.Map(document.getElementById("map"), {
    center: { lat: 37.7749, lng: -122.4194 }, // San Francisco
    zoom: 13,
  });

  // Initialize Directions Service, Directions Renderer, and Geocoder
  directionsService = new google.maps.DirectionsService();
  directionsRenderer = new google.maps.DirectionsRenderer();
  geocoder = new google.maps.Geocoder();

  // Bind the Directions Renderer to the map
  directionsRenderer.setMap(map);
}

function loadMapOnRefresh() {
  if (typeof google !== "undefined" && google.maps) {
    // If Google Maps API has loaded, initialize the map
    initMap();
  } else {
    // If Google Maps API is not ready, wait and try again
    setTimeout(loadMapOnRefresh, 500); // Retry every 500ms
  }
}

loadMapOnRefresh()

function calculateRoute() {
  // Get start and end locations from user input
  const start = document.getElementById("start").value;
  const end = document.getElementById("end").value;

  console.log(start)
  console.log(end)

  if (start && end) {
    // Geocode the start and end locations
    geocodeLocation(start, (startLocation) => {
      geocodeLocation(end, (endLocation) => {
        // Request for directions with geocoded locations
        directionsService.route(
          {
            origin: startLocation,
            destination: endLocation,
            travelMode: google.maps.TravelMode.DRIVING,
          },
          (result, status) => {
            if (status === google.maps.DirectionsStatus.OK) {
              directionsRenderer.setDirections(result);
            } else {
              console.error("Directions request failed due to " + status);
            }
          }
        );
      });
    });
  } else {
    alert("Please enter both a start and end location.");
  }
}

function geocodeLocation(address, callback) {
  geocoder.geocode({ address: address }, (results, status) => {
    if (status === google.maps.GeocoderStatus.OK) {
      callback(results[0].geometry.location);
    } else {
      alert("Geocode was not successful for the following reason: " + status);
    }
  });
}


