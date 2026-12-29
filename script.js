
// ==========================================
// WEATHERLY 2.0
// Developed by Safayet Sajid
// Weather data provided by Open-Meteo
// ==========================================

// HTML Elements
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const themeToggle = document.getElementById("themeToggle");

const cityName = document.getElementById("cityName");
const currentDate = document.getElementById("currentDate");
const temperature = document.getElementById("temperature");
const weatherDescription = document.getElementById("weatherDescription");
const weatherIcon = document.getElementById("weatherIcon");
const feelsLike = document.getElementById("feelsLike");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const pressure = document.getElementById("pressure");
const visibility = document.getElementById("visibility");

const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");

const uvIndex = document.getElementById("uvIndex");
const uvDescription = document.getElementById("uvDescription");
const uvProgress = document.getElementById("uvProgress");
const dailyUV = document.getElementById("dailyUV");

const aqiValue = document.getElementById("aqiValue");
const aqiDescription = document.getElementById("aqiDescription");
const pm25 = document.getElementById("pm25");
const pm10 = document.getElementById("pm10");
const euAqi = document.getElementById("euAqi");

const forecastContainer = document.getElementById("forecastContainer");
const errorMessage = document.getElementById("errorMessage");

// ==========================================
// THEME MANAGEMENT
// ==========================================

function applyTheme(theme) {
    document.body.classList.toggle("light-theme", theme === "light");

    if (themeToggle) {
        themeToggle.textContent =
            theme === "light" ? "☀️" : "🌙";

        themeToggle.setAttribute(
            "aria-label",
            theme === "light" ? "Switch to dark mode" : "Switch to light mode"
        );
    }
}

const savedTheme = localStorage.getItem("weatherly-theme") || "dark";
applyTheme(savedTheme);

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const newTheme = document.body.classList.contains("light-theme")
            ? "dark"
            : "light";

        localStorage.setItem("weatherly-theme", newTheme);
        applyTheme(newTheme);
    });
}

// ==========================================
// WEATHER INFORMATION
// ==========================================

function getWeatherInfo(code, isDay = 1) {
    const weatherTypes = {
        0: ["Clear Sky", "☀️", "weather-clear"],
        1: ["Mainly Clear", "🌤️", "weather-clear"],
        2: ["Partly Cloudy", "⛅", "weather-cloudy"],
        3: ["Overcast", "☁️", "weather-cloudy"],
        45: ["Foggy", "🌫️", "weather-cloudy"],
        48: ["Depositing Rime Fog", "🌫️", "weather-cloudy"],
        51: ["Light Drizzle", "🌦️", "weather-rainy"],
        53: ["Moderate Drizzle", "🌦️", "weather-rainy"],
        55: ["Dense Drizzle", "🌧️", "weather-rainy"],
        56: ["Freezing Drizzle", "🌧️", "weather-rainy"],
        57: ["Dense Freezing Drizzle", "🌧️", "weather-rainy"],
        61: ["Slight Rain", "🌧️", "weather-rainy"],
        63: ["Moderate Rain", "🌧️", "weather-rainy"],
        65: ["Heavy Rain", "🌧️", "weather-rainy"],
        66: ["Freezing Rain", "🌧️", "weather-rainy"],
        67: ["Heavy Freezing Rain", "🌧️", "weather-rainy"],
        71: ["Slight Snow", "🌨️", "weather-snowy"],
        73: ["Moderate Snow", "❄️", "weather-snowy"],
        75: ["Heavy Snow", "❄️", "weather-snowy"],
        77: ["Snow Grains", "❄️", "weather-snowy"],
        80: ["Slight Rain Showers", "🌦️", "weather-rainy"],
        81: ["Moderate Rain Showers", "🌧️", "weather-rainy"],
        82: ["Violent Rain Showers", "⛈️", "weather-rainy"],
        85: ["Snow Showers", "🌨️", "weather-snowy"],
        86: ["Heavy Snow Showers", "❄️", "weather-snowy"],
        95: ["Thunderstorm", "⛈️", "weather-rainy"],
        96: ["Thunderstorm with Hail", "⛈️", "weather-rainy"],
        99: ["Heavy Thunderstorm with Hail", "⛈️", "weather-rainy"]
    };

    const info = weatherTypes[code] || [
        "Unknown Weather",
        "🌡️",
        "weather-clear"
    ];

    return {
        description: info[0],
        icon: code === 0 && !isDay ? "🌙" : info[1],
        background: code === 0 && !isDay ? "weather-night" : info[2]
    };
}

// ==========================================
// DYNAMIC BACKGROUND
// ==========================================

function updateBackground(weatherCode, isDay) {
    const info = getWeatherInfo(weatherCode, isDay);

    const backgroundClasses = [
        "weather-clear",
        "weather-cloudy",
        "weather-rainy",
        "weather-snowy",
        "weather-night"
    ];

    document.body.classList.remove(...backgroundClasses);
    document.body.classList.add(info.background);
}

