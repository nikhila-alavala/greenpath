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


// export function renderRoute(
//   start,
//   destination,
//   transportation,
//   options,
//   index
// ) {
//   if (transportation === "flying") {
//     // Handle flight routes by rendering a geodesic line
//     geocoder.geocode({ address: start }, (startResults, startStatus) => {
//       if (startStatus === "OK") {
//         geocoder.geocode(
//           { address: destination },
//           (destResults, destStatus) => {
//             if (destStatus === "OK") {
//               const startLocation = startResults[0].geometry.location;
//               const destinationLocation = destResults[0].geometry.location;

//               // Draw a geodesic line to simulate a flight path
//               const flightPath = new google.maps.Polyline({
//                 path: [startLocation, destinationLocation],
//                 geodesic: true,
//                 strokeColor: getRandomColor(),
//                 strokeOpacity: 1.0,
//                 strokeWeight: 4,
//               });

//               flightPath.setMap(map);

//               // Place markers for start and destination
//               new google.maps.Marker({
//                 position: startLocation,
//                 map: map,
//                 label: "A", // Start marker
//               });

//               new google.maps.Marker({
//                 position: destinationLocation,
//                 map: map,
//                 label: "B", // Destination marker
//               });
//             } else {
//               console.error("Geocode failed for destination: " + destStatus);
//             }
//           }
//         );
//       } else {
//         console.error("Geocode failed for start: " + startStatus);
//       }
//     });
//   } else {
//     // Handle driving or other modes
//     const directionsService = new google.maps.DirectionsService();
//     const directionsRenderer = new google.maps.DirectionsRenderer({
//       map: map,
//       suppressMarkers: true,
//       polylineOptions: {
//         strokeColor: getRandomColor(),
//         strokeWeight: 4,
//       },
//     });

//     directionsService.route(
//       {
//         origin: start,
//         destination: destination,
//         travelMode: google.maps.TravelMode[transportation.toUpperCase()],
//       },
//       (response, status) => {
//         if (status === "OK") {
//           directionsRenderer.setDirections(response);

//           // Place a custom marker at the destination
//           new google.maps.Marker({
//             position: response.routes[0].legs[0].end_location,
//             map: map,
//             label: String.fromCharCode(65 + index), // Labels: A, B, C, ...
//           });
//         } else {
//           console.error("Directions request failed due to " + status);
//         }
//       }
//     );
//   }
// }

export function drawMapWithPins(destinations) {
  console.log("Destinations received in drawMapWithPins:", destinations);
  const width = 960, height = 500;

  // Load the GeoJSON data
  d3.json("https://d3js.org/world-110m.v1.json").then((worldData) => {
      const projection = d3.geoMercator().scale(150).translate([width / 2, height / 2]);
      const path = d3.geoPath().projection(projection);

      // Create SVG container
      const svg = d3.select("#map");

      // Draw map
      svg.append("g")
          .selectAll("path")
          .data(topojson.feature(worldData, worldData.objects.countries).features)
          .enter()
          .append("path")
          .attr("d", path)
          .attr("fill", "#ccc")
          .attr("stroke", "#333");

      // Add pins for destinations
      svg.selectAll("circle")
          .data(destinations)
          .enter()
          .append("circle")
          .attr("cx", (d) => projection([d.longitude, d.latitude])[0])
          .attr("cy", (d) => projection([d.longitude, d.latitude])[1])
          .attr("r", (d) => d.preference_score * 5) // Scale radius by pref score
          .attr("fill", (d) => `rgba(255, 0, 0, ${d.preference_score})`) // Scale saturation by pref score
          .attr("stroke", "#000")
          .attr("stroke-width", 1)
          .append("title")
          .text((d) => `${d.destination}: ${d.preference_score}`);
  });
}

