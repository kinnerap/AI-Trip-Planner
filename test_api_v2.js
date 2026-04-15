const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

async function test() {
  try {
    // 1. Test Root
    console.log('Testing Root...');
    const root = await axios.get(BASE_URL);
    console.log('Root:', root.data);

    // 2. Login
    console.log('Testing Login...');
    const email = 'user1@gmail.com';
    const password = 'password123';
    
    // Skip registration as we seeded it
    // try { await axios.post(`${BASE_URL}/api/user/register` ... } catch(e){}

    const login = await axios.post(`${BASE_URL}/api/user/login`, {
      email,
      password
    });
    console.log('Login Success. Token:', login.data.token ? 'YES' : 'NO');
    const token = login.data.token;

    // 3. Create Trip
    console.log('Testing Create Trip...');
    const trip = await axios.post(`${BASE_URL}/api/trip/create`, {
      destination_place: 'Paris',
      number_of_days: 8,
      trip_start_date: '2026-02-05',
      trip_end_date: '2026-02-13',
      rest_days: ['2026-02-07'],
      preference: 'both'
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Create Trip Success:', JSON.stringify(trip.data, null, 2));
    const tripId = trip.data.trip._id;

    // 4. Generate AI Trip
    console.log('Testing AI Trip Generate for ID:', tripId);
    
    // Note: AI generation might take time, increase timeout if needed
    const aiTrip = await axios.post(`${BASE_URL}/api/ai-trip/generate/${tripId}`, {}, {
         headers: { Authorization: `Bearer ${token}` },
         timeout: 30000 
    });
    console.log('AI Trip Gen Success:', JSON.stringify(aiTrip.data, null, 2));

  } catch (error) {
    const fs = require('fs');
    if (error.response) {
      console.log('API Error Status:', error.response.status);
      const errorData = JSON.stringify(error.response.data, null, 2);
      console.log('API Error Data logged to file');
      fs.writeFileSync('c:/PROJECT/backend/api_error.log', errorData);
    } else {
      console.log('Error:', error.message);
      fs.writeFileSync('c:/PROJECT/backend/api_error.log', error.message);
    }
  }
}

test();
