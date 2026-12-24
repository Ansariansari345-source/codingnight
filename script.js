
// ===============================
// AQUAGUARD - SMART WATER MANAGEMENT
// ===============================

// Sample Reports
var reports = [
    {
        id: 1,
        title: "Water Leakage",
        area: "Saddar, Karachi",
        status: "New",
        description: "Water is leaking from a main pipeline.",
        lat: 24.8607,
        lng: 67.0011
    },
    {
        id: 2,
        title: "Flooded Street",
        area: "Gulshan-e-Iqbal, Karachi",
        status: "In Progress",
        description: "Street is flooded due to water overflow.",
        lat: 24.9263,
        lng: 67.0820
    },
    {
        id: 3,
        title: "Water Shortage",
        area: "Clifton, Karachi",
        status: "Fixed",
        description: "Water supply problem in the area.",
        lat: 24.8138,
        lng: 67.0305
    }
];

var map;
var markers = [];
var currentLocationMarker = null;
var queueCounter = 0;


// ===============================
// INITIALIZE MAP
// ===============================

function initializeMap() {

    var mapElement = document.getElementById("reportsMap");

    if (!mapElement) {
        console.error("Map container not found!");
        return;
    }

    if (typeof L === "undefined") {
        mapElement.innerHTML =
            "Map library load nahi hui. Internet connection check karo.";
        console.error("Leaflet library is missing.");
        return;
    }

    map = L.map("reportsMap").setView(
        [24.8607, 67.0011],
        11
    );

    // Map tiles - no API key required
    L.tileLayer(
        "https://tile.openstreetmap.de/{z}/{x}/{y}.png",
        {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 19
        }
    ).addTo(map);

    map.on("tileerror", function() {
        console.error("Map tiles load nahi ho rahe. Network/provider issue ho sakta hai.");
    });

    showReports("All");

    // Fix map sizing after page layout
    setTimeout(function() {
        map.invalidateSize();
    }, 300);
}


// ===============================
// MARKER COLOR
// ===============================

function getMarkerColor(status) {

    if (status === "New") {
        return "#1677ed";
    }

    if (status === "In Progress") {
        return "#ff8a45";
    }

    return "#20b879";
}


// ===============================
// CREATE MAP MARKERS
// ===============================

function createMarker(report) {

    var marker = L.circleMarker(
        [report.lat, report.lng],
        {
            radius: 10,
            fillColor: getMarkerColor(report.status),
            color: "#ffffff",
            weight: 2,
            opacity: 1,
            fillOpacity: 1
        }
    ).addTo(map);

    marker.bindPopup(
        "<h3>" + report.title + "</h3>" +
        "<p><b>Area:</b> " + report.area + "</p>" +
        "<p><b>Status:</b> " + report.status + "</p>" +
        "<p>" + report.description + "</p>"
    );

    markers.push(marker);
}


// ===============================
// SHOW REPORTS
// ===============================

function showReports(status) {

    if (!map) {
        return;
    }

    markers.forEach(function(marker) {
        map.removeLayer(marker);
    });

    markers = [];

    var filteredReports = reports.filter(function(report) {

        return status === "All" || report.status === status;

    });

    filteredReports.forEach(function(report) {
        createMarker(report);
    });

    showReportsList(status);
}


// ===============================
// SHOW REPORT CARDS
// ===============================

function showReportsList(status) {

    var reportsList = document.getElementById("reportsList");

    if (!reportsList) {
        return;
    }

    var filteredReports = reports.filter(function(report) {

        return status === "All" || report.status === status;

    });

    reportsList.innerHTML = "";

    filteredReports.forEach(function(report) {

        var card = document.createElement("div");

        card.className = "report-card";

        card.innerHTML =
            "<h3>" + report.title + "</h3>" +
            "<p><b>Area:</b> " + report.area + "</p>" +
            "<p><b>Description:</b> " + report.description + "</p>" +
            "<p><b>Status:</b> " + report.status + "</p>";

        reportsList.appendChild(card);

    });
}


