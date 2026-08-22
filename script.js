// ========================================
// HTML ELEMENTS
// ========================================

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");

const city = document.getElementById("city");
const country = document.getElementById("country");

const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const pressure = document.getElementById("pressure");
const visibility = document.getElementById("visibility");

const locationBtn = document.getElementById("locationBtn");

const hourlyForecast = document.getElementById("hourly");
const dailyForecast = document.getElementById("daily");

const weatherIcon = document.getElementById("weatherIcon");


// ========================================
// SEARCH BUTTON
// ========================================

searchBtn.addEventListener("click", function () {

    const cityName = cityInput.value.trim();

    if (cityName === "") {
        alert("Please enter a city name.");
        return;
    }

    searchCity(cityName);
});


// ========================================
// ENTER KEY
// ========================================

cityInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {
        searchBtn.click();
    }

});


// ========================================
// SEARCH CITY
// ========================================

async function searchCity(cityName) {

    try {

        condition.textContent = "Loading...";
        searchBtn.disabled = true;

        const locationURL =
            `https://geocoding-api.open-meteo.com/v1/search?` +
            `name=${encodeURIComponent(cityName)}` +
            `&count=1` +
            `&language=en` +
            `&format=json`;

        const response = await fetch(locationURL);

        if (!response.ok) {
            throw new Error("Location API error");
        }

        const data = await response.json();

        if (!data.results || data.results.length === 0) {

            alert("City not found.");

            condition.textContent = "Search a city";

            return;
        }

        const result = data.results[0];

        city.textContent = result.name;

        country.textContent =
            result.country || "";

        await getWeather(
            result.latitude,
            result.longitude
        );

    }

    catch (error) {

        console.error("Search error:", error);

        condition.textContent = "Unable to load";

        alert(
            "Weather data load nahi ho raha."
        );

    }

    finally {

        searchBtn.disabled = false;

    }

}


// ========================================
// GET WEATHER
// ========================================

