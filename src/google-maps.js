const CHENNAI = { lat: 13.0827, lng: 80.2707 };
let mapsPromise;

function loadGoogleMaps() {
  if (window.google?.maps) return Promise.resolve(window.google.maps);
  if (mapsPromise) return mapsPromise;

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return Promise.reject(
      new Error("Google Maps is not configured. Set VITE_GOOGLE_MAPS_API_KEY in the deployment environment."),
    );
  }

  mapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly`;
    script.async = true;
    script.defer = true;
    script.dataset.lendloopMaps = "true";
    script.onload = () => {
      if (window.google?.maps) resolve(window.google.maps);
      else reject(new Error("Google Maps loaded without its map library."));
    };
    script.onerror = () => reject(new Error("Google Maps could not be loaded. Check the API key and Maps JavaScript API settings."));
    document.head.appendChild(script);
  }).catch((error) => {
    mapsPromise = undefined;
    throw error;
  });

  return mapsPromise;
}

export async function mountGoogleMap(element, { coordinates, address, onSelect, readOnly }) {
  const maps = await loadGoogleMaps();
  const position = coordinates || CHENNAI;
  const map = new maps.Map(element, {
    center: position,
    zoom: coordinates ? 15 : 11,
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: true,
  });
  let marker = coordinates
    ? new maps.Marker({ map, position, draggable: !readOnly, title: "Meetup location" })
    : null;

  if (!coordinates && address && readOnly) {
    try {
      const { results } = await new maps.Geocoder().geocode({
        address,
        region: "IN",
      });
      if (!results.length) throw new Error("No matching address was found.");
      const location = results[0].geometry.location;
      map.setCenter(location);
      map.setZoom(15);
      marker = new maps.Marker({ map, position: location, title: address });
    } catch (error) {
      maps.event.clearInstanceListeners(map);
      throw new Error(`Could not locate "${address}" on the map: ${error.message}`);
    }
  }

  const updateSelection = (point) => {
    const next = { lat: point.lat(), lng: point.lng() };
    if (!marker) marker = new maps.Marker({ map, position: next, draggable: !readOnly });
    else marker.setPosition(next);
    onSelect?.(next);
  };

  const listeners = [];
  if (!readOnly) {
    listeners.push(map.addListener("click", (event) => updateSelection(event.latLng)));
    if (marker) listeners.push(marker.addListener("dragend", () => updateSelection(marker.getPosition())));
  }

  return () => {
    listeners.forEach((listener) => listener.remove());
    if (marker) marker.setMap(null);
    maps.event.clearInstanceListeners(map);
  };
}
