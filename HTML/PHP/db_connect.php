<?php

$dbHost = getenv("DB_HOST") ?: "localhost";
$dbUser = getenv("DB_USER") ?: "root";
$dbPass = getenv("DB_PASSWORD") ?: "";
$dbName = getenv("DB_NAME") ?: "grenada_bus_platform";
$dbPort = (int) (getenv("DB_PORT") ?: 3306);

$conn = new mysqli(
    $dbHost,
    $dbUser,
    $dbPass,
    $dbName,
    $dbPort
);

if ($conn->connect_error) {
    die("Database connection failed.");
}

$conn->set_charset("utf8mb4");

?>
