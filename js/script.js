import { initMap, loadMapOnRefresh, renderRoute, drawMapWithPins} from "./map.js";
import { calculateDistanceToDestinations } from "./destination.js";
// import {getVehicleId, getVehicleModelId} from "./vehicle.js";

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
  const vehicleMake = document.getElementById("vehicleMake")?.value || "";
  const vehicleModel = document.getElementById("vehicleModel")?.value || "";
  const vehicleYear = document.getElementById("vehicleYear")?.value || "";
  const passengers = document.getElementById("passengerCount")?.value || 1;

  if (start) {
    const destinations = getDestinations();

    // Render a route for each destination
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
      } else if (transportation === "flying") {
        // For flying, pass passenger count and render flight path
        renderRoute(start, destination, transportation, { passengers }, index);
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
  const transportation = document.getElementById("transportation").value;
  console.log(`Selected transportation mode: ${transportation}`); // Debugging log
  const destinations = getDestinations();

  if (start && destinations.length > 0) {
    destinations.forEach((destination, index) => {
      if (transportation === "flying") {
        console.log(`Rendering flight route: ${start} to ${destination}`); // Debugging log
        renderRoute(start, destination, transportation, null, index);
      } else {
        renderRoute(start, destination, transportation, null, index);
      }
    });
  } else {
    alert("Please enter a starting location and at least one destination.");
  }
});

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

const API_KEY = "bAp3mlWTTkJCYN9qCo8Vgg"; // Replace with your actual API key
const VEHICLE_MAKES_URL =
  "https://www.carboninterface.com/api/v1/vehicle_makes";
const ESTIMATES_URL = "https://www.carboninterface.com/api/v1/estimates";

const headers = {
  Authorization: `Bearer ${API_KEY}`,
  "Content-Type": "application/json",
};

// Fetch the vehicle model ID based on user input
async function getVehicleModelId(makeName, modelName, year) {
  try {
    const response = await axios.get(VEHICLE_MAKES_URL, { headers });
    const makes = response.data;
    let makeId = null;

    // Find the desired make
    for (const make of makes) {
      if (make.data.attributes.name.toLowerCase() === makeName.toLowerCase()) {
        makeId = make.data.id;
        break;
      }
    }

    if (!makeId) {
      throw new Error(`Make '${makeName}' not found!`);
    }

    // Fetch models for the make
    const modelsUrl = `${VEHICLE_MAKES_URL}/${makeId}/vehicle_models`;
    const modelsResponse = await axios.get(modelsUrl, { headers });
    const models = modelsResponse.data;

    // Find the desired model and year
    for (const model of models) {
      const attributes = model.data.attributes;
      if (
        attributes.name.toLowerCase() === modelName.toLowerCase() &&
        attributes.year === year
      ) {
        return model.data.id;
      }
    }

    throw new Error(`Model '${modelName}' (${year}) not found!`);
  } catch (error) {
    console.error(error.message);
    throw error;
  }
}

// Fetch the carbon emission estimate
async function getEmissionEstimate(vehicleModelId, distance) {
  try {
    const data = {
      type: "vehicle",
      distance_unit: "km",
      distance_value: distance,
      vehicle_model_id: vehicleModelId,
    };

    const response = await axios.post(ESTIMATES_URL, data, { headers });
    return response.data;
  } catch (error) {
    console.error(error.message);
    throw error;
  }
}

// Function to calculate carbon emissions for all routes
async function calculateCarbonForRoutes(
  vehicleMake,
  vehicleModel,
  vehicleYear,
  start,
  destinations
) {
  const vehicleModelId = await getVehicleModelId(
    vehicleMake,
    vehicleModel,
    vehicleYear
  );
  const distanceResults = await calculateDistanceToDestinations(
    start,
    destinations
  );

  const carbonPromises = distanceResults.map(async (route) => {
    const emissionData = await getEmissionEstimate(
      vehicleModelId,
      route.distanceKm
    );
    return {
      routeIndex: route.routeIndex,
      startAddress: route.startAddress,
      endAddress: route.endAddress,
      distanceKm: route.distanceKm,
      carbonKg: emissionData.data.attributes.carbon_kg,
    };
  });

  return Promise.all(carbonPromises)
    .then((carbonResults) => {

      // const routeInfo = document.getElementById("routeInfo");
      const v = document.createElement("p");
      v.innerText = `This data is generated for a ${vehicleYear} ${vehicleMake} ${vehicleModel}:`;
      // routeInfo.appendChild(v);

      // Display carbon emissions for each route
      const resultContainer = document.getElementById("result");
      resultContainer.innerHTML = ""; // Clear previous results

      resultContainer.append(v)



      carbonResults.forEach((result) => {
        const resultElement = document.createElement("p");
        resultElement.innerText = `
          Route ${result.routeIndex}: From ${result.startAddress} to ${result.endAddress}
          - Distance: ${result.distanceKm} km
          - Carbon Emissions: ${result.carbonKg} kg of CO₂
        `;
        resultContainer.appendChild(resultElement);
      });

      console.log("Carbon results for all routes:", carbonResults);
      return carbonResults;
    })
    .catch((error) => {
      console.error("Error calculating carbon emissions for routes:", error);
    });
}

