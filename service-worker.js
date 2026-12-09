const CACHE = 'fate-v87';
const FILES = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './manifest.json',
  './Favicon-16.png',
  './Favicon-32.png',
  './Favicon-180.png',
  './Favicon-192.png',
  './Favicon-512.png',
  './Background.png',
  './wheel.png',
  './Arrow.png',
  './Cristal.png',
  './Icons/Profile.png',
  './Icons/box.png',
  './Font/Philosopher-Regular.ttf',
  './Font/Philosopher-Bold.ttf',
  './Font/Philosopher-Italic.ttf',
  './Font/Philosopher-BoldItalic.ttf',
  './Icons/Home.png',
  './Icons/Daily.png',
  './Icons/Gift.png',
  './Icons/Shop.png',
  './Icons/Achive.png',
  './Icons/Destiny.png',
  './Icons/TrueOrLie.png',
  './Icons/Love.png',
  './Goddess/Ramilya1.png',
  './Goddess/Ramilya4.png',
  './Goddess/Ramilya5.png',
  './Goddess/Ramilya9.png',
  './Goddess/Ramilya11.png',
  './Goddess/Ramilya12.png',
  './Goddess/Ramilya8.png',
  './Goddess/Ramilya3.png',
  './Goddess/Ramilya2.png',
  './Goddess/Ramilya10.png',
  './Goddess/Ramilya6.png',
  './Goddess/Ramilya7.png',
  './Goddess/Ramilya13.png',
  './Backgrounds/Новый год.png',
  './Backgrounds/Розовое таро.png',
  './Backgrounds/Вампирская готика.png',
  './Backgrounds/Небесная магия.png',
  './Backgrounds/Волшебный лес.png',
  './Icon/Nature1.png',
  './Icon/Nature2.png',
  './Icon/Nature3.png',
  './Icon/Nature4.png',
  './Icon/Nature5.png',
  './Icon/Gotick1.png',
  './Icon/Gotick2.png',
  './Icon/Gotick3.png',
  './Icon/Gotick4.png',
  './Icon/Gotick5.png',
  './Icon/NewYear1.png',
  './Icon/NewYear2.png',
  './Icon/NewYear3.png',
  './Icon/NewYear4.png',
  './Icon/NewYear5.png',
  './Icon/Pink1.png',
  './Icon/Pink2.png',
  './Icon/Pink3.png',
  './Icon/Pink4.png',
  './Icon/Pink5.png',
  './Icon/Sky1.png',
  './Icon/Sky2.png',
  './Icon/Sky3.png',
  './Icon/Sky4.png',
  './Icon/Sky5.png',
  './Wheel/NatureWhell.png',
  './Wheel/NatureArrow.png',
  './Wheel/PinkWhell.png',
  './Wheel/PinkArrow.png',
  './Wheel/SkyWhell.png',
  './Wheel/SkyArrow.png',
  './Wheel/VampireWhell.png',
  './Wheel/VampireArrow.png',
  './data/horoscope.txt'
];

self.addEventListener('install', event => event.waitUntil(
  caches.open(CACHE)
    .then(cache => cache.addAll(FILES))
    .then(() => self.skipWaiting())
));

self.addEventListener('activate', event => event.waitUntil(
  caches.keys()
    .then(keys => Promise.all(
      keys.filter(key => key.startsWith('fate-') && key !== CACHE)
        .map(key => caches.delete(key))
    ))
    .then(() => self.clients.claim())
));

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  if (new URL(event.request.url).pathname.endsWith('/data/horoscope.txt')) {
    event.respondWith(
      fetch(event.request, {cache: 'no-cache'})
        .then(response => {
          if (!response.ok) return response;
          return caches.open(CACHE)
            .then(cache => cache.put(event.request, response.clone()).then(() => response));
        })
        .catch(error => caches.open(CACHE)
          .then(cache => cache.match(event.request))
          .then(response => {
            if (response) return response;
            throw error;
          }))
    );
    return;
  }
  event.respondWith(
    caches.open(CACHE)
      .then(cache => cache.match(event.request))
      .then(response => response || fetch(event.request))
  );
});