async function getWeather(latitude, longitude) {

    try {

        condition.textContent = "Loading...";

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?` +
            `latitude=${latitude}` +
            `&longitude=${longitude}` +
            `&current=` +
            `temperature_2m,` +
            `relative_humidity_2m,` +
            `apparent_temperature,` +
            `precipitation,` +
            `weather_code,` +
            `wind_speed_10m,` +
            `surface_pressure,` +
            `visibility` +
            `&hourly=` +
            `temperature_2m,` +
            `precipitation_probability,` +
            `weather_code` +
            `&daily=` +
            `weather_code,` +
            `temperature_2m_max,` +
            `temperature_2m_min,` +
            `precipitation_probability_max` +
            `&forecast_days=5` +
            `&timezone=auto`;

        const response = await fetch(weatherURL);

        if (!response.ok) {
            throw new Error("Weather API error");
        }

        const data = await response.json();

        console.log("Weather Data:", data);

        if (!data.current) {
            throw new Error("Current weather data missing");
        }

        updateCurrentWeather(data);
        updateHourlyForecast(data);
        updateDailyForecast(data);

    }

    catch (error) {

        console.error("Weather error:", error);

        condition.textContent =
            "Weather unavailable";

        alert(
            "Weather information load nahi ho rahi."
        );

    }

}


// ========================================
// CURRENT WEATHER
// ========================================

function updateCurrentWeather(data) {

    const current = data.current;

    // Temperature

    if (current.temperature_2m != null) {

        temperature.textContent =
            Math.round(current.temperature_2m) + "°";

    }


    // Feels Like

    if (current.apparent_temperature != null) {

        feelsLike.textContent =
            Math.round(
                current.apparent_temperature
            ) + "°C";

    }


    // Humidity

    if (current.relative_humidity_2m != null) {

        humidity.textContent =
            current.relative_humidity_2m + "%";

    }


    // Wind

    if (current.wind_speed_10m != null) {

        wind.textContent =
            Math.round(
                current.wind_speed_10m
            ) + " km/h";

    }


    // Pressure

    if (current.surface_pressure != null) {

        pressure.textContent =
            Math.round(
                current.surface_pressure
            ) + " hPa";

    }


    // Visibility

    if (current.visibility != null) {

        visibility.textContent =
            Math.round(
                current.visibility / 1000
            ) + " km";

    }


    // Weather Condition

    const weather =
        getWeatherCondition(
            current.weather_code
        );

    condition.textContent =
        weather.text;


    // Weather Icon

    if (weatherIcon) {

        weatherIcon.textContent =
            weather.icon;

    }

}


// ========================================
// HOURLY FORECAST
// ========================================

function updateHourlyForecast(data) {

    hourlyForecast.innerHTML = "";

    if (
        !data.hourly ||
        !data.hourly.time
    ) {
        return;
    }

    const times =
        data.hourly.time;

    const temperatures =
        data.hourly.temperature_2m || [];

    const rainProbability =
        data.hourly.precipitation_probability || [];

    const weatherCodes =
        data.hourly.weather_code || [];


    /*
        Open-Meteo with timezone=auto
        returns local-time strings.

        We compare the date strings instead of
        converting them through JavaScript Date,
        which avoids unnecessary timezone shifting.
    */

    const currentTime =
        data.current?.time || times[0];


    let startIndex =
        times.findIndex(
            time => time >= currentTime
        );


    if (startIndex === -1) {
        startIndex = 0;
    }


    // Next 8 hours

    const endIndex =
        Math.min(
            startIndex + 8,
            times.length
        );


    for (
        let i = startIndex;
        i < endIndex;
        i++
    ) {

        const timeString =
            times[i];

        const hour =
            formatTime(timeString);


        const weather =
            getWeatherCondition(
                weatherCodes[i]
            );


        const card =
            document.createElement("div");


        card.className =
            "hour-card";


        card.innerHTML = `

            <p>
                ${hour}
            </p>

            <span>
                ${weather.icon}
            </span>

            <h3>
                ${Math.round(
                    temperatures[i] ?? 0
                )}°
            </h3>

            <small>
                🌧️
                ${rainProbability[i] ?? 0}%
            </small>

        `;


        hourlyForecast.appendChild(card);

    }

}


// ========================================
// FORMAT TIME
// ========================================

function formatTime(timeString) {

    if (!timeString) {
        return "--";
    }

    const parts =
        timeString.split("T");

    if (parts.length < 2) {
        return timeString;
    }

    let time =
        parts[1];

    const [hours, minutes] =
        time.split(":");


    let hour =
        parseInt(hours, 10);


    const period =
        hour >= 12 ? "PM" : "AM";


    hour =
        hour % 12 || 12;


    return `${hour}:${minutes} ${period}`;

}


// ========================================
// 5 DAY FORECAST
// ========================================

function updateDailyForecast(data) {

    dailyForecast.innerHTML = "";

    if (
        !data.daily ||
        !data.daily.time
    ) {
        return;
    }


    const dates =
        data.daily.time;

    const maxTemps =
        data.daily.temperature_2m_max || [];

    const minTemps =
        data.daily.temperature_2m_min || [];

    const rainProbability =
        data.daily.precipitation_probability_max || [];

    const weatherCodes =
        data.daily.weather_code || [];


    const days =
        Math.min(
            5,
            dates.length
        );


    for (
        let i = 0;
        i < days;
        i++
    ) {

        const day =
            getDayName(
                dates[i]
            );


        const weather =
            getWeatherCondition(
                weatherCodes[i]
            );


        const card =
            document.createElement("div");


        card.className =
            "day-card";


        card.innerHTML = `

            <div>

                <strong>
                    ${day}
                </strong>

                <small>
                    ${dates[i]}
                </small>

            </div>

            <span>
                ${weather.icon}
            </span>

            <div>
                ${weather.text}
            </div>

            <div>

                <strong>
                    ${Math.round(
                        maxTemps[i] ?? 0
                    )}°
                </strong>

                /

                ${Math.round(
                    minTemps[i] ?? 0
                )}°

            </div>

            <div>
                🌧️
                ${rainProbability[i] ?? 0}%
            </div>

        `;


        dailyForecast.appendChild(card);

    }

}


// ========================================
// GET DAY NAME
// ========================================

function getDayName(dateString) {

    if (!dateString) {
        return "--";
    }

    const date =
        new Date(
            `${dateString}T12:00:00`
        );


    return date.toLocaleDateString(
        "en-IN",
        {
            weekday: "short"
        }
    );

}


// ========================================
// WEATHER CONDITION
// ========================================

function getWeatherCondition(code) {

    if (code === 0) {

        return {
            text: "Clear Sky",
            icon: "☀️"
        };

    }


    if (
        code === 1
    ) {

        return {
            text: "Mainly Clear",
            icon: "🌤️"
        };

    }


    if (
        code === 2
    ) {

        return {
            text: "Partly Cloudy",
            icon: "⛅"
        };

    }


    if (code === 3) {

        return {
            text: "Overcast",
            icon: "☁️"
        };

    }


    if (
        code === 45 ||
        code === 48
    ) {

        return {
            text: "Foggy",
            icon: "🌫️"
        };

    }


    // Drizzle

    if (
        code >= 51 &&
        code <= 57
    ) {

        return {
            text: "Drizzle",
            icon: "🌦️"
        };

    }


    // Rain

    if (
        code >= 61 &&
        code <= 67
    ) {

        return {
            text: "Rainy",
            icon: "🌧️"
        };

    }


    // Snow

    if (
        code >= 71 &&
        code <= 77
    ) {

        return {
            text: "Snowy",
            icon: "❄️"
        };

    }


    // Rain showers

    if (
        code >= 80 &&
        code <= 82
    ) {

        return {
            text: "Rain Showers",
            icon: "🌦️"
        };

    }


    // Snow showers

    if (
        code === 85 ||
        code === 86
    ) {

        return {
            text: "Snow Showers",
            icon: "🌨️"
        };

    }


    // Thunderstorm

    if (
        code >= 95
    ) {

        return {
            text: "Thunderstorm",
            icon: "⛈️"
        };

    }


    return {
        text: "Unknown",
        icon: "🌤️"
    };

}


// ========================================
// MY LOCATION
// ========================================

locationBtn.addEventListener(
    "click",
    getMyLocation
);


function getMyLocation() {

    if (!navigator.geolocation) {

        alert(
            "Your browser does not support location."
        );

        return;
    }


    locationBtn.disabled = true;

    locationBtn.textContent =
        "📍 Getting Location...";


    navigator.geolocation.getCurrentPosition(

        async function (position) {

            const latitude =
                position.coords.latitude;

            const longitude =
                position.coords.longitude;


            city.textContent =
                "My Location";

            country.textContent =
                "";


            try {

                await getWeather(
                    latitude,
                    longitude
                );

                locationBtn.textContent =
                    "📍 My Location";

            }

            catch (error) {

                console.error(error);

                locationBtn.textContent =
                    "📍 My Location";

            }

            finally {

                locationBtn.disabled = false;

            }

        },


        function (error) {

            console.error(
                "Location error:",
                error
            );


            locationBtn.disabled = false;

            locationBtn.textContent =
                "📍 My Location";


            if (error.code === 1) {

                alert(
                    "Location permission denied."
                );

            }

            else if (error.code === 2) {

                alert(
                    "Location unavailable."
                );

            }

            else if (error.code === 3) {

                alert(
                    "Location request timeout."
                );

            }

            else {

                alert(
                    "Unable to get your location."
                );

            }

        },


        {
            enableHighAccuracy: true,
            timeout: 20000,
            maximumAge: 0
        }

    );

}