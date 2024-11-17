import { getRandomColor } from "./util.js";

let map;
let directionsService;
let directionsRenderer;
let geocoder;

export function initMap() {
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

export function loadMapOnRefresh() {
  if (typeof google !== "undefined" && google.maps) {
    // If Google Maps API has loaded, initialize the map
    initMap();
  } else {
    // If Google Maps API is not ready, wait and try again
    setTimeout(loadMapOnRefresh, 500); // Retry every 500ms
  }
}

export function renderRoute(
  start,
  destination,
  transportation,
  vehicleId,
  index
) {
  const directionsService = new google.maps.DirectionsService();
  const directionsRenderer = new google.maps.DirectionsRenderer({
    map: map,
    suppressMarkers: true, // Disable default markers
    polylineOptions: {
      strokeColor: getRandomColor(), // Set a unique color for each route
      strokeWeight: 4,
    },
  });

  directionsService.route(
    {
      origin: start,
      destination: destination,
      travelMode: google.maps.TravelMode[transportation.toUpperCase()],
    },
    (response, status) => {
      if (status === "OK") {
        directionsRenderer.setDirections(response);

        // Place a custom marker at the destination
        new google.maps.Marker({
          position: response.routes[0].legs[0].end_location,
          map: map,
          label: String.fromCharCode(66 + index), // Label: A, B, C, ...
        });

      } else {
        console.error("Directions request failed due to " + status);
      }
    }
  );
}
