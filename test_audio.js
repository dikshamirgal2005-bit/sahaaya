const https = require('https');

const urls = [
  'https://actions.google.com/sounds/v1/alarms/police_siren.mp3',
  'https://cdn.pixabay.com/download/audio/2022/03/15/audio_2d810a9a46.mp3'
];

urls.forEach(url => {
  https.get(url, (res) => {
    console.log(`${url} -> status ${res.statusCode}, type: ${res.headers['content-type']}`);
  }).on('error', (e) => {
    console.error(e);
  });
});
