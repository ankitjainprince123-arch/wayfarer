/* ==========================================================================
   WAYFARER — Structured Platform Data (Destinations, Sample Rides, Experiences)
   ========================================================================== */

window.WAYFARER_DATA = {
  destinations: [
    {
      id: 'jaipur',
      name: 'Jaipur',
      location: 'Rajasthan, India',
      category: 'Heritage',
      popular: true,
      lat: 26.9124,
      lon: 75.7873,
      shortDesc: 'The Pink City of sandstone palaces, astronomical observatories, and vibrant textile bazaars.',
      fullDesc: 'Jaipur blends Rajputana architecture with lively street markets. From the honeycomb facade of Hawa Mahal to the hilltop ramparts of Amber Fort, the city rewards slow exploration and heritage walks.',
      bestTime: 'October – March',
      avgDailyBudget: 3500,
      image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1000&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1524230507669-5ff97982bb5e?auto=format&fit=crop&w=1000&q=80'
      ],
      highlights: ['Amber Fort & Maota Lake', 'Hawa Mahal & Old City', 'Jantar Mantar Observatory', 'Johari Bazaar Craft Walk'],
      attractions: [
        { name: 'Amber Fort', interest: 'History', duration: '2.5 hrs', cost: 500, area: 'Amer' },
        { name: 'Hawa Mahal', interest: 'Photography', duration: '1.5 hrs', cost: 200, area: 'Badi Choupad' },
        { name: 'Jantar Mantar', interest: 'History', duration: '1.5 hrs', cost: 200, area: 'City Palace Rd' },
        { name: 'Nahargarh Fort Sunset', interest: 'Adventure', duration: '2 hrs', cost: 200, area: 'Aravalli Hills' },
        { name: 'Johari & Bapu Bazaar', interest: 'Shopping', duration: '2 hrs', cost: 1000, area: 'Old City' },
        { name: 'Birla Mandir Evening Aarti', interest: 'Spirituality', duration: '1 hr', cost: 0, area: 'Tilak Nagar' },
        { name: 'Central Park Morning Walk', interest: 'Relaxation', duration: '1.5 hrs', cost: 0, area: 'Prithviraj Rd' },
        { name: 'Jal Mahal Lakeside', interest: 'Nature', duration: '1 hr', cost: 0, area: 'Amer Rd' }
      ],
      restaurants: [
        { name: 'Laxmi Misthan Bhandar (LMB)', cuisine: 'Rajasthani Heritage', avgCost: 650 },
        { name: 'Tapri Central', cuisine: 'Cafe & Local Snacks', avgCost: 500 },
        { name: '1135 AD at Amber', cuisine: 'Royal Dining', avgCost: 1800 }
      ]
    },
    {
      id: 'udaipur',
      name: 'Udaipur',
      location: 'Rajasthan, India',
      category: 'Heritage',
      popular: true,
      lat: 24.5854,
      lon: 73.7125,
      shortDesc: 'Calm marble palaces mirrored in Lake Pichola, framed by the Aravalli hills.',
      fullDesc: 'Known as the City of Lakes, Udaipur offers quiet boat rides, whitewashed havelis, miniature painting studios, and scenic hillside viewpoints.',
      bestTime: 'September – March',
      avgDailyBudget: 3800,
      image: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1000&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=1000&q=80'
      ],
      highlights: ['Lake Pichola Boat Ride', 'City Palace Museum', 'Sajjangarh Monsoon Palace', 'Bagore Ki Haveli'],
      attractions: [
        { name: 'City Palace Complex', interest: 'History', duration: '2.5 hrs', cost: 400, area: 'Old City' },
        { name: 'Lake Pichola Boat Cruise', interest: 'Relaxation', duration: '1.5 hrs', cost: 500, area: 'Rameshwar Ghat' },
        { name: 'Sajjangarh Monsoon Palace', interest: 'Photography', duration: '2 hrs', cost: 300, area: 'Bansdara Peak' },
        { name: 'Fateh Sagar Lake Promenade', interest: 'Nature', duration: '1.5 hrs', cost: 0, area: 'Fateh Sagar' },
        { name: 'Hathi Pol Bazaar', interest: 'Shopping', duration: '2 hrs', cost: 900, area: 'Hathi Pol' },
        { name: 'Jagdish Temple', interest: 'Spirituality', duration: '1 hr', cost: 0, area: 'City Palace Rd' }
      ],
      restaurants: [
        { name: 'Ambrai Restaurant', cuisine: 'Lakeside Rajasthani', avgCost: 1100 },
        { name: 'Jheel Ginger Coffee Bar', cuisine: 'Bakery & Coffee', avgCost: 450 },
        { name: 'Natraj Dining Hall', cuisine: 'Traditional Thali', avgCost: 400 }
      ]
    },
    {
      id: 'jodhpur',
      name: 'Jodhpur',
      location: 'Rajasthan, India',
      category: 'Heritage',
      popular: false,
      lat: 26.2389,
      lon: 73.0243,
      shortDesc: 'Indigo-washed lanes beneath the towering Mehrangarh Fort on the edge of the Thar.',
      fullDesc: 'Jodhpur is a sensory mosaic of spice markets around Ghanta Ghar, stepwells hidden in the old quarter, and desert landscapes stretching westward.',
      bestTime: 'October – March',
      avgDailyBudget: 3000,
      image: 'https://images.unsplash.com/photo-1566873535350-a3f5d4a804b7?auto=format&fit=crop&w=1000&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1566873535350-a3f5d4a804b7?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1575986767340-5d17ae767ab0?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1000&q=80'
      ],
      highlights: ['Mehrangarh Fort', 'Blue City Old Quarter', 'Toorji Ka Jhalra Stepwell', 'Jaswant Thada'],
      attractions: [
        { name: 'Mehrangarh Fort & Museum', interest: 'History', duration: '3 hrs', cost: 400, area: 'Fort Rd' },
        { name: 'Blue City Heritage Walk', interest: 'Photography', duration: '2 hrs', cost: 300, area: 'Navchowkiya' },
        { name: 'Toorji Ka Jhalra Stepwell', interest: 'Relaxation', duration: '1 hr', cost: 0, area: 'Makrana Mohalla' },
        { name: 'Rao Jodha Desert Rock Park', interest: 'Nature', duration: '1.5 hrs', cost: 200, area: 'Fort Base' },
        { name: 'Clock Tower Spice Market', interest: 'Shopping', duration: '1.5 hrs', cost: 600, area: 'Sardar Market' }
      ],
      restaurants: [
        { name: 'Stepwell Cafe', cuisine: 'Modern Indian & Cafe', avgCost: 600 },
        { name: 'Gypsy Dining Hall', cuisine: 'Rajasthani Thali', avgCost: 450 },
        { name: 'Indique Rooftop', cuisine: 'Fort-view Dining', avgCost: 1300 }
      ]
    },
    {
      id: 'manali',
      name: 'Manali',
      location: 'Himachal Pradesh, India',
      category: 'Mountains',
      popular: true,
      lat: 32.2432,
      lon: 77.1892,
      shortDesc: 'Cedar forests, glacial river valleys, and high-altitude mountain passes in Kullu.',
      fullDesc: 'Nestled along the Beas River, Manali is a gateway to Himalayan treks, apple orchards, hot springs in Vashisht, and peaceful cafes in Old Manali.',
      bestTime: 'March – June, Oct – Feb',
      avgDailyBudget: 3200,
      image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1000&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1593181629936-11c609b8db9b?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=80'
      ],
      highlights: ['Solang Valley & Atal Tunnel', 'Old Manali Cedar Trails', 'Hadimba Devi Temple', 'Vashisht Hot Springs'],
      attractions: [
        { name: 'Solang Valley Excursion', interest: 'Adventure', duration: '3.5 hrs', cost: 800, area: 'Solang' },
        { name: 'Hadimba Devi Temple', interest: 'Spirituality', duration: '1.5 hrs', cost: 50, area: 'Dhungri Forest' },
        { name: 'Jogini Waterfall Trail', interest: 'Nature', duration: '2.5 hrs', cost: 0, area: 'Vashisht' },
        { name: 'Old Manali Riverside', interest: 'Relaxation', duration: '2 hrs', cost: 0, area: 'Old Manali' },
        { name: 'Mall Road Woollen Market', interest: 'Shopping', duration: '1.5 hrs', cost: 1000, area: 'Town Centre' }
      ],
      restaurants: [
        { name: 'Cafe 1947', cuisine: 'Riverside Continental', avgCost: 700 },
        { name: 'Johnson’s Cafe', cuisine: 'Himachali Trout & Grill', avgCost: 950 },
        { name: 'Drifters’ Inn', cuisine: 'Breakfast & Bakery', avgCost: 500 }
      ]
    },
    {
      id: 'goa',
      name: 'Goa',
      location: 'Goa, India',
      category: 'Coastal',
      popular: true,
      lat: 15.2993,
      lon: 74.1240,
      shortDesc: 'Palm-lined coves, Portuguese-era Latin quarters, spice plantations, and coastal trails.',
      fullDesc: 'Beyond its beaches, Goa offers serene backwaters in Chorao, heritage walks through Fontainhas in Panjim, and fresh Konkani seafood.',
      bestTime: 'November – February',
      avgDailyBudget: 4000,
      image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1587922546307-776227941871?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1000&q=80'
      ],
      highlights: ['Fontainhas Latin Quarter', 'Palolem & Agonda Coves', 'Dudhsagar Forest Drive', 'Chapora Fort Sunset'],
      attractions: [
        { name: 'Fontainhas Heritage Walk', interest: 'Photography', duration: '2 hrs', cost: 200, area: 'Panjim' },
        { name: 'Agonda Beach Morning', interest: 'Relaxation', duration: '3 hrs', cost: 0, area: 'South Goa' },
        { name: 'Kayaking in Sal Backwaters', interest: 'Adventure', duration: '2 hrs', cost: 900, area: 'Cavelossim' },
        { name: 'Basilica of Bom Jesus', interest: 'History', duration: '1.5 hrs', cost: 0, area: 'Old Goa' },
        { name: 'Sahakari Spice Farm', interest: 'Nature', duration: '2.5 hrs', cost: 600, area: 'Ponda' },
        { name: 'Anjuna Flea Market', interest: 'Shopping', duration: '2 hrs', cost: 800, area: 'North Goa' }
      ],
      restaurants: [
        { name: 'Vinayak Family Restaurant', cuisine: 'Authentic Goan Thali', avgCost: 550 },
        { name: 'Artjuna Cafe', cuisine: 'Garden Cafe', avgCost: 650 },
        { name: 'Fisherman’s Wharf', cuisine: 'Coastal Seafood', avgCost: 1200 }
      ]
    },
    {
      id: 'varanasi',
      name: 'Varanasi',
      location: 'Uttar Pradesh, India',
      category: 'Spiritual',
      popular: true,
      lat: 25.3176,
      lon: 82.9739,
      shortDesc: 'Ancient riverfront ghats along the Ganga, dawn boat journeys, and classical music.',
      fullDesc: 'One of the world’s oldest living cities, Varanasi centres around its 84 riverfront ghats, silk-weaving quarters, and Buddhist heritage at nearby Sarnath.',
      bestTime: 'October – March',
      avgDailyBudget: 2500,
      image: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1000&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1627894483216-2138af692e32?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1000&q=80'
      ],
      highlights: ['Sunrise Ganga Boat Ride', 'Dashashwamedh Evening Aarti', 'Sarnath Archaeological Park', 'Banarasi Silk Lanes'],
      attractions: [
        { name: 'Sunrise Boat Ride (Assi to Manikarnika)', interest: 'Spirituality', duration: '2 hrs', cost: 400, area: 'Assi Ghat' },
        { name: 'Sarnath Stupa & Museum', interest: 'History', duration: '2.5 hrs', cost: 200, area: 'Sarnath' },
        { name: 'Dashashwamedh Ganga Aarti', interest: 'Spirituality', duration: '1.5 hrs', cost: 0, area: 'Dashashwamedh' },
        { name: 'Old City Alleyway Photo Walk', interest: 'Photography', duration: '2 hrs', cost: 0, area: 'Godowlia' },
        { name: 'Banarasi Handloom Cooperative', interest: 'Shopping', duration: '1.5 hrs', cost: 1200, area: 'Madanpura' }
      ],
      restaurants: [
        { name: 'Kashi Chat Bhandar', cuisine: 'Street Heritage', avgCost: 250 },
        { name: 'Pizzeria Vaatika Cafe', cuisine: 'Riverside Cafe', avgCost: 500 },
        { name: 'Bati Chokha Restaurant', cuisine: 'Regional Cuisine', avgCost: 400 }
      ]
    },
    {
      id: 'agra',
      name: 'Agra',
      location: 'Uttar Pradesh, India',
      category: 'Heritage',
      popular: false,
      lat: 27.1767,
      lon: 78.0081,
      shortDesc: 'Mughal gardens, red sandstone citadels, and the white marble symmetry of the Taj Mahal.',
      fullDesc: 'Agra’s Yamuna riverfront holds centuries of Mughal artistry—from the Taj Mahal at sunrise to Fatehpur Sikri and Mehtab Bagh.',
      bestTime: 'October – March',
      avgDailyBudget: 3000,
      image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1000&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1585135497273-1a86b09fe70e?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1000&q=80'
      ],
      highlights: ['Taj Mahal at Dawn', 'Agra Fort', 'Mehtab Bagh River View', 'Fatehpur Sikri'],
      attractions: [
        { name: 'Taj Mahal Sunrise Visit', interest: 'Photography', duration: '2.5 hrs', cost: 1300, area: 'Tajganj' },
        { name: 'Agra Fort', interest: 'History', duration: '2 hrs', cost: 650, area: 'Rakabganj' },
        { name: 'Mehtab Bagh Sunset Garden', interest: 'Nature', duration: '1.5 hrs', cost: 300, area: 'Yamuna North Bank' },
        { name: 'Itimad-ud-Daulah (Baby Taj)', interest: 'History', duration: '1.5 hrs', cost: 310, area: 'Yamuna East' },
        { name: 'Sadar Bazaar Marble Crafts', interest: 'Shopping', duration: '1.5 hrs', cost: 800, area: 'Sadar' }
      ],
      restaurants: [
        { name: 'Pinch of Spice', cuisine: 'North Indian', avgCost: 900 },
        { name: 'Sheroes Hangout Cafe', cuisine: 'Community Cafe', avgCost: 400 },
        { name: 'Peshawri', cuisine: 'Mughlai', avgCost: 1800 }
      ]
    },
    {
      id: 'kerala',
      name: 'Kerala',
      location: 'Alleppey & Munnar, India',
      category: 'Nature',
      popular: true,
      lat: 9.4981,
      lon: 76.3388,
      shortDesc: 'Emerald tea estates in the Western Ghats and tranquil palm-fringed backwaters.',
      fullDesc: 'Kerala pairs misty highland plantations in Munnar with slow-moving wooden kettuvallams across Vembanad Lake and spice-scented coastal cuisine.',
      bestTime: 'September – March',
      avgDailyBudget: 3800,
      image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1580581096469-8afb38d3dbd5?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1000&q=80'
      ],
      highlights: ['Alleppey Backwater Shikara', 'Munnar Tea Plantations', 'Fort Kochi Chinese Nets', 'Periyar Wildlife Reserve'],
      attractions: [
        { name: 'Alleppey Backwater Canoe Tour', interest: 'Nature', duration: '3 hrs', cost: 900, area: 'Alleppey' },
        { name: 'Munnar Tea Museum & Trails', interest: 'Relaxation', duration: '2.5 hrs', cost: 250, area: 'Munnar' },
        { name: 'Fort Kochi Heritage Walk', interest: 'History', duration: '2 hrs', cost: 0, area: 'Kochi' },
        { name: 'Kathakali Cultural Evening', interest: 'Spirituality', duration: '1.5 hrs', cost: 450, area: 'Kochi' },
        { name: 'Jew Town Spice Market', interest: 'Shopping', duration: '1.5 hrs', cost: 700, area: 'Mattancherry' }
      ],
      restaurants: [
        { name: 'Kashi Art Cafe', cuisine: 'Coastal Cafe', avgCost: 600 },
        { name: 'Cassava Restaurant', cuisine: 'Traditional Kerala', avgCost: 750 },
        { name: 'Thaff Delicacy', cuisine: 'Malabar Cuisine', avgCost: 450 }
      ]
    }
  ],

  sampleRides: [
    {
      id: 'ride-1',
      driverName: 'Rajeshwar Singh',
      driverAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      vehicleType: 'Toyota Innova Crysta',
      vehiclePlate: 'RJ-14-TA-4821 (Demo)',
      from: 'Jaipur',
      to: 'Ajmer',
      fromCoords: [26.9124, 75.7873],
      toCoords: [26.4499, 74.6399],
      date: '2026-12-10',
      departureTime: '08:30 AM',
      availableSeats: 2,
      totalSeats: 6,
      farePerSeat: 450,
      soloFare: 1850,
      compatibility: '96% Route Match',
      verifiedDemo: true,
      stops: ['Jaipur Sindhi Camp', 'Bagru', 'Kishangarh', 'Ajmer Junction'],
      notes: 'AC sedan/MPV, space for 1 cabin bag per passenger. Sample demonstration listing.'
    },
    {
      id: 'ride-2',
      driverName: 'Vikram Rathore',
      driverAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
      vehicleType: 'Maruti Suzuki Ertiga',
      vehiclePlate: 'RJ-14-TB-1904 (Demo)',
      from: 'Jaipur',
      to: 'Agra',
      fromCoords: [26.9124, 75.7873],
      toCoords: [27.1767, 78.0081],
      date: '2026-12-10',
      departureTime: '07:00 AM',
      availableSeats: 3,
      totalSeats: 6,
      farePerSeat: 680,
      soloFare: 3200,
      compatibility: '92% Route Match',
      verifiedDemo: true,
      stops: ['Jaipur MI Road', 'Dausa', 'Bharatpur', 'Agra Cantt'],
      notes: 'Highway expressway route via NH-21. One short tea stop at Dausa.'
    },
    {
      id: 'ride-3',
      driverName: 'Aarav Thakur',
      driverAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
      vehicleType: 'Mahindra XUV700',
      vehiclePlate: 'HP-58-AA-7720 (Demo)',
      from: 'Chandigarh',
      to: 'Manali',
      fromCoords: [30.7333, 76.7794],
      toCoords: [32.2432, 77.1892],
      date: '2026-12-11',
      departureTime: '06:00 AM',
      availableSeats: 2,
      totalSeats: 5,
      farePerSeat: 1150,
      soloFare: 4800,
      compatibility: '94% Route Match',
      verifiedDemo: true,
      stops: ['Chandigarh Sector 43', 'Bilaspur', 'Mandi', 'Kullu', 'Manali Mall Rd'],
      notes: 'Experienced hill driver. Winter luggage rack available.'
    },
    {
      id: 'ride-4',
      driverName: 'Imran Khan',
      driverAvatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80',
      vehicleType: 'Honda City',
      vehiclePlate: 'RJ-27-TC-3312 (Demo)',
      from: 'Udaipur',
      to: 'Jodhpur',
      fromCoords: [24.5854, 73.7125],
      toCoords: [26.2389, 73.0243],
      date: '2026-12-12',
      departureTime: '09:00 AM',
      availableSeats: 2,
      totalSeats: 4,
      farePerSeat: 750,
      soloFare: 3400,
      compatibility: '91% Route Match',
      verifiedDemo: true,
      stops: ['Udaipur Fateh Sagar', 'Ranakpur', 'Pali', 'Jodhpur Clock Tower'],
      notes: 'Scenic Aravalli route with optional 20-minute stop near Ranakpur.'
    },
    {
      id: 'ride-5',
      driverName: 'Suresh Nair',
      driverAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
      vehicleType: 'Toyota Etios',
      vehiclePlate: 'KL-07-CD-8841 (Demo)',
      from: 'Kochi',
      to: 'Kerala',
      fromCoords: [9.9312, 76.2673],
      toCoords: [9.4981, 76.3388],
      date: '2026-12-12',
      departureTime: '10:15 AM',
      availableSeats: 3,
      totalSeats: 4,
      farePerSeat: 320,
      soloFare: 1400,
      compatibility: '98% Route Match',
      verifiedDemo: true,
      stops: ['Ernakulam South', 'Cherthala', 'Alleppey Boat Jetty'],
      notes: 'Smooth coastal highway ride directly to Alleppey backwater jetty.'
    }
  ],

  experiences: [
    {
      id: 'exp-1',
      name: 'Tapri Central Courtyard',
      category: 'Cafes',
      location: 'Jaipur, Rajasthan',
      rating: 4.7,
      desc: 'Rooftop tea house overlooking Central Park serving local masala chai, bun maska, and regional snacks.',
      image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80',
      priceRange: '₹400 – ₹700'
    },
    {
      id: 'exp-2',
      name: 'Johari Bazaar Heritage Market',
      category: 'Local Markets',
      location: 'Jaipur, Rajasthan',
      rating: 4.6,
      desc: 'Centuries-old market famed for hand-block textiles, lac bangles, and traditional Kundan craftsmanship.',
      image: 'https://images.unsplash.com/photo-1583037189850-1921ae7c6c22?auto=format&fit=crop&w=800&q=80',
      priceRange: 'Free entry'
    },
    {
      id: 'exp-3',
      name: 'Ambrai Lakeside Dining',
      category: 'Restaurants',
      location: 'Udaipur, Rajasthan',
      rating: 4.8,
      desc: 'Open-air waterfront dining along Lake Pichola with views of City Palace and traditional Mewari dishes.',
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
      priceRange: '₹900 – ₹1,500'
    },
    {
      id: 'exp-4',
      name: 'Fontainhas Storyteller Walk',
      category: 'Tourist Guides',
      location: 'Panjim, Goa',
      rating: 4.9,
      desc: 'Small-group morning walking tour with a local historian through Goa’s pastel-toned Latin Quarter.',
      image: 'https://images.unsplash.com/photo-1587922546307-776227941871?auto=format&fit=crop&w=800&q=80',
      priceRange: '₹650 / person'
    },
    {
      id: 'exp-5',
      name: 'Sanganer Block-Printing Workshop',
      category: 'Cultural Experiences',
      location: 'Jaipur, Rajasthan',
      rating: 4.8,
      desc: 'Hands-on session with master artisans using natural indigo and carved teakwood blocks.',
      image: 'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=800&q=80',
      priceRange: '₹850 / person'
    },
    {
      id: 'exp-6',
      name: 'Backwater Sunrise Kayaking',
      category: 'Local Activities',
      location: 'Alleppey, Kerala',
      rating: 4.9,
      desc: 'Guided early-morning paddle through quiet village canals before motorized houseboats begin.',
      image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=800&q=80',
      priceRange: '₹950 / person'
    }
  ],

  emergencyNumbers: [
    { label: 'National Emergency (India)', number: '112' },
    { label: 'Tourist Helpline (24x7)', number: '1363' },
    { label: 'Ambulance / Medical', number: '108' },
    { label: 'Women Helpline', number: '1091' }
  ]
};
