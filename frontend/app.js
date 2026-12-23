const GEOCODE_URL = "https://maps.googleapis.com/maps/api/geocode/json";

/** Call the Google Geocoding API and return the list of results. */
async function requestGeocode(queryParameters) {
  const searchParameters = new URLSearchParams(queryParameters);
  const response = await fetch(`${GEOCODE_URL}?${searchParameters}`);

  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status}`);
  }

  const data = await response.json();

  // Google reports most API errors in the body, with HTTP status 200.
  if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
    throw new Error(`${data.status}: ${data.error_message || "Request failed"}`);
  }

  return data.results;
}

/** Convert an address into latitude and longitude, or null if not found. */
async function getCoordinates(address, apiKey) {
  const results = await requestGeocode({ address, key: apiKey });
  return results.length ? results[0].geometry.location : null;
}

/** Convert latitude and longitude into an address, or null if not found. */
async function getAddress(latitude, longitude, apiKey) {
  const results = await requestGeocode({ latlng: `${latitude},${longitude}`, key: apiKey });
  return results.length ? results[0].formatted_address : null;
}

/** Run a sample lookup from the command line. */
async function main() {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    throw new Error("Set the GOOGLE_MAPS_API_KEY environment variable first.");
  }

  const coordinates = await getCoordinates("Bengaluru, India", apiKey);
  if (!coordinates) {
    console.log("Address not found.");
    return;
  }
  console.log("Coordinates:", coordinates);
  console.log("Address:", await getAddress(coordinates.lat, coordinates.lng, apiKey));
}

// Only run the sample under Node.js, not when loaded in a browser.
if (typeof module !== "undefined") {
  module.exports = { getCoordinates, getAddress };

  if (require.main === module) {
    main().catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
  }
}
