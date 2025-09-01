const apiKey = 'YOUR_VISUAL_CROSSING_API_KEY';

const form = document.getElementById('search-form');
const locationInput = document.getElementById('location-input');
const weatherDisplay = document.getElementById('weather-display');
const locationNameElem = document.getElementById('location-name');
const descriptionElem = document.getElementById('description');
const temperatureElem = document.getElementById('temperature');
const feelsLikeElem = document.getElementById('feels-like');
const weatherIconElem = document.getElementById('weather-icon');
const loadingElem = document.getElementById('loading');
const unitRadios = document.querySelectorAll('input[name="unit"]');

let currentUnit = 'metric'; 
let currentData = null;

function showLoading(show) {
  loadingElem.classList.toggle('hidden', !show);
  weatherDisplay.classList.toggle('hidden', show);
}

async function fetchWeather(location, unit) {
  showLoading(true);
  try {
    const unitsParam = unit === 'metric' ? 'metric' : 'us'; 
    const url = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(location)}?unitGroup=${unitsParam}&key=${apiKey}&contentType=json`;
    
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch weather data');
    const data = await response.json();
    return data;
  } catch (error) {
    alert('Error fetching weather: ' + error.message);
    return null;
  } finally {
    showLoading(false);
  }
}

function processWeatherData(data, unit) {
  if (!data || !data.currentConditions) return null;
  
  const current = data.currentConditions;
  return {
    locationName: `${data.address}, ${data.timezone}`,
    description: current.conditions,
    temp: current.temp,
    feelsLike: current.feelsLike,
    icon: getWeatherIcon(current.conditions),
    unitSymbol: unit === 'metric' ? '°C' : '°F'
  };
}

function getWeatherIcon(condition) {
  condition = condition.toLowerCase();
  if (condition.includes('clear')) return '☀️';
  if (condition.includes('cloud')) return '☁️';
  if (condition.includes('rain')) return '🌧️';
  if (condition.includes('snow')) return '❄️';
  if (condition.includes('thunder')) return '⛈️';
  if (condition.includes('mist') || condition.includes('fog')) return '🌫️';
  return '🌈'; 
}

function updateBackground(condition) {
  const body = document.body;
  body.className = ''; 
  condition = condition.toLowerCase();
  if (condition.includes('clear')) body.classList.add('clear');
  else if (condition.includes('cloud')) body.classList.add('cloudy');
  else if (condition.includes('rain')) body.classList.add('rain');
  else if (condition.includes('snow')) body.classList.add('snow');
  else if (condition.includes('thunder')) body.classList.add('thunderstorm');
  else if (condition.includes('mist') || condition.includes('fog')) body.classList.add('mist');
}

function displayWeather(weatherObj) {
  if (!weatherObj) return;
  locationNameElem.textContent = weatherObj.locationName;
  descriptionElem.textContent = weatherObj.description;
  temperatureElem.textContent = `Temperature: ${weatherObj.temp} ${weatherObj.unitSymbol}`;
  feelsLikeElem.textContent = `Feels like: ${weatherObj.feelsLike} ${weatherObj.unitSymbol}`;
  weatherIconElem.textContent = weatherObj.icon;
  updateBackground(weatherObj.description);
  weatherDisplay.classList.remove('hidden');
}

async function handleSearch(event) {
  event.preventDefault();
  const location = locationInput.value.trim();
  if (!location) return;

  const data = await fetchWeather(location, currentUnit);
  if (!data) return;

  currentData = processWeatherData(data, currentUnit);
  displayWeather(currentData);
}

function handleUnitChange() {
  const selected = document.querySelector('input[name="unit"]:checked').value;
  if (selected !== currentUnit) {
    currentUnit = selected;
    if (currentData && locationInput.value.trim()) {
      handleSearch(new Event('submit', { cancelable: true, bubbles: true }));
    }
  }
}

form.addEventListener('submit', handleSearch);
unitRadios.forEach(radio => radio.addEventListener('change', handleUnitChange));
