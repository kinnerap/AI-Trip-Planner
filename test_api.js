const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

const fs = require('fs');

function log(msg) {
  console.log(msg);
  fs.appendFileSync('test_output.txt', msg + '\n');
}

async function test() {
  try {
    fs.writeFileSync('test_output.txt', ''); // Clear file
    
    // 1. Test Root
    log('Testing Root...');
    const root = await axios.get(BASE_URL);
    log('Root: ' + root.data);

    // 2. Login
    log('Testing Login...');
    const login = await axios.post(`${BASE_URL}/api/user/login`, {
      email: 'user1@gmail.com',
      password: 'password123'
    });
    log('Login Success. Token: ' + (login.data.token ? 'YES' : 'NO'));
    const token = login.data.token;

    // 3. Create Trip
    log('Testing Create Trip...');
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
    log('Create Trip Success: ' + JSON.stringify(trip.data));

  } catch (error) {
    if (error.response) {
      log('API Error: ' + error.response.status + ' ' + JSON.stringify(error.response.data));
    } else {
      log('Error: ' + error.message);
    }
  }
}

test();
