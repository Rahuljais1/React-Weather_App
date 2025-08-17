import React, { useState, useEffect } from 'react';
import WeatherBackground from './components/WeatherBackgrounds';
import { convertTemperature, getHumidityValue, getVisibilityValue } from './components/Helper';
import { HumidityIcon, SunriseIcon, VisibilityIcon, WindIcon } from './components/Icons';

const App = () => {
  const [weather, setWeather] = useState(null);
  const [city, setCity] = useState('');
  const [suggestion, setSuggestion] = useState([]);
  const [unit, setUnit] = useState('C');
  const [error, setError] = useState('');

  const API_KEY = '5bfb456e5b605991ef3f87d9eeb8becd';

  // Fetch city suggestions based on input
  useEffect(() => {
    if (city.trim().length >= 3 && !weather) {
      const timer = setTimeout(() => fetchSuggestions(city), 500);
      return () => clearTimeout(timer);
    }
    setSuggestion([]);
  }, [city, weather]);

  // Fetch suggestions
  const fetchSuggestions = async (query) => {
    if (query.length < 3) return;

    try {
      const res = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${API_KEY}`
      );
      if (res.ok) {
        const data = await res.json();
        setSuggestion(data);
      } else {
        setSuggestion([]);
      }
    } catch {
      setSuggestion([]);
    }
  };

  // Fetch weather by city name or lat/lon
  const fetchWeatherData = async (url, displayName = '') => {
    setError('');
    setWeather(null);

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (data.cod !== 200) throw new Error(data.message);

      setWeather(data);
      setCity(displayName || `${data.name}, ${data.sys.country}`);
      setSuggestion([]);
    } catch (err) {
      console.error('Error fetching weather data:', err.message);
      setError(err.message || 'City not found.');
    }
  };

  // Handle search from input
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!city.trim()) return setError('Please enter a valid city name.');
    await fetchWeatherData(
      `https://api.openweathermap.org/data/2.5/weather?q=${city.trim()}&appid=${API_KEY}&units=metric`
    );
  };

  // Handle input change
  const handleInputChange = (e) => {
    const value = e.target.value;
    setCity(value);
    fetchSuggestions(value);
  };

  // Get background condition info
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
          <h1 className='text-4xl font-extrabold text-center mb-6'>Weather App</h1>

          {/* ERROR */}
          {error && (
            <div className='mb-4 text-red-500 text-center text-sm'>{error}</div>
          )}

          {/* SEARCH FORM */}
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
              <h2 className='text-xl mb-4 font-semibold'>Weather in {city}</h2>

              {/* Toggle unit */}
              <div className='flex justify-between items-center mb-2'>
                <h2 className='text-3xl font-bold'>{weather.name}</h2>
                <button
                  onClick={() => setUnit((u) => (u === 'C' ? 'F' : 'C'))}
                  className='bg-blue-700 hover:bg-blue-800 text-white font-semibold py-1 px-3 rounded transition-colors'
                >
                  &deg;{unit}
                </button>
              </div>

              {/* Weather Icon */}
              <img
                src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
                alt={weather.weather[0].description}
                className='mx-auto my-4 animate-bounce'
              />

              {/* Temperature & description */}
              <p className='text-4xl'>
                {convertTemperature(weather.main.temp, unit)} &deg;{unit}
              </p>
              <p className='capitalize'>{weather.weather[0].description}</p>
              <div className='flex flex-wrap justify-around mt-6'>
                {[
                  [HumidityIcon, 'Humidity', `${weather.main.humidity}%
                    (${getHumidityValue(weather.main.humidity)})`],

                  [WindIcon, 'Wind', `${weather.wind.speed} m/s ${weather.wind.deg ?
                    `(${getHumidityValue(weather.main.humidity)})` : ''}`],

                  [VisibilityIcon, 'Visibility', getVisibilityValue(weather.visibility)]  
                ].map(([Icon, label, value]) => (
                  <div key={label} className='flex flex-col items-center m-2'>
                    <Icon/>
                    <p className='mt-1 font-semibold'>{label}</p>
                    <p className=' text-sm'>{value}</p>
                  </div>
                ))}
              </div>
              <div className='flex flex-wrap justify-center mt-6'>
                {[
                  [SunriseIcon, 'Sunrise', weather.sys.sunrise],
                  [SunriseIcon, 'Sunset', weather.sys.sunset],
                ].map(([Icon, label, time]) => (
                  <div key={label} className='flex flex-col items-center m-2'>
                    <Icon/>
                    <p className='mt-1 font-semibold'>{label}</p>
                    <p className=' text-sm'>
                      {new Date(time * 1000).toLocaleDateString('en-GB',
                        {hour:'2-digit', minute:'2-digit'})}
                    </p>
                  </div>
                ))}
              </div>

              <div className=' mt-6 text-sm'>
                <p><strong>Feels Like</strong> {convertTemperature(weather.main.feels_like, unit)} &deg;{unit}</p>
                <p><strong>Pressure:</strong>{weather.main.pressure} hPa</p>
              </div>



              {/* Reset */}
              <button
                onClick={() => {
                  setWeather(null);
                  setCity('');
                  setError('');
                }}
                className='mt-6 bg-purple-900 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-colors'
              >
                New Search
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
