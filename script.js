const API_KEY = "6c0d094bd53696917b6173a45bd9b4a7";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locBtn = document.getElementById("locBtn");
const weatherBox = document.getElementById("weather");
const forecastBox = document.getElementById("forecast");
const loading = document.getElementById("loading");
const themeToggle = document.getElementById("themeToggle");

const cityName = document.getElementById("cityName");
const temp = document.getElementById("temp");
const desc = document.getElementById("desc");
const wind = document.getElementById("wind");
const humidity = document.getElementById("humidity");

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (!city) {
    alert("Please enter a city name");
    return;
  }
  getWeatherByCity(city);
});

cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    searchBtn.click();
  }
});

locBtn.addEventListener("click", () => {
  getWeatherByLocation();
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", document.body.classList.contains("dark"));
});

window.addEventListener("load", () => {
  const savedCity = localStorage.getItem("lastCity");
  const savedTheme = localStorage.getItem("theme");

  if (savedTheme === "true") {
    document.body.classList.add("dark");
  }

  if (savedCity) {
    cityInput.value = savedCity;
    getWeatherByCity(savedCity);
  }
});

function showLoading() {
  loading.classList.remove("hidden");
  weatherBox.classList.add("hidden");
  forecastBox.innerHTML = "";
}

function hideLoading() {
  loading.classList.add("hidden");
  weatherBox.classList.remove("hidden");
}


async function getWeatherByCity(city) {
  try {
    showLoading();

    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );

    if (!res.ok) {
      throw new Error("City not found");
    }

    const data = await res.json();
    updateWeatherUI(data);
    localStorage.setItem("lastCity", city);

    get5DayForecast(data.name);
  } catch (error) {
    hideLoading();
    alert("❌ City not found or API issue. Try again.");
  }
}

async function getWeatherByLocation() {
  if (!navigator.geolocation) {
    alert("Geolocation is not supported in your browser");
    return;
  }

  showLoading();

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      try {
        const { latitude, longitude } = position.coords;

        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
        );

        const data = await res.json();
        updateWeatherUI(data);
        localStorage.setItem("lastCity", data.name);

        get5DayForecast(data.name);
      } catch (error) {
        hideLoading();
        alert("❌ Unable to fetch location weather.");
      }
    },
    () => {
      hideLoading();
      alert("❌ Location permission denied.");
    }
  );
}

async function get5DayForecast(city) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
    );

    const data = await res.json();
    forecastBox.innerHTML = "";

    const dailyData = data.list.filter((item, index) => index % 8 === 0).slice(0, 5);

    dailyData.forEach((day) => {
      const date = new Date(day.dt_txt).toLocaleDateString("en-US", {
        weekday: "short",
        day: "numeric",
        month: "short",
      });

      const div = document.createElement("div");
      div.className = "forecast-card";
      div.innerHTML = `
        <h4>${date}</h4>
        <p>${Math.round(day.main.temp)}°C</p>
        <small>${day.weather[0].description}</small>
      `;

      forecastBox.appendChild(div);
    });
  } catch (error) {
    console.error(error);
  } finally {
    hideLoading();
  }
}

function updateWeatherUI(data) {
  cityName.innerText = data.name;
  temp.innerText = Math.round(data.main.temp);
  desc.innerText = data.weather[0].description;
  wind.innerText = data.wind.speed;
  humidity.innerText = data.main.humidity;
}