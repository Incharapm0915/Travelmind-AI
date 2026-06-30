const router = require('express').Router();
const axios = require('axios');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/forecast', async (req, res) => {
  const { lat, lng, city } = req.query;

  const params = lat && lng
    ? { lat, lon: lng }
    : { q: city };

  const response = await axios.get('https://api.openweathermap.org/data/2.5/forecast', {
    params: { ...params, appid: process.env.WEATHER_API_KEY, units: 'metric', cnt: 40 },
  });

  const forecast = response.data.list.reduce((acc, item) => {
    const date = item.dt_txt.split(' ')[0];
    if (!acc[date]) acc[date] = [];
    acc[date].push({
      time: item.dt_txt.split(' ')[1],
      temp: Math.round(item.main.temp),
      feelsLike: Math.round(item.main.feels_like),
      humidity: item.main.humidity,
      condition: item.weather[0].main,
      description: item.weather[0].description,
      icon: item.weather[0].icon,
      windSpeed: item.wind.speed,
      precipitation: item.rain?.['3h'] || 0,
    });
    return acc;
  }, {});

  res.json({
    city: response.data.city.name,
    country: response.data.city.country,
    forecast,
  });
});

router.get('/current', async (req, res) => {
  const { lat, lng, city } = req.query;
  const params = lat && lng ? { lat, lon: lng } : { q: city };

  const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
    params: { ...params, appid: process.env.WEATHER_API_KEY, units: 'metric' },
  });

  res.json({
    city: response.data.name,
    temp: Math.round(response.data.main.temp),
    feelsLike: Math.round(response.data.main.feels_like),
    humidity: response.data.main.humidity,
    condition: response.data.weather[0].main,
    description: response.data.weather[0].description,
    icon: response.data.weather[0].icon,
    windSpeed: response.data.wind.speed,
  });
});

module.exports = router;
