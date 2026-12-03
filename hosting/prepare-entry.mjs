import {existsSync,readFileSync,writeFileSync} from 'node:fs';

const config=new URL('./.private-park.json',import.meta.url);
if(!existsSync(config))throw Error('Konfigurasi pintu permainan perlu dipulihkan sebelum penerbitan.');
const {entry,pass}=JSON.parse(readFileSync(config,'utf8'));
if(!/^[a-z0-9-]{1,64}$/.test(entry)||!/^[A-Za-z0-9_-]{43}$/.test(pass))throw Error('Konfigurasi pintu permainan belum valid.');
const page=readFileSync(new URL('../index.html',import.meta.url),'utf8').replace('<head>',
  '<head>\n  <meta name="robots" content="noindex,nofollow,noarchive">\n  <meta name="referrer" content="no-referrer">\n  <meta name="park-entry" content="'+pass+'">');
writeFileSync(new URL('../'+entry+'.html',import.meta.url),page);
