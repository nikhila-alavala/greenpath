export function calculateDistanceToDestinations(start, destinations = []) {
  const directionsService = new google.maps.DirectionsService();
  // const displayContainer = document.getElementById("distance-display");
  // displayContainer.innerHTML = ""; // Clear previous results

  // Iterate over each destination to calculate the distance
  const distancePromises = destinations.map((destination, index) => {
    return new Promise((resolve, reject) => {
      const request = {
        origin: start,
        destination: destination,
        travelMode: google.maps.TravelMode.DRIVING, // Change if needed
      };

      directionsService.route(request, (result, status) => {
        if (status === google.maps.DirectionsStatus.OK) {
          const distanceKm = result.routes[0].legs[0].distance.value / 1000; // Convert meters to km
          const startAddress = result.routes[0].legs[0].start_address;
          const endAddress = result.routes[0].legs[0].end_address;

          // Append the distance result to the display
          const distanceElement = document.createElement("p");
          distanceElement.innerText = `Route ${
            index + 1
          }: From ${startAddress} to ${endAddress} - ${distanceKm.toFixed(
            2
          )} km`;
          // displayContainer.appendChild(distanceElement);

          console.log(
            `Route ${
              index + 1
            }: From ${startAddress} to ${endAddress} - ${distanceKm.toFixed(
              2
            )} km`
          );

          resolve({
            routeIndex: index + 1,
            startAddress,
            endAddress,
            distanceKm: distanceKm.toFixed(2),
          });
        } else {
          console.error(
            `Failed to calculate route for destination: ${destination}`,
            status
          );

          // Append an error message for this destination
          const errorElement = document.createElement("p");
          errorElement.innerText = `Route ${
            index + 1
          }: Could not calculate distance to ${destination}`;
          // displayContainer.appendChild(errorElement);

          reject(
            new Error(`Failed to calculate route to ${destination}: ${status}`)
          );
        }
      });
    });
  });

  // Wait for all distance calculations to complete
  return Promise.all(distancePromises)
    .then((results) => {
      console.log("All routes calculated successfully:", results);
      return results; // Return an array of distance objects for further processing if needed
    })
    .catch((error) => {
      console.error("Error calculating one or more routes:", error);
    });
}
