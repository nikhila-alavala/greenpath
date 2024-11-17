export function getVehicleModelId(make, model, year) {
  const apiUrl = "https://www.carboninterface.com/api/v1/vehicle_makes";
  var make_id;
  return axios
    .get(apiUrl, {
      headers: {
        Authorization: "Bearer GAuh3ne5GLspz33V865Owg",
        "Content-Type": "application/json",
      },
      params: { make },
    })
    .then((response) => {
      data = response.data;
      if (response.data.length > 0) {
        data.forEach((entry) => {
          //console.log(entry.data.attributes.name)
          if (entry.data.attributes.name.toUpperCase() === make.toUpperCase()) {
            make_id = entry.data.id;
          }
        });
        var temp = getVehicleId(make_id, model, year);
        console.log(temp);
      } else {
        alert("Vehicle not found. Please check your input.");
        throw new Error("Vehicle not found");
      }
    })
    .catch((error) => {
      console.error("Error fetching vehicle ID:", error);
      alert("Could not retrieve vehicle information. Please try again.");
      throw error;
    });
}

export function getVehicleId(makeId, model, year) {
  var vehicle_id;
  const apiUrl = `https://www.carboninterface.com/api/v1/vehicle_makes/${makeId}/vehicle_models`;
  return axios
    .get(apiUrl, {
      headers: {
        Authorization: "Bearer GAuh3ne5GLspz33V865Owg",
        "Content-Type": "application/json",
      },
    })
    .then((response) => {
      data = response.data;
      if (response.data.length > 0) {
        data.forEach((entry) => {
          //console.log(entry.data.attributes.name)
          if (
            entry.data.attributes.name.toUpperCase() === model.toUpperCase() &&
            entry.data.attributes.year === Number(year)
          ) {
            //console.log(entry.data.id)
            vehicle_id = entry.data.id;
            return vehicle_id;
          }
        });
      } else {
        alert("Vehicle not found. Please check your input.");
        throw new Error("Vehicle not found");
      }
    })
    .catch((error) => {
      console.error("Error fetching vehicle ID:", error);
      alert("Could not retrieve vehicle information. Please try again.");
      throw error;
    });
}