// ==========================================
// LOADING INDICATOR
// ==========================================

function showLoading(isLoading) {
    if (searchBtn) {
        searchBtn.disabled = isLoading;
        searchBtn.textContent = isLoading ? "Loading..." : "Search";
    }

    if (locationBtn) {
        locationBtn.disabled = isLoading;
    }
}

// ==========================================
// DATE AND TIME FORMATTING
// ==========================================

function formatTime(dateTime) {
    if (!dateTime) return "--";

    const date = new Date(dateTime);

    return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

// ==========================================
// FETCH WEATHER DATA
// ==========================================

async function getWeatherData(latitude, longitude) {
    const url = new URL("https://api.open-meteo.com/v1/forecast");

    url.search = new URLSearchParams({
        latitude,
        longitude,
        current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "weather_code",
            "is_day",
            "wind_speed_10m",
            "pressure_msl",
            "uv_index"
        ].join(","),
        hourly: "visibility",
        daily: [
            "weather_code",
            "temperature_2m_max",
            "temperature_2m_min",
            "sunrise",
            "sunset",
            "uv_index_max"
        ].join(","),
        timezone: "auto",
        forecast_days: "7"
    });

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Weather API request failed.");
    }

    return await response.json();
}

// ==========================================
// FETCH AIR QUALITY DATA
// ==========================================

async function getAirQuality(latitude, longitude) {
    const url = new URL("https://air-quality-api.open-meteo.com/v1/air-quality");

    url.search = new URLSearchParams({
        latitude,
        longitude,
        current: "us_aqi,european_aqi,pm2_5,pm10",
        timezone: "auto"
    });

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Air Quality API request failed.");
    }

    return await response.json();
}

// ==========================================
// DISPLAY CURRENT WEATHER
// ==========================================

function displayCurrentWeather(data, location) {
    const current = data.current;
    const info = getWeatherInfo(
        current.weather_code,
        current.is_day
    );

    cityName.textContent = location;
    currentDate.textContent = new Date().toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        }
    );

    temperature.textContent =
        `${Math.round(current.temperature_2m)}°C`;

    weatherDescription.textContent = info.description;
    weatherIcon.textContent = info.icon;

    feelsLike.textContent =
        `${Math.round(current.apparent_temperature)}°C`;

    humidity.textContent =
        `${current.relative_humidity_2m}%`;

    windSpeed.textContent =
        `${current.wind_speed_10m} km/h`;

    pressure.textContent =
        `${Math.round(current.pressure_msl)} hPa`;

    // Find visibility measurement closest to current time
    const hourly = data.hourly;
    const currentTime = new Date(current.time).getTime();

    let closestIndex = 0;
    let smallestDifference = Infinity;

    hourly.time.forEach((time, index) => {
        const difference = Math.abs(
            new Date(time).getTime() - currentTime
        );

        if (difference < smallestDifference) {
            smallestDifference = difference;
            closestIndex = index;
        }
    });

    const visibilityValue = hourly.visibility[closestIndex];

    visibility.textContent = visibilityValue != null
        ? `${(visibilityValue / 1000).toFixed(1)} km`
        : "N/A";

    updateBackground(current.weather_code, current.is_day);
}

// ==========================================
// DISPLAY SUNRISE AND SUNSET
// ==========================================

function displaySunData(data) {
    sunrise.textContent = formatTime(data.daily.sunrise[0]);
    sunset.textContent = formatTime(data.daily.sunset[0]);
}

// ==========================================
// UV INDEX
// ==========================================

function displayUV(data) {
    const currentUV = data.current.uv_index;
    const maximumUV = data.daily.uv_index_max[0];

    uvIndex.textContent = currentUV.toFixed(1);
    dailyUV.textContent = maximumUV.toFixed(1);

    let description = "Low";

    if (currentUV >= 11) {
        description = "Extreme";
    } else if (currentUV >= 8) {
        description = "Very High";
    } else if (currentUV >= 6) {
        description = "High";
    } else if (currentUV >= 3) {
        description = "Moderate";
    }

    uvDescription.textContent = description;

    if (uvProgress) {
        const percentage = Math.min((currentUV / 11) * 100, 100);
        uvProgress.style.width = `${percentage}%`;
    }
}

// ==========================================
// AIR QUALITY INDEX
// ==========================================

function getAQIDescription(aqi) {
    if (aqi <= 50) return "Good";
    if (aqi <= 100) return "Moderate";
    if (aqi <= 150) return "Unhealthy for Sensitive Groups";
    if (aqi <= 200) return "Unhealthy";
    if (aqi <= 300) return "Very Unhealthy";
    return "Hazardous";
}

