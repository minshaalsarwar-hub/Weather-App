import { useState, useEffect } from "react";
import TemperatureChart from "./components/TemperatureChart";
import "./App.css";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [favWeather, setFavWeather] = useState([]);

  const apiKey = "926105aba639619379ad89d97aa1cfa6";

  /* ==========================
     SEARCH WEATHER
  ========================== */
  const getWeather = async () => {
    if (!city) return alert("Enter city");

    try {
      const currentRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
      );
      const currentData = await currentRes.json();
      if (currentData.cod !== 200) return alert("City not found");

      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`
      );
      const forecastData = await forecastRes.json();

      const nextTemps = [
        forecastData.list[8].main.temp,
        forecastData.list[16].main.temp
      ];

      setWeather({ ...currentData, nextTemps });
    } catch {
      alert("Error fetching weather");
    }
  };

  /* ==========================
     LOAD FAVORITES FROM DB
  ========================== */
  const loadFavorites = async () => {
    try {
      const res = await fetch("http://localhost:5000/favorites");
      const data = await res.json();
      setFavorites(data);
    } catch {
      console.log("Failed to load favorites");
    }
  };

  useEffect(() => {
    loadFavorites();
  }, []);

  /* ==========================
     ADD CITY (MongoDB)
  ========================== */
  const addCity = async () => {
    if (!weather) return alert("Search city first");

    try {
      const res = await fetch("http://localhost:5000/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cityId: weather.id,
          cityName: weather.name
        })
      });

      const data = await res.json();
      if (!res.ok) return alert(data);

      loadFavorites();
    } catch {
      alert("Error adding city");
    }
  };

  /* ==========================
     REMOVE CITY
  ========================== */
  const removeCity = async (cityId) => {
    try {
      await fetch(`http://localhost:5000/favorites/${cityId}`, {
        method: "DELETE"
      });
      loadFavorites();
    } catch {
      alert("Error removing city");
    }
  };

  /* ==========================
     FETCH WEATHER FOR FAVS
  ========================== */
  useEffect(() => {
    if (favorites.length === 0) {
      setFavWeather([]);
      return;
    }

    Promise.all(
      favorites.map((c) =>
        fetch(
          `https://api.openweathermap.org/data/2.5/weather?id=${c.cityId}&appid=${apiKey}&units=metric`
        ).then((res) => res.json())
      )
    ).then((results) =>
      setFavWeather(results.filter((r) => r.cod === 200))
    );
  }, [favorites]);

  return (
    <div className="app">
      <h1>🌦 Weather App</h1>

      {/* FAVORITES */}
      <div className="fav-container">
        {favWeather.map((w) => (
          <div key={w.id} className="fav-card">
            <button
              className="remove-btn"
              onClick={() => removeCity(w.id)}
            >
              x
            </button>
            <h4>{w.name}</h4>
            <p>{w.main.temp}°C</p>
            <p>{w.weather[0].main}</p>
          </div>
        ))}
      </div>

      {/* SEARCH */}
      <div className="search-box">
        <input
          type="text"
          placeholder="Enter city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button onClick={getWeather}>Search</button>
        <button onClick={addCity}>Add</button>
      </div>

      {/* CURRENT WEATHER */}
      {weather && (
        <div className="current-weather">
          <h2>{weather.name}</h2>
          <p>🌡 {weather.main.temp} °C</p>
          <p>🌥 {weather.weather[0].main}</p>

          <TemperatureChart
            temp={weather.main.temp}
            nextTemps={weather.nextTemps}
            city={weather.name}
          />
        </div>
      )}
    </div>
  );
}

export default App;