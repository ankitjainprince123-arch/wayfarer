/* ==========================================================================
   WAYFARER — Live Weather Integration (Open-Meteo Public API)
   ========================================================================== */

window.WayfarerWeather = (() => {
  const WMO_CODES = {
    0: 'Clear Sky',
    1: 'Mainly Clear',
    2: 'Partly Cloudy',
    3: 'Overcast',
    45: 'Foggy',
    48: 'Rime Fog',
    51: 'Light Drizzle',
    53: 'Moderate Drizzle',
    61: 'Light Rain',
    63: 'Moderate Rain',
    65: 'Heavy Rain',
    71: 'Light Snow',
    80: 'Rain Showers',
    95: 'Thunderstorm'
  };

  function getConditionLabel(code) {
    return WMO_CODES[code] || 'Fair Weather';
  }

  async function fetchForecast(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Weather service unavailable');
    return res.json();
  }

  async function loadHeroWeather() {
    const pill = document.getElementById('hero-weather-pill');
    if (!pill) return;

    try {
      const data = await fetchForecast(26.9124, 75.7873); // Jaipur
      const temp = Math.round(data.current.temperature_2m);
      const cond = getConditionLabel(data.current.weather_code);
      pill.innerHTML = `
        <i data-lucide="sun" style="width:16px;height:16px;color:var(--green-primary);"></i>
        <span><strong>${temp}°C</strong> · ${WayfarerApp.escapeHtml(cond)}</span>
      `;
      WayfarerApp.refreshIcons();
    } catch (e) {
      pill.innerHTML = `<span>Weather unavailable</span>`;
    }
  }

  async function loadWeatherForCoords(lat, lon, label, containerId = 'weather-widget-body') {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `<p class="text-muted">Loading live weather for ${WayfarerApp.escapeHtml(label)}...</p>`;

    try {
      const data = await fetchForecast(lat, lon);
      const cur = data.current;
      const daily = data.daily;

      const forecastHtml = daily.time
        .map((dateStr, i) => {
          const dayName = new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' });
          const maxT = Math.round(daily.temperature_2m_max[i]);
          const minT = Math.round(daily.temperature_2m_min[i]);
          return `
            <div class="weather-forecast-day">
              <div style="font-weight:600;margin-bottom:4px;">${dayName}</div>
              <div style="color:var(--text-primary);font-weight:500;">${maxT}° / ${minT}°</div>
              <div style="font-size:0.72rem;color:var(--text-secondary);margin-top:2px;">${WayfarerApp.escapeHtml(getConditionLabel(daily.weather_code[i]))}</div>
            </div>
          `;
        })
        .join('');

      container.innerHTML = `
        <div class="weather-main">
          <div>
            <span class="badge badge-green mb-1">Live Open-Meteo Data</span>
            <h3 style="font-family:var(--font-serif);font-size:1.4rem;">${WayfarerApp.escapeHtml(label)}</h3>
            <p class="text-muted" style="font-size:0.9rem;">${WayfarerApp.escapeHtml(getConditionLabel(cur.weather_code))}</p>
          </div>
          <div class="weather-temp">${Math.round(cur.temperature_2m)}°C</div>
        </div>
        <div class="weather-metrics">
          <div>
            <span class="ride-detail-label">Wind Speed</span>
            <strong>${cur.wind_speed_10m} km/h</strong>
          </div>
          <div>
            <span class="ride-detail-label">Humidity</span>
            <strong>${cur.relative_humidity_2m}%</strong>
          </div>
          <div>
            <span class="ride-detail-label">Coordinates</span>
            <strong>${lat.toFixed(2)}, ${lon.toFixed(2)}</strong>
          </div>
        </div>
        <div class="weather-forecast-row">
          ${forecastHtml}
        </div>
      `;
    } catch (err) {
      container.innerHTML = `
        <div class="demo-notice">
          Unable to fetch live weather from Open-Meteo right now. Please check your connection and try again.
        </div>
      `;
    }
  }

  function initWeatherSelector() {
    const select = document.getElementById('weather-destination-select');
    const container = document.getElementById('weather-widget-body');
    if (!select || !container) return;

    const dests = window.WAYFARER_DATA.destinations;
    select.innerHTML = dests
      .map((d) => `<option value="${d.id}">${WayfarerApp.escapeHtml(d.name)} — ${WayfarerApp.escapeHtml(d.location)}</option>`)
      .join('');

    const loadSelected = () => {
      const chosen = dests.find((d) => d.id === select.value) || dests[0];
      if (!chosen) {
        container.innerHTML = `<p class="text-muted">Select a destination to view weather.</p>`;
        return;
      }
      loadWeatherForCoords(chosen.lat, chosen.lon, `${chosen.name}, ${chosen.location}`);
    };

    select.addEventListener('change', loadSelected);
    loadSelected();
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadHeroWeather();
    initWeatherSelector();
  });

  return { loadWeatherForCoords };
})();