function displayAirQuality(data) {
    const air = data.current;

    const aqi = air.us_aqi;

    aqiValue.textContent = aqi != null
        ? Math.round(aqi)
        : "N/A";

    aqiDescription.textContent = aqi != null
        ? getAQIDescription(aqi)
        : "Unavailable";

    pm25.textContent = air.pm2_5 != null
        ? `${air.pm2_5.toFixed(1)} µg/m³`
        : "N/A";

    pm10.textContent = air.pm10 != null
        ? `${air.pm10.toFixed(1)} µg/m³`
        : "N/A";

    euAqi.textContent = air.european_aqi != null
        ? Math.round(air.european_aqi)
        : "N/A";
}

// ==========================================
// 7-DAY FORECAST
// ==========================================

function displayForecast(data) {
    forecastContainer.innerHTML = "";

    const daily = data.daily;

    daily.time.forEach((date, index) => {
        const info = getWeatherInfo(daily.weather_code[index]);

        const dayName = new Date(date).toLocaleDateString(
            "en-US",
            { weekday: "short" }
        );

        const maxTemp = Math.round(
            daily.temperature_2m_max[index]
        );

        const minTemp = Math.round(
            daily.temperature_2m_min[index]
        );

        const forecastCard = document.createElement("div");
        forecastCard.className = "forecast-card";

        forecastCard.innerHTML = `
            <p class="forecast-day">${dayName}</p>
            <div class="forecast-icon">${info.icon}</div>
            <p class="forecast-description">${info.description}</p>
            <p class="forecast-temperature">
                <span>${maxTemp}°</span>
                <span>${minTemp}°</span>
            </p>
        `;

        forecastContainer.appendChild(forecastCard);
    });
}

// ==========================================
// LOAD WEATHER
// ==========================================

async function loadWeather(latitude, longitude, location) {
    try {
        showLoading(true);
        errorMessage.textContent = "";

        // Fetch weather and air quality independently
        const [weatherResult, airResult] =
            await Promise.allSettled([
                getWeatherData(latitude, longitude),
                getAirQuality(latitude, longitude)
            ]);

        // Main weather data is required
        if (weatherResult.status === "rejected") {
            throw weatherResult.reason;
        }

        const weatherData = weatherResult.value;

        // Display weather information
        displayCurrentWeather(weatherData, location);
        displaySunData(weatherData);
        displayUV(weatherData);
        displayForecast(weatherData);

        // Air quality is optional
        if (airResult.status === "fulfilled") {
            displayAirQuality(airResult.value);
        } else {
            console.error("Air Quality unavailable:", airResult.reason);

            aqiValue.textContent = "N/A";
            aqiDescription.textContent = "Temporarily unavailable";
            pm25.textContent = "N/A";
            pm10.textContent = "N/A";
            euAqi.textContent = "N/A";
        }

    } catch (error) {
        console.error("Weather loading error:", error);

        errorMessage.textContent =
            "Unable to load weather data. Please try again.";
    } finally {
        showLoading(false);
    }
}

// ==========================================
// SEARCH CITY
// ==========================================

async function searchCity(city) {
    if (!city || !city.trim()) {
        errorMessage.textContent = "Please enter a city name.";
        return;
    }

    try {
        showLoading(true);
        errorMessage.textContent = "";

        const url = new URL(
            "https://geocoding-api.open-meteo.com/v1/search"
        );

        url.search = new URLSearchParams({
            name: city.trim(),
            count: "1",
            language: "en",
            format: "json"
        });

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Location search failed.");
        }

        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            throw new Error("City not found. Try another city.");
        }

        const result = data.results[0];

        const location = [
            result.name,
            result.admin1,
            result.country
        ].filter(Boolean).filter(
            (value, index, array) => array.indexOf(value) === index
        ).join(", ");

        await loadWeather(
            result.latitude,
            result.longitude,
            location
        );

    } catch (error) {
        console.error("City search error:", error);
        errorMessage.textContent = error.message;
    } finally {
        showLoading(false);
    }
}

// ==========================================
// SEARCH FORM EVENT
// ==========================================

if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        searchCity(cityInput.value);
    });
}

// ==========================================
// CURRENT LOCATION
// ==========================================

if (locationBtn) {
    locationBtn.addEventListener("click", () => {
        if (!navigator.geolocation) {
            errorMessage.textContent =
                "Geolocation is not supported by your browser.";
            return;
        }

        showLoading(true);
        errorMessage.textContent = "";

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                await loadWeather(
                    latitude,
                    longitude,
                    "Your Current Location"
                );
            },
            (error) => {
                console.error("Location error:", error);

                errorMessage.textContent =
                    "Unable to access your location. Please allow location permission.";

                showLoading(false);
            }
        );
    });
}

// ==========================================
// INITIAL WEATHER
// ==========================================

// Default location: Dhaka, Bangladesh
loadWeather(
    23.8103,
    90.4125,
    "Dhaka, Bangladesh"
);
