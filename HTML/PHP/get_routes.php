
<?php

require_once __DIR__ . "/db_connect.php";

header("Content-Type: application/json");

$sql = "SELECT
            r.route_id,
            r.route_name,
            r.start_location,
            r.end_location,
            s.stop_name,
            s.latitude,
            s.longitude,
            rs.stop_order
        FROM routes r
        LEFT JOIN route_stops rs ON r.route_id = rs.route_id
        LEFT JOIN stops s ON rs.stop_id = s.stop_id
        ORDER BY r.route_id, rs.stop_order";

$result = $conn->query($sql);

$routes = [];

if ($result) {
    while ($row = $result->fetch_assoc()) {

        $id = $row["route_id"];

        if (!isset($routes[$id])) {
            $routes[$id] = [
                "route_id" => $id,
                "route_name" => $row["route_name"],
                "start_location" => $row["start_location"],
                "end_location" => $row["end_location"],
                "stops" => [],
                "coordinates" => []
            ];
        }

        if ($row["stop_name"] != null) {
            $routes[$id]["stops"][] = $row["stop_name"];

            if ($row["latitude"] !== null && $row["longitude"] !== null) {
                $routes[$id]["coordinates"][] = [
                    "latitude" => (float) $row["latitude"],
                    "longitude" => (float) $row["longitude"]
                ];
            }
        }
    }
}

echo json_encode(array_values($routes));

$conn->close();

?>
