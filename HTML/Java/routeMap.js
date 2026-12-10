
// GRENADA MAP
mapboxgl.accessToken = "pk.eyJ1IjoiYW5kcmV3a2F5ZGVuNiIsImEiOiJjbXhncW90cnQwOGZ4Mnhwdnd6c3h4N3BxIn0.-g4LJvaJL8A2KFibbzekcg";

// INITIALIZE MAP
const grenadaMap = new mapboxgl.Map({
    container: "grenadaMap",
    style: "mapbox://styles/mapbox/streets-v12",
    center: [-61.75, 12.05],
    zoom: 11
});

// MAP CONTROLS
grenadaMap.addControl(
    new mapboxgl.NavigationControl()
);

// ROUTE INFORMATION
let mapRoutes = [];
let routeMarkers = [];

// GET ROUTES FROM DATABASE
async function loadMapRoutes() {
    try {
        let response = await fetch("PHP/get_routes.php");

        if (!response.ok) {
            throw new Error("Unable to retrieve map routes.");
        }

        mapRoutes = await response.json();

        updateRouteMap();

    } catch (error) {
        console.error("Map route loading error:", error);
    }
}

// UPDATE SELECTED ROUTE
async function updateRouteMap() {

    const selectedRoute =
        document.getElementById("routeChoice").value;

    const route = mapRoutes.find(
        item => item.route_id == selectedRoute
    );

    if (!route || route.coordinates.length < 2) {
        console.error("Route coordinates are missing.");
        return;
    }

    // CONVERT DATABASE COORDINATES TO MAPBOX FORMAT
    const coordinates = route.coordinates.map(stop => [
        stop.longitude,
        stop.latitude
    ]);

    // GET ROAD ROUTE FROM MAPBOX
    const coordinateString = coordinates
        .map(point => point.join(","))
        .join(";");

    const url =
        `https://api.mapbox.com/directions/v5/mapbox/driving/${coordinateString}?geometries=geojson&overview=full&access_token=${mapboxgl.accessToken}`;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Mapbox Directions request failed.");
        }

        const data = await response.json();

        if (!data.routes || data.routes.length == 0) {
            throw new Error("No driving route found.");
        }

        const roadRoute = data.routes[0];

        const routeData = {
            type: "Feature",
            geometry: roadRoute.geometry,
            properties: {}
        };

        if (grenadaMap.getSource("bus-route")) {

            grenadaMap.getSource("bus-route").setData({
                type: "FeatureCollection",
                features: [routeData]
            });

        }

        // REMOVE PREVIOUS ROUTE MARKERS
        routeMarkers.forEach(marker => marker.remove());
        routeMarkers = [];

        // ADD STARTING POINT MARKER
        let startMarker = new mapboxgl.Marker({
            color: "#16A34A"
        })
        .setLngLat(coordinates[0])
        .setPopup(
            new mapboxgl.Popup().setText(
                "Starting Point: " + route.start_location
            )
        )
        .addTo(grenadaMap);

        routeMarkers.push(startMarker);

        // ADD DESTINATION MARKER
        let endMarker = new mapboxgl.Marker({
            color: "#DC2626"
        })
        .setLngLat(coordinates[coordinates.length - 1])
        .setPopup(
            new mapboxgl.Popup().setText(
                "Destination: " + route.end_location
            )
        )
        .addTo(grenadaMap);

        routeMarkers.push(endMarker);

        // ADJUST MAP TO SHOW THE ROUTE
        const bounds = new mapboxgl.LngLatBounds();

        coordinates.forEach(point => {
            bounds.extend(point);
        });

        grenadaMap.fitBounds(bounds, {
            padding: 60
        });

        // DISPLAY DISTANCE AND DURATION
        const distance = (roadRoute.distance / 1000).toFixed(2);
        const duration = Math.round(roadRoute.duration / 60);

        const hours = Math.floor(duration / 60);
        const minutes = duration % 60;

        let timeText;

        if (hours > 0 && minutes > 0) {
            timeText = hours + " hr and " + minutes + " minutes";
        } else if (hours > 0) {
            timeText = hours + " hr";
        } else {
            timeText = minutes + " minutes";
        }

        document.getElementById("routeDetails").textContent =
            "Road Distance: " + distance +
            " km | Estimated Driving Time: " +
            timeText;

    } catch (error) {
        console.error("Route calculation error:", error);

        document.getElementById("routeDetails").textContent =
            "Unable to calculate this route. Please check your Mapbox connection.";
    }
}

// LOAD ROUTE ON MAP
grenadaMap.on("load", function () {

    grenadaMap.addSource("bus-route", {
        type: "geojson",
        data: {
            type: "FeatureCollection",
            features: []
        }
    });

    grenadaMap.addLayer({
        id: "bus-route-line",
        type: "line",
        source: "bus-route",
        layout: {
            "line-cap": "round",
            "line-join": "round"
        },
        paint: {
            "line-color": "#2563EB",
            "line-width": 5
        }
    });

    loadMapRoutes();
});

// CHANGE ROUTE WHEN DROPDOWN CHANGES
document.getElementById("routeChoice")
    .addEventListener("change", updateRouteMap);
