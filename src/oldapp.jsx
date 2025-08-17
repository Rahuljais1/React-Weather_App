import React, { useState, useEffect } from 'react';
import WeatherBackground from './components/WeatherBackgrounds';
import { convertTemperature } from './components/Helper';

const App = () => {
  const [weather, setWeather] = useState(null);
  const [city, setCity] = useState('');
  const [suggestion, setSuggestion] = useState([]);
  const [unit, setUnit] = useState('C')
  const [error, setError] = useState('')

  const API_KEY = '5bfb456e5b605991ef3f87d9eeb8becd';

  useEffect(() => {
    if(city.trim().length >= 3 && !weather) {
      const timer = setTimeout(() => fetchSuggestions(city), 500);
      return () => clearTimeout(timer);
    }
    setSuggestion([]);
  }, [city, weather]);

  // Featch 5 location suggestions from api and updates

  const fetchSuggestions = async (query) => {
    try {
      const res = await fetch(
        `http://api.openweathermap.org/geo/1.0/direct?q={query}&limit=5&appid=&{API_KEY}`
      );
      res.ok ? setSuggestion(await res.json()) : setSuggestion([]);
    }
    catch {
      setSuggestion([]);
    }
  }



  // this will fetch data from url
  const fetchWeatherData = async (url,name = '') => {
    setError('');
    setWeather(null);

    try {
      const response = await fetch(url);
      if(!response.ok) throw new error((await response.json()).message || 'City Not Found')
      const data = await response.json();
      setWeather(data);
      setCity(name || data.name)
      setSuggestion ([]);
    }
    catch (error) {
      setError(err.message)
    }
  }

  const handleSearch = async (e) => {
    e.preventDefault();
    if(!city.trim()) return setError("Please Enter a Vaild City Name");
    await fetchWeatherData(
      `https://api.openweathermap.org/data/2.5/weather?q=${city.trim()}&appid=${API_KEY
      }&units=metric`
    )
  }

  // Fetch current weather data by city name
  const fetchWeatherData = async (url, displayName = '') => {
    try {
      const response = await fetch(url);
      const data = await response.json();
      if (data.cod !== 200) throw new Error(data.message);

      setWeather(data);
      setCity(displayName || `${data.name}, ${data.sys.country}`);
      setSuggestion([]); // clear suggestions
    } catch (error) {
      console.error('Error fetching weather data:', error.message);
      alert('Failed to fetch weather. Try another city.');
    }
  };

  // Simulate city suggestions (can replace with a real API)
  const fetchSuggestions = async (query) => {
    if (query.length < 3) {
      setSuggestion([]);
      return;
    }

    try {
      const response = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${API_KEY}`
      );
      const data = await response.json();
      setSuggestion(data);
    } catch (error) {
      console.error('Error fetching suggestions:', error.message);
    }
  };

  // Handle typing in city input
  const handleInputChange = (e) => {
    const value = e.target.value;
    setCity(value);
    fetchSuggestions(value);
  };

  // Handle search submit
  const handleSearch = (e) => {
    e.preventDefault();
    if (city.length < 3) return;

    fetchWeatherData(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );
  };

  // Determine main weather condition + day/night
  const getWeatherCondition = () =>
    weather && {
      main: weather.weather[0].main,
      isDay:
        Date.now() / 1000 > weather.sys.sunrise &&
        Date.now() / 1000 < weather.sys.sunset,
    };

  return (
    <div className='min-h-screen'>
      <WeatherBackground condition={getWeatherCondition()} />

      <div className='flex items-center justify-center p-6 min-h-screen'>
        <div className='bg-transparent backdrop-filter backdrop-blur-md rounded-xl shadow-2xl p-8 max-w-md text-white w-full border-white/30 relative z-10'>
          <h1 className='text-4xl font-extrabold text-center mb-6'>
            Weather App
          </h1>

          {!weather ? (
            <form onSubmit={handleSearch} className='flex flex-col relative'>
              <input
                value={city}
                onChange={handleInputChange}
                placeholder='Enter City (min 3 letters)'
                className='mb-4 p-3 rounded border border-white bg-transparent text-white placeholder-white focus:outline-none focus:border-blue-300 transition duration-300'
              />

              {suggestion.length > 0 && (
                <div className='absolute top-12 left-0 right-0 bg-gray-800/70 shadow-md rounded z-20'>
                  {suggestion.map((s) => (
                    <button
                      type='button'
                      key={`${s.lat}-${s.lon}`}
                      onClick={() =>
                        fetchWeatherData(
                          `https://api.openweathermap.org/data/2.5/weather?lat=${s.lat}&lon=${s.lon}&appid=${API_KEY}&units=metric`,
                          `${s.name}, ${s.country}${
                            s.state ? `, ${s.state}` : ''
                          }`
                        )
                      }
                      className='block hover:bg-blue-700 bg-transparent px-4 py-2 text-sm text-left w-full transition-colors text-white'
                    >
                      {s.name}, {s.country}
                      {s.state && `, ${s.state}`}
                    </button>
                  ))}
                </div>
              )}

              <button
                type='submit'
                className='bg-purple-700 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-colors'
              >
                Get Weather
              </button>
            </form>
          ) : (
            <div className='mt-6 text-center transition-opacity duration-500'>
              <h2 className='text-xl mb-4 font-semibold'>
                Weather in {city}
              </h2>
              <p className='text-sm'>
                {weather.weather[0].description}, {weather.main.temp}°C
              </p>
              <button
                onClick={() => {
                  setWeather(null);
                  setCity('');
                }}
                className='mt-4 bg-purple-900 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-colors'
              >
                New Search
              </button>
              <div className='flex justify-between items-center'>
                <h2 className='text-3xl font-bold'>
                  {weather.name}
                </h2>
                <button onClick={() => setUnit(u => u==='C' ? 'F' : 'C')} className='bg-blue-700 hover:bg-blue-800 text-white font-semibold 
                py-1 px-3 rounded transition-colors'>
                  &deg;{unit}
                </button>
              </div>
              <img src={`https://api.openweathermap.org/img/wn/${weather.weather[0].icon}@2px.png`} alt={weather.weather[0].description} className='mx-auto my-4 animate-bounce' />
              <p className='text-4xl'>
                {convertTemperature(weather.main.temp, unit)} &deg;{unit}
              </p>
              <p className='capitalize '>{weather.weather[0].description}</p>
              <div className='flex flex-wrap justify-around mt-6'></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
