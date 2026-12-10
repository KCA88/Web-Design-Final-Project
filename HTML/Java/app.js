
// Creates the Data Structures
let routeLists = {};
let routesData = [];
let busQueue = new Queue();
let stopTree = new BinarySearchTree();

// Loads Routes from the Database
async function loadRoutes() {
    try {
        let response = await fetch("PHP/get_routes.php");

        if (!response.ok) {
            throw new Error("Could not retrieve routes.");
        }

        routesData = await response.json();

        let choice = document.getElementById("routeChoice");
        let available = document.getElementById("availableRoutes");

        if (choice) {
            choice.innerHTML = "";

            for (let i = 0; i < routesData.length; i++) {
                let route = routesData[i];

                let newRoute = new LinkedList();

                for (let j = 0; j < route.stops.length; j++) {
                    newRoute.add(route.stops[j]);

                    if (stopTree.search(route.stops[j]) == false) {
                        stopTree.insert(route.stops[j]);
                    }
                }

                routeLists[route.route_id] = newRoute;

                let option = document.createElement("option");
                option.value = route.route_id;
                option.textContent = route.route_name;

                choice.appendChild(option);
            }

            displayRoute();
        } else {
            for (let i = 0; i < routesData.length; i++) {
                let route = routesData[i];

                let newRoute = new LinkedList();

                for (let j = 0; j < route.stops.length; j++) {
                    newRoute.add(route.stops[j]);

                    if (stopTree.search(route.stops[j]) == false) {
                        stopTree.insert(route.stops[j]);
                    }
                }

                routeLists[route.route_id] = newRoute;
            }
        }

        if (available) {
            available.innerHTML = "";

            for (let i = 0; i < routesData.length; i++) {
                available.innerHTML +=
                    "<li>" + routesData[i].route_name + "</li>";
            }
        }

        displayStops();

    } catch (error) {
        console.error("Route loading error:", error);
        alert("Unable to load routes from the database.");
    }
}

// Displays Routes in order From the Doubly Linked List
function displayRoute() {
    let choice = document.getElementById("routeChoice").value;
    let selectedRoute = routeLists[choice];

    if (!selectedRoute) {
        return;
    }

    let stops = selectedRoute.display();

    let list = document.getElementById("routeList");
    list.innerHTML = "";

    for (let i = 0; i < stops.length; i++) {
        list.innerHTML += "<li>" + stops[i] + "</li>";
    }
}

// Adds a New Bus Stop
function addStop() {
    let name = document.getElementById("newStop").value.trim();
    let choice = document.getElementById("routeChoice").value;

    if (name == "") {
        alert("Enter a stop name");
        return;
    }

    if (!routeLists[choice]) {
        alert("Select a route first.");
        return;
    }

    routeLists[choice].add(name);

    if (stopTree.search(name) == false) {
        stopTree.insert(name);
    }

    document.getElementById("newStop").value = "";

    displayRoute();
    displayStops();
}

// Searches for a Bus Stop
function searchStop() {
    let name = document.getElementById("searchName").value.trim();
    let result = stopTree.search(name);

    if (name == "") {
        document.getElementById("searchResult").textContent = "Enter a stop name.";
    } else if (result == true) {
        document.getElementById("searchResult").textContent = name + " was found!";
    } else {
        document.getElementById("searchResult").textContent = name + " was not found.";
    }
}

// Displays the Bus Stops
function displayStops() {
    let list = document.getElementById("stopList");

    if (!list) {
        return;
    }

    let stops = stopTree.getAll();
    list.innerHTML = "";

    for (let i = 0; i < stops.length; i++) {
        list.innerHTML += "<li>" + stops[i] + "</li>";
    }
}

// Function That Keeps Count of the Bus That Is Added
function addBus() {
    let number = document.getElementById("busNumber").value.trim();
    let destination = document.getElementById("destination").value.trim();

    if (number == "" || destination == "") {
        alert("Enter bus registration and destination");
        return;
    }

    busQueue.enqueue({
        number: number,
        destination: destination
    });

    document.getElementById("busNumber").value = "";
    document.getElementById("destination").value = "";

    displayBuses();
}

// Displays Buses in the Queue
function displayBuses() {
    let buses = busQueue.display();
    let list = document.getElementById("busList");

    if (!list) {
        return;
    }

    list.innerHTML = "";

    for (let i = 0; i < buses.length; i++) {
        list.innerHTML += "<li>" + buses[i].number + " - " + buses[i].destination + "</li>";
    }
}

// Displays the Bus That Is Departing
function departBus() {
    let bus = busQueue.dequeue();

    if (bus == null) {
        document.getElementById("departureResult").textContent = "No buses waiting.";
    } else {
        document.getElementById("departureResult").textContent =
            bus.number + " has departed for " + bus.destination;
    }

    displayBuses();
}

function sortStops() {
    let stops = bubbleSort(stopTree.getAll());
    let list = document.getElementById("stopList");

    list.innerHTML = "";

    for (let i = 0; i < stops.length; i++) {
        list.innerHTML += "<li>" + stops[i] + "</li>";
    }
}

// Function For the Main Pages of the Application
function showPage(page) {
    let pages = ["home", "routes", "search", "terminal"];

    for (let i = 0; i < pages.length; i++) {
        document.getElementById(pages[i]).classList.add("hidden");
    }

    document.getElementById(page).classList.remove("hidden");
}

// Loads Database Information
loadRoutes();

// Displays Buses in the Queue
if (document.getElementById("busList")) {
    displayBuses();
}