// Add event listener to calculate button
document.getElementById("calculate").addEventListener("click", async () => {
  const vehicleMake = document.getElementById("vehicleMake").value.trim();
  const vehicleModel = document.getElementById("vehicleModel").value.trim();
  const vehicleYear = parseInt(
    document.getElementById("vehicleYear").value,
    10
  );
  const startLocation = document.getElementById("start").value.trim();

  // Collect all destinations
  const destinationInputs = Array.from(
    document.querySelectorAll("#waypoints-container input")
  );
  const destinations = destinationInputs
    .map((input) => input.value.trim())
    .filter(Boolean);

  // Add the final destination
  const endDestination = document.getElementById("end").value.trim();
  if (endDestination) {
    destinations.push(endDestination);
  }

  if (
    !vehicleMake ||
    !vehicleModel ||
    isNaN(vehicleYear) ||
    !startLocation ||
    destinations.length === 0
  ) {
    document.getElementById("result").innerText =
      "Please provide valid vehicle information, starting location, and destinations.";
    return;
  }

  try {
    await calculateCarbonForRoutes(
      vehicleMake,
      vehicleModel,
      vehicleYear,
      startLocation,
      destinations
    );
  } catch (error) {
    document.getElementById("result").innerText =
      "Error calculating carbon footprint. Please try again.";
  }
});


document.addEventListener("DOMContentLoaded", () => {
  const transportationSelect = document.getElementById("transportation");
  const vehicleFields = document.createElement("div");
  vehicleFields.id = "vehicleFields";

  const passengerFields = document.createElement("div");
  passengerFields.id = "passengerFields";

  // Add vehicle fields (make, model, year)
  vehicleFields.innerHTML = `
    <input id="vehicleMake" type="text" placeholder="Vehicle Make" />
    <input id="vehicleModel" type="text" placeholder="Vehicle Model" />
    <input id="vehicleYear" type="number" placeholder="Vehicle Year" />
  `;

  // Add passenger fields for flying
  passengerFields.innerHTML = `
    <input id="passengerCount" type="number" placeholder="Number of Passengers" />
  `;

  // Add event listener for transportation mode changes
  transportationSelect.addEventListener("change", () => {
    const selectedMode = transportationSelect.value;

    // Clear previous dynamic inputs
    document.getElementById("vMetadata").replaceChildren()

    if (selectedMode === "driving") {
      // Show vehicle fields for driving
      document.getElementById("vMetadata").appendChild(vehicleFields);
    } else if (selectedMode === "flying") {
      // Show passenger field for flying
      document.getElementById("vMetadata").appendChild(passengerFields);
    }
  });
});

// document.addEventListener("DOMContentLoaded", () => {
//   console.log("DOM fully loaded. Attaching event listener to searchButton.");

//   const searchButton = document.getElementById("searchButton");
//   if (searchButton) {
//     console.log("Search button found.");
//     searchButton.addEventListener("click", async () => {
//       console.log("Search button clicked.");
//       const origin = document.getElementById("origin").value;
//       const maxBudget = document.getElementById("maxBudget").value;

//       const preferences = {
//         duration: parseInt(document.getElementById("durationSlider").value),
//         co2: parseInt(document.getElementById("co2Slider").value),
//         stops: parseInt(document.getElementById("stopsSlider").value),
//         price: parseInt(document.getElementById("priceSlider").value),
//       };

//       try {
//         const response = await axios.post("http://127.0.0.1:5000/search_flights", {
//           origin,
//           max_budget: parseFloat(maxBudget),
//           preferences,
//         });

//         const results = response.data.map(flight => ({
//           destination: flight.destination,
//           latitude: flight.latitude, // Ensure backend provides these
//           longitude: flight.longitude,
//           preference_score: flight.customer_preference_score,
//         }));
//         console.log("Results to be visualized:", results);
//         drawMapWithPins(results);
//       } catch (error) {
//         console.error("Error fetching flight recommendations:", error);
//       }
//     });
//   } else {
//     console.error("Search button not found in the DOM.");
//   }
// });
