const express = require('express');
const path = require('path');
const app = express();
const port = process.env.PORT || 5000;
app.use(express.static(path.join(__dirname, 'public')));

// Simple REST API for restaurants
app.get('/api/restaurants', (req, res) => {
  const data = [
    {
      id: 'r1',
      name: 'Vista @ The Park Visakhapatnam',
      vicinity: 'Beach Rd, Jalari Peta, Visakhapatnam 530017',
      image: 'https://www.theparkhotels.com/images/site-specific/visakhapatnam/dining/aqua/aqua_01.jpg',
    },
    {
      id: 'r2',
      name: 'Dakshin (Hotel Daspalla)',
      vicinity: '28-2-48 Suryabagh, Jagadamba Junction, Visakhapatnam 530020',
      image: 'https://dynamic-media-cdn.tripadvisor.com/media/photo-o/05/5a/00/ed/dakshin-park-sheraton.jpg?w=900&h=500&s=1',
    },
    {
      id: 'r3',
      name: 'The Square (Novotel Visakhapatnam)',
      vicinity: 'Krishna Nagar, Maharani Peta, Visakhapatnam 530002',
      image: 'https://dynamic-media-cdn.tripadvisor.com/media/photo-o/02/5f/6d/80/exterior-view.jpg?w=900&h=500&s=1',
    },
    {
      id: 'r4',
      name: 'Mekong – Hotel GreenPark',
      vicinity: 'Waltair Uplands, Visakhapatnam 530003',
      image: 'https://pix10.agoda.net/hotelImages/334/334731/334731_16050916250042168731.jpg?ca=6&ce=1&s=414x232',
    },
    {
      id: 'r5',
      name: 'Barkaas Arabic Restaurant',
      vicinity: 'Dwarka Nagar, Visakhapatnam 530016',
      image: 'https://b.zmtcdn.com/data/reviews_photos/314/9ceb94395aadef185fe32eeb525d7314_1616222364.jpg',
    },
    {
      id: 'r6',
      name: 'Flying Spaghetti Monster',
      vicinity: 'Sai Dakshita Complex, Visakhapatnam 530003',
      image: 'https://dynamic-media-cdn.tripadvisor.com/media/photo-o/05/31/d2/c3/fsm-they-re-not-an-atheist.jpg?w=900&h=500&s=1',
    },
  ];

  res.json(data);
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, () => {
  console.log('Server listening on port', port);
});
