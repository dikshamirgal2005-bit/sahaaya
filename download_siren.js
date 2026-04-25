const fs = require('fs');
const https = require('https');
const path = require('path');

const dir = path.join(__dirname, 'assets', 'sounds');
const file = fs.createWriteStream(path.join(dir, 'siren.mp3'));

const options = {
  hostname: 'cdn.pixabay.com',
  path: '/download/audio/2022/03/15/audio_2d810a9a46.mp3?filename=police-siren-loop-10332.mp3',
  method: 'GET',
  headers: {
    'User-Agent': 'Mozilla/5.0'
  }
};

https.get(options, function(response) {
  if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
    // Handle redirect
    https.get(response.headers.location, function(res2) {
      res2.pipe(file);
      file.on('finish', function() { file.close(() => console.log('Downloaded MP3')); });
    });
  } else {
    response.pipe(file);
    file.on('finish', function() { file.close(() => console.log('Downloaded MP3')); });
  }
}).on('error', function(err) {
  console.error(err);
});
