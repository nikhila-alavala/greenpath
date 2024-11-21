import { initMap, loadMapOnRefresh, renderRoute} from "./map.js";
import { calculateDistanceToDestinations } from "./destination.js";
import {getVehicleId, getVehicleModelId} from "./vehicle.js";

window.initMap = initMap;

const script = document.createElement("script");
script.src =
  "https://maps.googleapis.com/maps/api/js?key=AIzaSyBiE0JcBt6bo2-edsNh4RzmmmyFcYf85PM&callback=initMap";
script.async = true;
script.defer = true;
document.head.appendChild(script);

loadMapOnRefresh();

document.getElementById("calculate").addEventListener("click", () => {
  const start = document.getElementById("start").value;
  const transportation = document.getElementById("transportation").value;
  const vehicleMake = document.getElementById("vehicleMake").value;
  const vehicleModel = document.getElementById("vehicleModel").value;
  const vehicleYear = document.getElementById("vehicleYear").value;

  if (start) {
    const destinations = getDestinations();

    // Render a route from start to each destination
    destinations.forEach((destination, index) => {
      if (
        transportation === "driving" &&
        vehicleMake &&
        vehicleModel &&
        vehicleYear
      ) {
        getVehicleModelId(vehicleMake, vehicleModel, vehicleYear).then(
          (vehicleId) => {
            renderRoute(start, destination, transportation, vehicleId, index);
          }
        );
      } else {
        renderRoute(start, destination, transportation, null, index);
      }
    });
  } else {
    alert("Please enter a starting location.");
  }
});

document.getElementById("calculate").addEventListener("click", () => {
  const start = document.getElementById("start").value;
  const destinations = getDestinations();

  if (start && destinations.length > 0) {
    calculateDistanceToDestinations(start, destinations);
  } else {
    alert("Please enter a starting location and at least one destination.");
  }
});

// Get all the destination that was entered by the user
function getDestinations() {
  const destinations = [];
  const waypointInputs = document.querySelectorAll(".waypoint");

  waypointInputs.forEach((input) => {
    if (input.value) {
      destinations.push(input.value);
    }
  });

  // Add the final destination (main destination)
  const finalDestination = document.getElementById("end").value;
  if (finalDestination) destinations.push(finalDestination);

  return destinations;
}

// Append a text area to the screen if the user want to see routes to many different locations
function addWaypoint() {
  const waypointInput = document.createElement("input");
  waypointInput.type = "text";
  waypointInput.className = "waypoint";
  waypointInput.placeholder = "Destination";
  document.getElementById("waypoints-container").appendChild(waypointInput);
}
window.addWaypoint = addWaypoint;

// function displayResult(carbonFootprint) {
//   document.getElementById(
//     "result"
//   ).innerText = `Estimated Carbon Footprint: ${carbonFootprint.toFixed(
//     2
//   )} kg CO2`;
// }

// function calculateCarbonFootprintWithVehicle(distance, vehicleId) {
//   const distanceKm = distance / 1000; // convert to km

//   const apiUrl = "https://www.carboninterface.com/api/v1/estimates/vehicle";
//   const payload = {
//     vehicle_id: vehicleId,
//     distance: distanceKm,
//   };

//   axios
//     .post(apiUrl, payload, {
//       headers: {
//         Authorization: "Bearer 8FWiJu9PSqrlD1ktngoUvg",
//         "Content-Type": "application/json",
//       },
//     })
//     .then((response) => {
//       const carbonFootprint = response.data.data.carbon_grams / 1000; // Convert grams to kg
//       displayResult(carbonFootprint);
//     })
//     .catch((error) => {
//       console.error("Error fetching carbon footprint with vehicle:", error);
//       alert(
//         "Could not retrieve carbon footprint data. Please try again later."
//       );
//     });
// }