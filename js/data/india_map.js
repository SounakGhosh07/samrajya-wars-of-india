/* The all-India conquest map, built from longitude/latitude so geography stays honest.
   Bengal (86.5-92.5E, 21.5-26.5N) is stretched so the delta has room for its many towns. */
(function () {
  'use strict';
  const S = window.SAM, T = S.T;
  const LON0 = 62.2, LAT1 = 36.3, DX = 0.515, DY = 0.413;
  const stretch = (v, a, b, k) => (v <= a ? v : v >= b ? v + (b - a) * (k - 1) : a + (v - a) * k);
  const colf = (lon) => (stretch(lon, 86.5, 92.5, 1.36) - LON0) / DX;
  const latS = (lat) => stretch(lat, 21.5, 26.5, 1.25);
  const rowf = (lat) => (latS(LAT1) - latS(lat)) / DY;
  const W = Math.ceil(colf(97)), H = Math.ceil(rowf(5.6));
  S.INDIA = { W, H, colf, rowf };
  const toHex = (lon, lat) => {
    const y = S.clamp(Math.round(rowf(lat)), 0, H - 1);
    return [S.clamp(Math.round(colf(lon) - 0.5 * (y & 1)), 0, W - 1), y];
  };
  S.INDIA.toHex = toHex;

  const COAST = [[60, 25.2], [62, 25.1], [63.5, 25.25], [64.6, 25.2], [65.5, 25.4], [66.5, 25.4], [66.7, 24.85], [67.3, 24.2], [67.7, 23.85], [68.3, 23.6], [68.7, 23.1], [69.3, 22.8], [70.1, 22.8], [70.5, 22.95], [70.3, 22.55], [69.5, 22.4], [68.95, 22.3], [69.2, 21.9], [69.6, 21.5], [70.3, 20.85], [71.0, 20.65], [71.8, 20.95], [72.2, 21.4], [72.3, 22.1], [72.55, 22.3], [72.8, 22.1], [72.6, 21.6], [72.65, 21.0], [72.75, 20.3], [72.7, 19.4], [72.75, 18.7], [72.9, 18.0], [73.1, 17.2], [73.4, 16.2], [73.75, 15.4], [74.2, 14.7], [74.5, 14.0], [74.75, 13.0], [75.1, 12.1], [75.6, 11.3], [76.1, 10.2], [76.4, 9.1], [76.9, 8.4], [77.5, 8.0], [78.05, 8.4], [78.2, 9.0], [78.95, 9.25], [79.0, 9.7], [79.35, 10.25], [79.9, 10.3], [79.95, 11.4], [80.0, 12.2], [80.4, 13.1], [80.2, 14.0], [80.2, 15.0], [80.5, 15.8], [81.2, 15.85], [81.5, 16.3], [82.35, 16.6], [82.5, 17.1], [83.5, 17.7], [84.3, 18.35], [85.2, 19.25], [86.1, 19.8], [86.9, 20.35], [87.05, 21.0], [87.4, 21.45], [88.0, 21.65], [88.9, 21.55], [89.8, 21.7], [90.5, 21.9], [91.1, 22.4], [91.6, 22.55], [91.85, 22.0], [92.1, 21.1], [92.5, 20.5], [93.0, 20.0], [93.7, 19.4], [94.1, 18.6], [94.5, 17.5], [94.3, 16.0], [95.2, 15.7], [96, 16.2], [97.5, 16.4], [99, 16.4], [99, 40], [60, 40]];
  const LANKA = [[79.75, 9.0], [80.0, 9.95], [80.6, 9.5], [81.3, 8.6], [81.95, 7.4], [81.75, 6.4], [80.6, 5.7], [79.95, 6.1], [79.65, 7.1], [79.65, 8.2]];
  const inPoly = (P, x, y) => {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [xi, yi] = P[i], [xj, yj] = P[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };

  /* Terrain painted in order. [type, density 0-1, [polyline], half-width in degrees] or [type, density, [cx,cy], rx, ry] */
  const PAINT = [
    ['farm', 0.75, [[73.0, 31.0], [75.5, 30.8], [77.3, 28.8], [80, 27.2], [83, 25.9], [86, 25.7]], 1.35],
    ['farm', 0.7, [77.2, 29.5], 1.2, 1.2],
    ['farm', 0.8, [89.2, 24.2], 2.9, 1.9],
    ['forest', 0.35, [90.6, 24.9], 1.2, 0.5],
    ['farm', 0.5, [[90, 26.15], [92.5, 26.5], [95, 27.2]], 0.45],
    ['farm', 0.55, [[68.3, 27.6], [68.1, 26], [68, 24.8]], 0.5],
    ['farm', 0.55, [[72.6, 23.6], [72.9, 22.4], [73, 21.2]], 0.55],
    ['farm', 0.4, [70.7, 21.8], 0.9, 0.6],
    ['farm', 0.35, [75.8, 23.0], 1.3, 0.9],
    ['farm', 0.65, [[79.6, 13.2], [79.3, 11.5], [79.3, 10.6]], 0.6],
    ['farm', 0.7, [[80.3, 16.2], [81.6, 16.8]], 0.6],
    ['farm', 0.55, [[85.7, 20.4], [86.6, 21.2]], 0.5],
    ['farm', 0.35, [[74.5, 19.3], [76, 17.6], [77, 16]], 0.8],
    ['farm', 0.3, [79, 18], 1.2, 0.8],
    ['farm', 0.55, [[76.0, 10.8], [76.4, 9.4]], 0.4],
    ['farm', 0.4, [96, 20.5], 0.8, 2.2],
    ['farm', 0.4, [80.4, 7.7], 0.7, 1.2],
    ['desert', 0.95, [71.6, 27.4], 2.2, 2.1],
    ['desert', 0.8, [70.7, 25.6], 1.5, 1.1],
    ['desert', 0.85, [64.6, 29.2], 2.6, 1.5],
    ['desert', 0.6, [71.4, 31.0], 0.6, 0.8],
    ['marsh', 0.95, [[69.2, 23.85], [70.8, 23.75]], 0.33],
    ['marsh', 0.9, [[88.4, 21.95], [90.4, 22.15]], 0.38],
    ['marsh', 0.45, [91.2, 24.6], 0.6, 0.5],
    ['marsh', 0.6, [67.9, 24.2], 0.5, 0.3],
    ['marsh', 0.5, [95.2, 16.4], 0.8, 0.5],
    ['forest', 0.75, [[79.5, 22.6], [82, 21], [82.4, 19.2]], 1.25],
    ['forest', 0.7, [[82.8, 23.4], [85.2, 23.2], [86.4, 22.6]], 0.8],
    ['forest', 0.6, [[84.4, 21.6], [84.2, 20]], 0.8],
    ['hills', 0.55, [[81.2, 22.6], [84, 23.1], [85.4, 23.5]], 0.45],
    ['hills', 0.6, [[74.2, 21.6], [76.8, 21.55], [78.6, 22.3], [80.8, 22.6]], 0.38],
    ['hills', 0.5, [[74.6, 22.6], [77.5, 22.75], [79.6, 23.7], [82.3, 24.4]], 0.32],
    ['hills', 0.75, [[72.9, 24.4], [73.6, 25.0], [74.4, 26.1], [75.6, 27.3], [76.4, 27.9]], 0.36],
    ['hills', 0.4, [[76, 26], [78.4, 25.4]], 0.4],
    ['hills', 0.9, [[73.75, 20.7], [73.7, 19.4], [73.8, 18.2], [74.0, 17.0], [74.4, 15.6]], 0.3],
    ['forest', 0.85, [[74.7, 14.7], [75.2, 13.6], [75.7, 12.4]], 0.4],
    ['mount', 0.8, [[76.4, 11.4], [77.1, 10.2], [77.25, 9.2]], 0.28],
    ['forest', 0.55, [77.0, 11.9], 0.6, 0.4],
    ['hills', 0.55, [[78.6, 15.9], [79.0, 14.6], [78.8, 13.6]], 0.35],
    ['hills', 0.5, [[81.6, 17.8], [82.9, 18.5], [84, 19.4]], 0.4],
    ['hills', 0.5, [78.4, 11.8], 0.5, 0.4],
    ['hills', 0.4, [[74.8, 19.0], [76.6, 18.4]], 0.3],
    ['hills', 0.55, [70.7, 21.2], 0.35, 0.25],
    ['forest', 0.6, [[78.8, 29.4], [81.5, 28.1], [84.5, 27.1], [88.4, 26.75], [90.5, 26.8]], 0.3],
    ['hills', 0.85, [[74.2, 33.0], [76.2, 31.9], [78.4, 30.3], [80.6, 29.2], [83.2, 27.9], [86, 27.05], [88.2, 27.0]], 0.38],
    ['mount', 0.95, [[70.6, 35.4], [73.4, 35.2], [75.6, 33.5], [77.4, 32.1], [79.4, 30.8], [81.6, 29.8], [84.2, 28.6], [86.6, 27.8], [89.4, 27.55], [92, 27.6], [94.4, 28.4], [96.5, 28.8]], 0.55],
    ['peak', 1, [[73.0, 36.3], [76.2, 35.0], [78.2, 33.1], [80.4, 31.6], [82.8, 30.4], [85.4, 29.2], [88.2, 28.7], [91, 28.7], [93.4, 29.4], [95.6, 30.2], [98, 30]], 0.95],
    ['mount', 0.7, [[66.6, 27.0], [67.2, 28.6], [67.9, 30.2], [69.6, 31.4], [70.2, 32.9]], 0.55],
    ['mount', 0.6, [[66.5, 34.6], [68.6, 35.4], [70.8, 34.9]], 0.6],
    ['hills', 0.6, [[65.6, 32.6], [67.4, 33.0], [69.2, 34.0], [70.8, 34.2]], 0.5],
    ['hills', 0.6, [[72.4, 33.4], [73.4, 32.75]], 0.35],
    ['hills', 0.9, [[90.1, 25.55], [92.2, 25.5]], 0.27],
    ['mount', 0.75, [[93.3, 25.9], [94.4, 25.6], [94.6, 26.4], [95.6, 26.9], [96.6, 27.3]], 0.38],
    ['forest', 0.9, [[93.0, 25.2], [92.9, 24.0], [92.7, 22.6]], 0.5],
    ['mount', 0.8, [[93.6, 23.6], [93.7, 22.2], [94.0, 20.6], [94.5, 19.2], [94.7, 18]], 0.35],
    ['forest', 0.7, [[95.2, 25], [96.4, 23.4]], 0.9],
    ['forest', 0.6, [[95.4, 19.2], [96.8, 18.6]], 0.5],
    ['mount', 0.85, [80.75, 6.95], 0.35, 0.32],
    ['forest', 0.55, [80.7, 8.5], 0.7, 0.7],
    ['forest', 0.6, [[73.6, 17.2], [74.1, 15.2]], 0.2],
    ['mount', 1, [[74.9, 34.25], [76.2, 34.3], [77.7, 34.1]], 0.32]
  ];

  /* [class 1 stream / 2 navigable, name, points] */
  const RIVERS = [
    [1, 'Indus', [[75.2, 34.6], [73.2, 34.9], [72.3, 33.9], [71.6, 32.4], [70.9, 31.2]]],
    [2, 'Indus', [[70.9, 31.2], [70.4, 29.2], [68.9, 27.9], [68.2, 26.4], [68.3, 25.3], [67.9, 24.6], [67.4, 24.0]]],
    [1, 'Jhelum', [[74.9, 33.9], [73.6, 33.2], [72.3, 32.0], [72.0, 31.0]]],
    [1, 'Chenab', [[75.6, 32.9], [73.9, 32.3], [72.3, 31.2], [71.3, 30.3], [70.5, 29.1]]],
    [1, 'Ravi', [[75.8, 32.3], [74.3, 31.4], [72.6, 30.6], [71.8, 30.5]]],
    [1, 'Sutlej', [[77.1, 31.2], [76.0, 31.0], [74.2, 30.4], [72.4, 29.5], [71.0, 29.0]]],
    [1, 'Yamuna', [[77.7, 30.4], [77.3, 29.0], [77.6, 27.9], [78.1, 27.0], [79.2, 26.4]]],
    [2, 'Yamuna', [[79.2, 26.4], [80.4, 25.8], [81.8, 25.35]]],
    [1, 'Ganga', [[78.2, 30.0], [78.4, 28.9], [79.4, 27.6], [80.0, 26.95]]],
    [2, 'Ganga', [[80.0, 26.95], [80.9, 26.0], [81.8, 25.35], [83.0, 25.15], [84.1, 25.65], [85.2, 25.65], [86.4, 25.3], [87.4, 25.3], [87.9, 24.9]]],
    [2, 'Padma', [[87.9, 24.9], [88.7, 24.35], [89.5, 23.95], [90.1, 23.5], [90.6, 23.2], [90.7, 22.6], [90.65, 21.9]]],
    [2, 'Hooghly', [[88.1, 24.6], [88.15, 23.9], [88.3, 23.2], [88.2, 22.7], [88.3, 22.2], [88.1, 21.6]]],
    [1, 'Ghaghara', [[81.4, 28.4], [81.9, 27.1], [83.2, 26.4], [84.5, 25.85]]],
    [1, 'Gandak', [[84.0, 27.4], [84.8, 26.3], [85.2, 25.7]]],
    [1, 'Kosi', [[87.0, 27.0], [86.9, 26.0], [87.1, 25.4]]],
    [1, 'Teesta', [[88.6, 27.0], [89.0, 26.2], [89.5, 25.6]]],
    [2, 'Brahmaputra', [[95.8, 27.7], [94.6, 27.25], [93.4, 26.75], [92.3, 26.45], [91.6, 26.05], [90.4, 26.05], [89.85, 25.6], [90.0, 24.9], [90.55, 24.25], [90.75, 23.6], [90.6, 23.2]]],
    [2, 'Meghna', [[91.9, 24.75], [91.2, 24.3], [90.9, 23.9], [90.75, 23.6]]],
    [1, 'Karnaphuli', [[92.4, 22.7], [91.9, 22.3]]],
    [1, 'Son', [[81.8, 23.6], [82.9, 24.35], [84.1, 24.9], [84.8, 25.6]]],
    [1, 'Chambal', [[75.6, 23.4], [75.8, 24.9], [76.8, 26.2], [78.4, 26.7], [79.1, 26.45]]],
    [1, 'Betwa', [[77.9, 23.6], [78.4, 24.9], [79.7, 25.8]]],
    [1, 'Narmada', [[81.0, 22.8], [79.4, 22.95], [77.4, 22.5], [75.4, 22.1], [73.6, 21.8], [72.75, 21.7]]],
    [1, 'Tapti', [[77.8, 21.6], [76.2, 21.15], [74.4, 21.25], [72.9, 21.1]]],
    [1, 'Godavari', [[74.2, 19.95], [75.6, 19.45], [77.4, 18.95], [79.2, 18.8], [80.6, 18.2], [81.5, 17.3], [82.1, 16.7]]],
    [1, 'Krishna', [[74.1, 17.5], [75.4, 16.6], [77.0, 16.4], [78.6, 16.2], [80.3, 16.55], [81.0, 15.95]]],
    [1, 'Tungabhadra', [[75.3, 13.8], [75.9, 14.9], [76.8, 15.5], [78.2, 16.0]]],
    [1, 'Kaveri', [[75.9, 12.4], [77.2, 12.2], [77.8, 11.4], [78.7, 10.95], [79.7, 11.0]]],
    [1, 'Mahanadi', [[82.0, 21.0], [83.9, 21.3], [84.6, 20.6], [85.8, 20.45], [86.6, 20.3]]],
    [1, 'Subarnarekha', [[86.0, 22.9], [87.0, 21.9], [87.3, 21.5]]],
    [2, 'Irrawaddy', [[96.3, 24.6], [96.0, 22.6], [95.1, 21.2], [95.1, 18.8], [95.3, 17.2], [95.2, 15.9]]],
    [1, 'Mahaweli', [[80.7, 7.5], [81.05, 8.0], [81.2, 8.4]]]
  ];

  const ROADS = [
    ['kabul', 'peshawar', 'attock', 'rohtas', 'lahore', 'sirhind', 'delhi', 'agra', 'kannauj', 'kara', 'varanasi', 'patna', 'munger', 'rajmahal', 'gaur', 'ghoraghat', 'dhaka', 'sonargaon'],
    ['kandahar', 'ghazni', 'kabul'], ['kandahar', 'kalat', 'bhakkar', 'uch', 'multan', 'lahore'], ['rohtas', 'jammu', 'srinagar'], ['jammu', 'kangra', 'sirhind'],
    ['delhi', 'hansi', 'bathinda'], ['delhi', 'ajmer', 'chittor', 'ujjain'], ['ajmer', 'jodhpur', 'jaisalmer'], ['ajmer', 'abu', 'patan', 'ahmedabad', 'cambay', 'surat', 'vasai'], ['agra', 'gwalior', 'chanderi', 'raisen', 'ujjain', 'mandu', 'burhanpur', 'devagiri', 'ahmadnagar', 'pune', 'kolhapur', 'belgaum', 'goa'],
    ['surat', 'burhanpur', 'ellichpur', 'nagpur', 'ratanpur'], ['devagiri', 'nanded', 'bidar', 'golconda', 'warangal'], ['pune', 'solapur', 'bijapur', 'raichur', 'vijayanagara', 'chitradurga', 'halebidu', 'mysore'], ['golconda', 'masulipatnam'], ['golconda', 'raichur'], ['golconda', 'kurnool', 'penukonda', 'bangalore', 'mysore', 'coimbatore', 'madurai', 'tirunelveli', 'quilon'], ['bangalore', 'kanchi', 'madras'], ['kanchi', 'jinji', 'trichy', 'madurai'], ['masulipatnam', 'rajahmundry', 'vizag', 'kalinga', 'puri', 'cuttack', 'balasore', 'midnapore', 'satgaon', 'nadia', 'murshidabad', 'gaur'], ['kondavidu', 'udayagiri', 'chandragiri', 'kanchi'], ['calicut', 'coimbatore'], ['kamata', 'gauhati', 'nagaon', 'garhgaon'], ['ghoraghat', 'kamata'], ['sonargaon', 'chittagong'], ['egarasindur', 'sylhet'], ['tirhut', 'patna'], ['kathmandu', 'tirhut'], ['jaunpur', 'ayodhya', 'lucknow', 'kannauj'], ['jaunpur', 'varanasi'], ['kalpi', 'kalinjar', 'garha'], ['gwalior', 'kalpi'], ['ava', 'prome', 'pegu'], ['colombo', 'kandy', 'polonnaruwa', 'trinco'], ['jaffna', 'polonnaruwa'], ['pune', 'bombay'],
    ['peshawar', 'bannu', 'multan'], ['srinagar', 'leh'], ['kamata', 'punakha'], ['nagaon', 'kohima', 'imphal'], ['varanasi', 'rewa', 'garha'], ['bangalore', 'salem', 'trichy']
  ];

  /* id: [name, lon, lat, size 1-5, walls 0-3, flags p port h horses e elephants s saltpetre]. Names and sizes through the centuries are in towns_time.js */
  const C = {
    kabul: ['Kabul', 69.2, 34.55, 3, 2, 'h'], ghazni: ['Ghazni', 68.4, 33.5, 2, 2, 'h'], kandahar: ['Kandahar', 65.7, 31.6, 3, 3, 'h'], kalat: ['Kalat', 66.6, 29.0, 1, 2, ''], peshawar: ['Peshawar', 71.4, 34.0, 2, 1, 'h'], attock: ['Attock', 72.5, 33.8, 1, 2, ''], rohtas: ['Rohtas', 73.6, 32.85, 1, 2, 'h'], lahore: ['Lahore', 74.35, 31.55, 4, 2, 'h'], multan: ['Multan', 71.6, 30.1, 3, 2, 'h'], uch: ['Uch', 71.0, 29.2, 1, 1, ''], bhakkar: ['Bhakkar', 68.9, 27.7, 1, 3, ''], sehwan: ['Sehwan', 67.8, 26.4, 1, 1, ''], thatta: ['Thatta', 68.0, 24.8, 3, 1, 'p'],
    srinagar: ['Srinagar', 74.8, 34.1, 3, 1, ''], jammu: ['Jammu', 74.9, 32.7, 1, 1, ''], kangra: ['Kangra', 76.3, 32.05, 1, 3, ''], sirhind: ['Sirhind', 76.4, 30.6, 2, 1, ''], bathinda: ['Bathinda', 74.95, 30.2, 1, 2, ''],
    delhi: ['Delhi', 77.2, 28.6, 5, 3, 'h'], hansi: ['Hansi', 75.95, 29.1, 1, 2, ''], agra: ['Agra', 78.05, 27.2, 4, 3, ''], bharatpur: ['Bharatpur', 77.1, 27.15, 1, 3, ''], gwalior: ['Gwalior', 78.2, 26.15, 2, 3, ''], ajmer: ['Ajmer', 74.65, 26.4, 2, 2, ''], ranthambore: ['Ranthambore', 76.5, 25.95, 1, 3, ''], amber: ['Amber', 75.85, 27.0, 2, 2, ''], jodhpur: ['Jodhpur', 73.0, 26.3, 2, 3, 'h'], jaisalmer: ['Jaisalmer', 70.9, 26.9, 1, 3, ''], bikaner: ['Bikaner', 73.3, 28.0, 1, 2, ''], chittor: ['Chittor', 74.65, 24.9, 2, 3, ''], udaipur: ['Udaipur', 73.6, 24.55, 2, 2, ''], kota: ['Bundi', 75.7, 25.3, 1, 2, ''], badaun: ['Badaun', 79.2, 28.2, 2, 1, ''], kannauj: ['Kannauj', 79.9, 27.15, 3, 1, ''], lucknow: ['Lucknow', 81.0, 26.8, 2, 1, ''], ayodhya: ['Ayodhya', 82.2, 26.85, 2, 1, ''], kara: ['Kara', 81.6, 25.6, 3, 2, 's'], kalpi: ['Kalpi', 79.6, 26.0, 1, 2, ''], kalinjar: ['Kalinjar', 80.5, 25.0, 1, 3, ''], orchha: ['Orchha', 78.8, 25.2, 1, 2, ''], varanasi: ['Varanasi', 83.0, 25.25, 4, 1, 's'], jaunpur: ['Jaunpur', 82.6, 26.0, 3, 1, ''], gorakhpur: ['Gorakhpur', 83.6, 26.85, 1, 0, 'e'], kathmandu: ['Kathmandu', 85.3, 27.5, 2, 1, ''], gorkha: ['Gorkha', 84.2, 28.0, 1, 1, ''], almora: ['Almora', 79.7, 29.5, 1, 1, ''], garhwal: ['Srinagar (Garhwal)', 78.6, 30.3, 1, 1, ''],
    patna: ['Patna', 85.0, 25.5, 4, 1, 's'], rohtasgarh: ['Rohtasgarh', 83.9, 24.55, 1, 3, ''], munger: ['Munger', 86.3, 25.15, 2, 3, 's'], tirhut: ['Darbhanga', 85.9, 26.2, 2, 1, 's'],
    rajmahal: ['Rajmahal', 87.6, 24.95, 2, 2, ''], gaur: ['Gaur', 88.35, 24.7, 5, 2, ''], pandua: ['Pandua', 88.35, 25.35, 3, 1, ''], ekdala: ['Ekdala', 88.95, 25.75, 1, 3, ''], ghoraghat: ['Ghoraghat', 89.4, 25.1, 2, 2, ''], murshidabad: ['Murshidabad', 88.45, 24.05, 4, 1, ''], nadia: ['Nadia', 88.65, 23.45, 3, 1, ''], satgaon: ['Satgaon', 88.05, 23.05, 4, 1, 'p'], calcutta: ['Calcutta', 88.5, 22.5, 3, 2, 'p'], bishnupur: ['Bishnupur', 87.25, 23.3, 2, 2, ''], midnapore: ['Midnapore', 87.3, 22.45, 2, 1, 's'], jessore: ['Jessore', 89.3, 22.95, 2, 2, ''], dhaka: ['Dhaka', 90.3, 23.9, 4, 1, ''], sonargaon: ['Sonargaon', 90.95, 23.45, 4, 2, 'p'], egarasindur: ['Egarasindur', 90.85, 24.5, 1, 2, ''], sylhet: ['Sylhet', 91.95, 24.9, 2, 1, 'e'], bakla: ['Bakla', 90.2, 22.55, 2, 1, 'p'], bhulua: ['Bhulua', 91.15, 22.95, 1, 1, ''], chittagong: ['Chittagong', 91.9, 22.35, 3, 2, 'pe'],
    kamata: ['Kamatapur', 89.5, 26.35, 2, 2, 'e'], gauhati: ['Guwahati', 91.8, 26.25, 2, 2, 'e'], nagaon: ['Koliabor', 93.0, 26.55, 1, 1, ''], garhgaon: ['Garhgaon', 94.6, 27.0, 3, 1, 'e'], sadiya: ['Sadiya', 95.7, 27.9, 1, 1, ''], maibang: ['Maibang', 93.1, 25.3, 1, 1, 'e'], imphal: ['Imphal', 93.95, 24.8, 1, 1, 'h'], tripura: ['Udaipur (Tripura)', 91.65, 23.75, 2, 1, 'e'], mrauku: ['Mrauk U', 93.2, 20.6, 3, 2, 'p'], ava: ['Ava', 96.0, 21.8, 4, 2, ''], prome: ['Prome', 95.3, 18.9, 2, 1, ''], pegu: ['Pegu', 96.5, 17.3, 3, 1, 'p'],
    cuttack: ['Cuttack', 85.9, 20.6, 4, 2, 'e'], puri: ['Puri', 85.7, 19.85, 2, 1, 'p'], balasore: ['Balasore', 86.8, 21.4, 2, 1, 'p'], sambalpur: ['Sambalpur', 83.95, 21.55, 1, 1, 'e'], kalinga: ['Kalinganagara', 84.0, 18.75, 2, 1, ''], vizag: ['Vizagapatam', 83.2, 17.85, 2, 1, 'p'],
    ratanpur: ['Ratanpur', 82.15, 22.25, 1, 1, 'e'], garha: ['Garha', 79.95, 23.15, 2, 2, 'e'], nagpur: ['Deogarh', 79.1, 21.2, 2, 1, ''], chanda: ['Chanda', 79.3, 19.95, 1, 2, 'e'], bastar: ['Bastar', 81.9, 19.1, 1, 1, 'e'], mandu: ['Mandu', 75.4, 22.4, 2, 3, ''], ujjain: ['Ujjain', 75.8, 23.25, 3, 1, ''], chanderi: ['Chanderi', 78.1, 24.6, 1, 3, ''], raisen: ['Raisen', 77.8, 23.3, 1, 3, ''], burhanpur: ['Burhanpur', 76.25, 21.3, 2, 3, ''],
    patan: ['Patan', 72.1, 23.95, 3, 2, 'h'], ahmedabad: ['Ahmedabad', 72.7, 23.1, 4, 2, ''], cambay: ['Cambay', 72.9, 22.4, 4, 1, 'ph'], surat: ['Surat', 73.0, 21.2, 4, 1, 'p'], junagadh: ['Junagadh', 70.5, 21.55, 2, 3, 'h'], diu: ['Diu', 71.0, 20.9, 1, 2, 'p'], bhuj: ['Bhuj', 69.7, 23.3, 1, 1, 'h'], navanagar: ['Dwarka', 69.9, 22.3, 1, 1, 'p'], abu: ['Abu', 72.8, 24.75, 1, 2, ''],
    vasai: ['Vasai', 73.0, 19.65, 2, 2, 'p'], bombay: ['Bombay', 72.95, 18.85, 1, 2, 'p'], janjira: ['Janjira', 73.1, 18.05, 1, 3, 'p'], salher: ['Nashik', 73.9, 20.35, 1, 3, ''], devagiri: ['Devagiri', 75.2, 19.95, 3, 3, ''], ahmadnagar: ['Ahmadnagar', 74.8, 19.1, 2, 2, ''], pune: ['Pune', 74.0, 18.55, 2, 1, ''], raigad: ['Raigad', 73.75, 17.75, 1, 3, ''], dabhol: ['Dabhol', 73.4, 17.0, 1, 1, 'p'], kolhapur: ['Panhala', 74.35, 16.75, 2, 3, ''], solapur: ['Solapur', 75.95, 17.7, 1, 2, ''], bijapur: ['Bijapur', 75.7, 16.8, 3, 3, ''], ellichpur: ['Ellichpur', 77.5, 21.25, 2, 2, ''], nanded: ['Nanded', 77.4, 19.1, 1, 1, ''],
    gulbarga: ['Gulbarga', 76.85, 17.3, 2, 2, ''], bidar: ['Bidar', 77.6, 17.95, 3, 3, ''], golconda: ['Golconda', 78.5, 17.4, 4, 3, ''], warangal: ['Warangal', 79.6, 18.0, 3, 3, ''], raichur: ['Raichur', 77.35, 16.2, 2, 3, ''], kurnool: ['Kurnool', 78.0, 15.75, 1, 2, ''], vijayanagara: ['Vijayanagara', 76.45, 15.3, 4, 3, ''], kondavidu: ['Kondavidu', 80.2, 16.3, 2, 3, ''], rajahmundry: ['Rajahmundry', 81.8, 17.05, 2, 2, ''], masulipatnam: ['Masulipatnam', 81.2, 16.35, 2, 1, 'p'], udayagiri: ['Udayagiri', 79.4, 14.9, 1, 3, ''], chandragiri: ['Chandragiri', 79.3, 13.65, 2, 3, ''], penukonda: ['Penukonda', 77.6, 14.1, 1, 3, ''],
    goa: ['Goa', 74.05, 15.35, 2, 2, 'ph'], belgaum: ['Belgaum', 74.65, 15.95, 1, 2, ''], halebidu: ['Dwarasamudra', 76.0, 13.2, 2, 2, ''], ikkeri: ['Ikkeri', 75.2, 14.0, 2, 2, 'e'], mangalore: ['Mangalore', 75.1, 12.95, 2, 2, 'p'], chitradurga: ['Chitradurga', 76.4, 14.2, 1, 3, ''], mysore: ['Srirangapatna', 76.7, 12.35, 3, 3, 'e'], bangalore: ['Bangalore', 77.6, 12.95, 2, 2, ''],
    kanchi: ['Kanchipuram', 79.5, 12.85, 3, 1, ''], madras: ['Madras', 80.2, 13.1, 3, 2, 'p'], jinji: ['Jinji', 79.3, 12.05, 1, 3, ''], pondicherry: ['Pondicherry', 79.85, 11.75, 2, 2, 'p'], thanjavur: ['Thanjavur', 79.25, 10.75, 4, 2, ''], nagapattinam: ['Nagapattinam', 79.8, 10.75, 2, 1, 'p'], trichy: ['Tiruchirappalli', 78.55, 11.0, 2, 3, ''], madurai: ['Madurai', 78.1, 9.95, 4, 2, ''], tirunelveli: ['Tirunelveli', 77.75, 8.8, 2, 1, 'p'], coimbatore: ['Coimbatore', 77.1, 11.0, 1, 1, 'e'], ramnad: ['Ramnad', 78.8, 9.5, 1, 1, ''],
    calicut: ['Calicut', 75.95, 11.3, 3, 1, 'ph'], cochin: ['Cochin', 76.35, 10.05, 2, 1, 'p'], quilon: ['Quilon', 76.7, 8.95, 2, 1, 'p'], cannanore: ['Cannanore', 75.45, 11.95, 1, 2, 'p'],
    jaffna: ['Jaffna', 80.05, 9.6, 1, 1, 'p'], polonnaruwa: ['Polonnaruwa', 81.0, 7.95, 2, 1, 'e'], kandy: ['Kandy', 80.6, 7.35, 2, 2, 'e'], colombo: ['Colombo', 79.95, 6.9, 3, 2, 'p'], galle: ['Galle', 80.3, 6.1, 1, 2, 'p'], trinco: ['Trincomalee', 81.15, 8.7, 1, 2, 'p'],
    /* added later: always at the end, because saved games know a town by its place in this list */
    bannu: ['Bannu', 70.6, 33.0, 1, 1, 'h'], leh: ['Leh', 77.6, 34.15, 1, 2, ''], punakha: ['Punakha', 89.6, 27.5, 1, 2, ''], kohima: ['Kohima', 94.1, 25.67, 1, 1, ''], rewa: ['Rewa', 81.3, 24.4, 1, 2, ''], salem: ['Salem', 78.15, 11.8, 1, 1, '']
  };
  S.INDIA.CITIES = C; S.INDIA.RIVERS = RIVERS;

  let cached = null;
  S.buildIndia = () => {
    if (cached) return cached;
    const M = S.newMap(W, H, T.sea), n = M.n;
    const lonOf = [], latOf = [];
    /* invert the stretched projection numerically */
    const inv = (f, v, a, b) => { for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (f(m) < v) a = m; else b = m; } return (a + b) / 2; };
    for (let y = 0; y < H; y++) latOf[y] = inv((l) => -rowf(l), -y, 0, 40);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const lon = inv(colf, x + 0.5 * (y & 1), 55, 105), i = y * W + x; lonOf[i] = lon;
      if (inPoly(COAST, lon, latOf[y]) || inPoly(LANKA, lon, latOf[y])) M.t[i] = T.plain;
    }
    /* paint */
    const segD = (px, py, a, b) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
      const t = L ? S.clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L, 0, 1) : 0;
      return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy);
    };
    PAINT.forEach((p, pi) => {
      const ty = T[p[0]];
      for (let i = 0; i < n; i++) {
        if (M.t[i] === T.sea) continue;
        const lon = lonOf[i], lat = latOf[(i / W) | 0]; let d;
        if (Array.isArray(p[2][0])) { let m = 1e9; for (let k = 0; k + 1 < p[2].length; k++) m = Math.min(m, segD(lon, lat, p[2][k], p[2][k + 1])); d = m / p[3]; }
        else d = Math.hypot((lon - p[2][0]) / p[3], (lat - p[2][1]) / p[4]);
        const wob = (S.noise(lon * 1.7, lat * 1.7, 50 + pi) - 0.5) * 0.5;
        if (d + wob < 1 && S.hash(i, pi, 7) < p[1]) M.t[i] = ty;
      }
    });
    /* cities: snap to nearest free land hex (ports must touch the sea or a navigable river) */
    const cities = [], used = {};
    const seaNear = (i) => S.neighbors(M, i).some((k) => M.t[k] === T.sea);
    for (const id in C) {
      const c = C[id], [hx, hy] = toHex(c[1], c[2]), base = hy * W + hx, port = c[5].includes('p');
      let pick = -1, bd = 1e9;
      for (const i of S.within(M, base, 3)) {
        if (M.t[i] === T.sea || M.t[i] === T.peak || used[i]) continue;
        if (port && !seaNear(i) && id !== 'satgaon' && id !== 'sonargaon' && id !== 'calcutta') continue;
        const cr = S.neighbors(M, i).filter((k) => used[k]).length;
        const d = S.dist(M, base, i) + cr * 0.6 + S.hash(i, 3, 3) * 0.01;
        if (d < bd) { bd = d; pick = i; }
      }
      if (pick < 0) throw new Error('no land for city ' + id);
      used[pick] = 1; M.t[pick] = T.plain;
      cities.push({ id, i: pick, size: c[3], w: c[4], port, horse: c[5].includes('h'), ele: c[5].includes('e'), salt: c[5].includes('s') });
    }
    M.cities = cities;
    const cityAt = {}; cities.forEach((c) => (cityAt[c.id] = c));
    /* rivers */
    for (const [cls, name, pts] of RIVERS) {
      const path = [];
      for (let k = 0; k + 1 < pts.length; k++) {
        const a = toHex(pts[k][0], pts[k][1]), b = toHex(pts[k + 1][0], pts[k + 1][1]);
        for (const i of S.line(M, a[1] * W + a[0], b[1] * W + b[0])) if (path[path.length - 1] !== i) path.push(i);
      }
      for (const i of path) if (M.t[i] !== T.sea) { M.riv[i] = Math.max(M.riv[i], cls); if (M.t[i] === T.peak || M.t[i] === T.mount) M.t[i] = T.hills; else if (M.t[i] === T.desert) M.t[i] = T.farm; }
      M.rivPaths.push({ cls, name, path });
    }
    /* provinces: nearest city by land travel */
    const pq = new S.Heap(), dist = new Float32Array(n).fill(1e9);
    cities.forEach((c, k) => { dist[c.i] = 0; M.prov[c.i] = k; pq.push(0, c.i); });
    while (pq.size) {
      const i = pq.pop(); if (pq.key > dist[i]) continue;
      for (const j of S.neighbors(M, i)) {
        if (M.t[j] === T.sea || M.t[j] === T.peak) continue;
        const d = dist[i] + S.TERRAIN[M.t[j]].cost.inf + (M.riv[j] === 2 ? 1.5 : 0);
        if (d < dist[j] && d < 26) { dist[j] = d; M.prov[j] = M.prov[i]; pq.push(d, j); }
      }
    }
    /* roads: cheapest land path between neighbours on a route */
    for (const r of ROADS) for (let k = 0; k + 1 < r.length; k++) {
      const p = S.landPath(M, cityAt[r[k]].i, cityAt[r[k + 1]].i);
      if (p) { p.forEach((i) => { if (M.riv[i] !== 2 || S.hash(i, 1, 1) < 0) M.road[i] = 1; }); M.roadPaths.push(p); }
    }
    /* Bengal, Assam and Arakan lowlands where floods and fever hit outsiders */
    for (let i = 0; i < n; i++) { const lon = lonOf[i], lat = latOf[(i / W) | 0]; if (M.t[i] !== T.sea && ((lon > 87.9 && lat > 21.4 && lat < 25.9 && lon < 92.6) || (lon > 89.3 && lat >= 25.7 && lat < 27.6) || (lon > 92 && lon < 93.8 && lat < 21.6))) M.delta[i] = 1; }
    M.lonOf = lonOf; M.latOf = latOf; M.westSea = (i) => lonOf[i] < 77.5;
    cached = M; return M;
  };
  /* Simple land route used only to lay roads */
  S.landPath = (M, a, b) => {
    const D = new Float32Array(M.n).fill(1e9), P = new Int32Array(M.n).fill(-1), q = new S.Heap(); D[a] = 0; q.push(0, a);
    while (q.size) {
      const i = q.pop(); if (i === b) break; if (q.key > D[i] + 1e-3) continue;
      for (const j of S.neighbors(M, i)) {
        const t = M.t[j]; if (t === T.sea || t === T.peak) continue;
        const d = D[i] + (M.road[j] ? 0.6 : [9, 1, 1, 1.8, 2, 4, 1.8, 2.6, 9][t]) + (M.riv[j] === 2 ? 2.5 : M.riv[j] ? 0.5 : 0);
        if (d < D[j]) { D[j] = d; P[j] = i; q.push(d, j); }
      }
    }
    if (D[b] > 1e8) return null;
    const out = [b]; while (out[0] !== a) out.unshift(P[out[0]]); return out;
  };
})();