// ===============================
// MAP FILTER BUTTONS
// ===============================

var filterButtons = document.querySelectorAll(
    ".map-filters button"
);

filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        var selectedStatus = button.getAttribute("data-status");

        showReports(selectedStatus);

    });

});


// ===============================
// GET USER LOCATION
// ===============================

var locationBtn = document.getElementById("locationBtn");

if (locationBtn) {

    locationBtn.addEventListener("click", function() {

        var locationStatus = document.getElementById("locationStatus");

        if (!navigator.geolocation) {

            locationStatus.textContent =
                "Your browser does not support location.";

            return;
        }

        locationStatus.textContent = "Getting your location...";

        navigator.geolocation.getCurrentPosition(

            function(position) {

                var latitude = position.coords.latitude;
                var longitude = position.coords.longitude;

                document.getElementById("latitude").value = latitude;
                document.getElementById("longitude").value = longitude;

                locationStatus.textContent =
                    "Location selected successfully!";

                if (currentLocationMarker) {
                    map.removeLayer(currentLocationMarker);
                }

                currentLocationMarker = L.marker(
                    [latitude, longitude]
                ).addTo(map);

                currentLocationMarker.bindPopup(
                    "Your Current Location"
                ).openPopup();

                map.setView([latitude, longitude], 15);

            },

            function(error) {

                locationStatus.textContent =
                    "Location permission denied or unavailable.";

                console.error(error);

            }

        );

    });

}


// ===============================
// COMPLAINT FORM
// ===============================

var complaintForm = document.getElementById("complaintForm");

if (complaintForm) {

    complaintForm.addEventListener("submit", function(event) {

        event.preventDefault();

        var name = document.getElementById("userName").value;
        var phone = document.getElementById("userPhone").value;
        var problem = document.getElementById("problemType").value;
        var area = document.getElementById("userArea").value;
        var description = document.getElementById("description").value;

        var latitude = document.getElementById("latitude").value;
        var longitude = document.getElementById("longitude").value;

        var photo = document.getElementById("problemPhoto").files[0];

        var message =
            "AquaGuard Water Problem Report\n\n" +
            "Name: " + name + "\n" +
            "Phone: " + phone + "\n" +
            "Problem: " + problem + "\n" +
            "Area: " + area + "\n" +
            "Description: " + description + "\n" +
            "Photo selected: " + (photo ? photo.name : "No") + "\n";

        if (latitude && longitude) {

            message +=
                "Location: https://www.google.com/maps?q=" +
                latitude + "," + longitude;

        }

        var whatsappURL =
            "https://wa.me/?text=" + encodeURIComponent(message);

        window.open(whatsappURL, "_blank");

    });

}


// ===============================
// TANKER FORM
// ===============================

var tankerForm = document.getElementById("tankerForm");

if (tankerForm) {

    tankerForm.addEventListener("submit", function(event) {

        event.preventDefault();

        var name = document.getElementById("tankerName").value;
        var phone = document.getElementById("tankerPhone").value;
        var area = document.getElementById("tankerArea").value;
        var quantity = document.getElementById("waterQuantity").value;

        queueCounter++;

        document.getElementById("queuePosition").textContent =
            queueCounter;

        document.getElementById("queueMessage").textContent =
            "Your demo tanker request has been submitted.";

        var message =
            "AquaGuard Water Tanker Request\n\n" +
            "Name: " + name + "\n" +
            "Phone: " + phone + "\n" +
            "Area: " + area + "\n" +
            "Quantity: " + quantity + "\n" +
            "Demo Queue Position: " + queueCounter;

        var whatsappURL =
            "https://wa.me/?text=" + encodeURIComponent(message);

        window.open(whatsappURL, "_blank");

    });

}


// ===============================
// START PROJECT
// ===============================

initializeMap();
