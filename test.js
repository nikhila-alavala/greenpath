const API_KEY = "bAp3mlWTTkJCYN9qCo8Vgg"; // Replace with your actual API key
const VEHICLE_MAKES_URL =
  "https://www.carboninterface.com/api/v1/vehicle_makes";
const ESTIMATES_URL = "https://www.carboninterface.com/api/v1/estimates";

const headers = {
  Authorization: `Bearer ${API_KEY}`,
  "Content-Type": "application/json",
};

// Step 1: Fetch the vehicle model ID
async function getVehicleModelId(makeName, modelName, year) {
  try {
    // Fetch vehicle makes
    const response = await fetch(VEHICLE_MAKES_URL, { headers });
    if (!response.ok) {
      throw new Error(`Failed to fetch vehicle makes: ${response.statusText}`);
    }

    const makes = await response.json();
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
    const modelsResponse = await fetch(modelsUrl, { headers });
    if (!modelsResponse.ok) {
      throw new Error(
        `Failed to fetch vehicle models: ${modelsResponse.statusText}`
      );
    }

    const models = await modelsResponse.json();
    let vehicleModelId = null;

    // Find the desired model and year
    for (const model of models) {
      const attributes = model.data.attributes;
      if (
        attributes.name.toLowerCase() === modelName.toLowerCase() &&
        attributes.year === year
      ) {
        vehicleModelId = model.data.id;
        break;
      }
    }

    if (!vehicleModelId) {
      throw new Error(`Model '${modelName}' (${year}) not found!`);
    }

    return vehicleModelId;
  } catch (error) {
    throw new Error(`Error fetching vehicle model ID: ${error.message}`);
  }
}

// Step 2: Fetch the carbon emission estimate
async function getEmissionEstimate(vehicleModelId, distance) {
  try {
    const data = {
      type: "vehicle",
      distance_unit: "km",
      distance_value: distance,
      vehicle_model_id: vehicleModelId,
    };

    const response = await fetch(ESTIMATES_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch emission data: ${response.statusText}`);
    }

    const emissionData = await response.json();
    return emissionData;
  } catch (error) {
    throw new Error(`Error fetching emission estimate: ${error.message}`);
  }
}

// Main execution
(async () => {
  try {
    // Fetch the vehicle model ID for a 2012 Honda Civic
    const vehicleModelId = await getVehicleModelId("Honda", "Civic", 2012);
    console.log(`Vehicle Model ID: ${vehicleModelId}`);

    // Get the carbon emission estimate
    const emissionData = await getEmissionEstimate(vehicleModelId, 1234);
    console.log("Carbon Emission Data:", emissionData);
  } catch (error) {
    console.error(error.message);
  }
})();
