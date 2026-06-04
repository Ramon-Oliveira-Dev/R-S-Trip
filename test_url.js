import http from 'http';
import https from 'https';

https.get('https://ais-pre-zsrn53cunwn36e6lbcak6z-90978133043.us-west1.run.app/', (res) => {
  console.log('Status Code:', res.statusCode);
  res.on('data', d => process.stdout.write(d));
}).on('error', e => console.error(e));
