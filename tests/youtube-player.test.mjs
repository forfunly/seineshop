import test from 'node:test';
import assert from 'node:assert/strict';
import {homepageVideos, nextHomepageVideo, youtubeVideo} from '../app/lib/homepage-content.js';

const values = ['abcdefghijk', 'lmnopqrstuv', 'wxyzABCDEFG'].map((id, index) => ({url: `https://youtu.be/${id}`, title: `Clip ${index + 1}`}));

test('portrait playlist keeps merchant order, deduplicates IDs and stops at its end or when continuous play is disabled', () => {
  const videos = homepageVideos([values[0], {url: 'https://invalid.test', title: 'Bad'}, values[1], values[0], values[2]]);
  assert.deepEqual(videos.map((v) => v.title), ['Clip 1', 'Clip 2', 'Clip 3']);
  assert.equal(nextHomepageVideo(videos, videos[0].id, true), videos[1].id);
  assert.equal(nextHomepageVideo(videos, videos[1].id, true), videos[2].id);
  assert.equal(nextHomepageVideo(videos, videos[2].id, true), null);
  assert.equal(nextHomepageVideo(videos, videos[0].id, false), null);
  assert.equal(nextHomepageVideo(videos, 'unknown', true), null);
  assert.deepEqual(homepageVideos(null), []);
});

test('optional posters accept local/Shopify HTTPS images and never discard a valid video for a bad poster', () => {
  for (const poster of ['/images/clip.webp', 'https://cdn.shopify.com/s/files/clip.webp']) assert.equal(youtubeVideo({...values[0], poster}).poster, poster);
  assert.equal(youtubeVideo({...values[0], poster: 'https://www.seineshop.com/clip.webp'}).poster, '/clip.webp');
  for (const poster of ['https://[', '//other.test/img', 'relative-image.jpg', 'https://other.test/img', 'https://user@cdn.shopify.com/img', 'http://cdn.shopify.com/img', 'https://cdn.shopify.com:444/img']) {
    const video = youtubeVideo({...values[0], poster});
    assert.equal(video.id, 'abcdefghijk'); assert.equal(video.poster, null);
  }
});

test('related products use local canonical product paths and optional safe images only', () => {
  const product = {handle: 'real-product', title: 'Actual product', image: 'https://cdn.shopify.com/s/files/product.webp'};
  assert.deepEqual(youtubeVideo({...values[0], product}).product, {href: '/products/real-product', title: 'Actual product', image: product.image});
  for (const handle of ['https://other.test', '../admin', 'real?x=1', '/products/real', '']) assert.equal(youtubeVideo({...values[0], product: {...product, handle}}).product, null);
  assert.equal(youtubeVideo({...values[0], product: {...product, image: 'https://other.test/image'}}).product.image, null);
});

let version = 0;
async function environment(run) {
  const previous = {window: globalThis.window, document: globalThis.document};
  const scripts = []; const listeners = new Map(); const instances = [];
  const document = {
    hidden: false,
    createElement: (tag) => ({tag, remove() {this.removed = true;}}),
    head: {appendChild: (node) => scripts.push(node)},
    addEventListener: (name, listener) => listeners.set(name, listener),
    removeEventListener: (name, listener) => {if (listeners.get(name) === listener) listeners.delete(name);},
  };
  class Player {
    constructor(iframe, options) {this.iframe = iframe; this.events = options.events; this.destroyed = 0; this.paused = 0; this.played = 0; instances.push(this);}
    playVideo() {this.played++;}
    pauseVideo() {this.paused++;}
    destroy() {this.destroyed++;}
    emit(name, data) {this.events[name]?.({target: this, data});}
  }
  const window = {location: {origin: 'http://localhost:3090'}};
  Object.assign(globalThis, {window, document});
  const module = await import(`../app/lib/youtube-player.client.js?test=${++version}`);
  try {await run({module, window, document, scripts, listeners, instances, Player});}
  finally {Object.assign(globalThis, previous);}
}

test('SDK is requested only on demand, shared by concurrent starts and retriable after load failure', async () => environment(async ({module, window, scripts, Player}) => {
  assert.equal(scripts.length, 0);
  const first = module.loadYouTubeApi(); const second = module.loadYouTubeApi();
  assert.equal(first, second); assert.equal(scripts.length, 1);
  scripts[0].onerror(); await assert.rejects(first); assert.equal(scripts[0].removed, true);
  const retry = module.loadYouTubeApi(); assert.equal(scripts.length, 2);
  window.YT = {Player}; window.onYouTubeIframeAPIReady();
  assert.equal(await retry, window.YT); assert.equal(await module.loadYouTubeApi(), window.YT);
}));

test('player events advance once, unblock after playing, pause on hidden and release iframe/listeners on abort', async () => environment(async ({module, window, document, listeners, instances, Player}) => {
  window.YT = {Player};
  const host = {children: [], replaceChildren(...children) {this.children = children;}};
  const controller = new AbortController(); let ready = 0; let ended = 0; let blocked = 0; let playing = 0;
  await module.mountYouTubePlayer(host, youtubeVideo(values[0]), {onReady: () => ready++, onEnded: () => ended++, onBlocked: () => blocked++, onPlaying: () => playing++}, controller.signal);
  const player = instances[0]; const url = new URL(player.iframe.src);
  assert.equal(url.origin, 'https://www.youtube-nocookie.com');
  assert.equal(url.searchParams.get('origin'), window.location.origin); assert.equal(url.searchParams.get('playsinline'), '1');
  assert.equal(url.searchParams.get('iv_load_policy'), '3');
  player.emit('onReady'); assert.equal(ready, 1); assert.equal(player.played, 1);
  player.emit('onAutoplayBlocked'); player.emit('onStateChange', 1); assert.equal(blocked, 1); assert.equal(playing, 1);
  player.emit('onStateChange', 0); player.emit('onStateChange', 0); assert.equal(ended, 1);
  document.hidden = true; listeners.get('visibilitychange')(); assert.equal(player.paused, 1);
  controller.abort(); assert.equal(player.destroyed, 1); assert.equal(host.children.length, 0); assert.equal(listeners.size, 0);
  player.emit('onStateChange', 0); assert.equal(ended, 1);
}));

test('a cancelled pending start creates no stale player; a playback error destroys its player', async () => environment(async ({module, window, instances, Player}) => {
  const host = {replaceChildren() {}};
  const controller = new AbortController();
  const pending = module.mountYouTubePlayer(host, youtubeVideo(values[0]), {}, controller.signal);
  controller.abort(); window.YT = {Player}; window.onYouTubeIframeAPIReady(); await pending;
  assert.equal(instances.length, 0);
  const next = new AbortController(); let errors = 0;
  await module.mountYouTubePlayer(host, youtubeVideo(values[1]), {onError: () => errors++}, next.signal);
  instances[0].emit('onError'); assert.equal(errors, 1); assert.equal(instances[0].destroyed, 1);
  next.abort(); assert.equal(instances[0].destroyed, 1);
}));

test('Shorts that silently loop advance once and release the progress watcher on abort', async () => environment(async ({module, window, instances, Player}) => {
  window.YT = {Player};
  const controller = new AbortController(); let ended = 0;
  await module.mountYouTubePlayer({replaceChildren() {}}, youtubeVideo(values[0]), {onEnded: () => ended++}, controller.signal);
  const player = instances[0]; let time = 33.6;
  player.getPlayerState = () => 1;
  player.getDuration = () => 34;
  player.getCurrentTime = () => time;
  try {
    player.emit('onReady');
    await new Promise(resolve => setTimeout(resolve, 300));
    time = 0.1;
    await new Promise(resolve => setTimeout(resolve, 300));
    assert.equal(ended, 1);
    player.emit('onStateChange', 0);
    assert.equal(ended, 1);
  } finally {controller.abort();}
}));

test('hover previews mute before playing, loop without advancing, and clean up on unmount', async () => environment(async ({module, window, instances, Player}) => {
  window.YT = {Player};
  const controller = new AbortController(); let ended = 0;
  const host = {children: [], replaceChildren(...children) {this.children = children;}};
  await module.mountYouTubePlayer(host, {...youtubeVideo(values[0]), preview: true}, {onEnded: () => ended++}, controller.signal);
  const player = instances[0]; const calls = [];
  player.mute = () => calls.push('mute');
  player.playVideo = () => calls.push('play');
  const url = new URL(player.iframe.src);
  assert.equal(url.searchParams.get('mute'), '1');
  assert.equal(url.searchParams.get('controls'), '1');
  assert.equal(url.searchParams.get('playlist'), null);
  assert.equal(url.searchParams.get('loop'), '0');
  player.emit('onReady');
  assert.deepEqual(calls, ['mute', 'play']);
  player.emit('onStateChange', 0);
  assert.equal(ended, 0);
  assert.deepEqual(calls, ['mute', 'play', 'play']);
  controller.abort();
  assert.equal(player.destroyed, 1);
  assert.equal(host.children.length, 0);
}));


test('a prepared player buffers once silently, pauses until hover and promotes to sound without reloading', async () => environment(async ({module, window, instances, Player}) => {
  window.YT = {Player};
  const abort = new AbortController();
  const host = {children: [], replaceChildren(...children) {this.children = children;}};
  const control = await module.mountYouTubePlayer(host, {...youtubeVideo(values[0]), playback: 'idle', prebuffer: true}, {}, abort.signal);
  const player = instances[0];
  const iframe = host.children[0];
  const calls = [];
  player.mute = () => calls.push('mute');
  player.unMute = () => calls.push('unmute');
  player.playVideo = () => calls.push('play');
  player.pauseVideo = () => calls.push('pause');
  assert.equal(new URL(iframe.src).searchParams.get('autoplay'), '0');
  player.emit('onReady');
  assert.deepEqual(calls, ['mute', 'play']);
  player.emit('onStateChange', 1);
  assert.deepEqual(calls, ['mute', 'play', 'pause']);
  control.setPlayback('preview');
  control.setPlayback('idle');
  control.setPlayback('preview');
  control.setPlayback('full');
  assert.deepEqual(calls, ['mute', 'play', 'pause', 'mute', 'play', 'pause', 'mute', 'play', 'unmute', 'play']);
  assert.equal(instances.length, 1);
  assert.equal(host.children[0], iframe);
  assert.equal(player.destroyed, 0);
  control.setPlayback('idle');
  player.emit('onStateChange', 1);
  assert.equal(calls.at(-1), 'pause');
  abort.abort();
  assert.equal(player.destroyed, 1);
}));


test('the iframe starts loading while the SDK is pending and abort immediately clears it', async () => environment(async ({module, window, instances, Player}) => {
  const host = {children: [], replaceChildren(...children) {this.children = children;}};
  const abort = new AbortController();
  const pending = module.mountYouTubePlayer(host, youtubeVideo(values[0]), {}, abort.signal);
  assert.equal(host.children.length, 1);
  assert.match(host.children[0].src, /^https:\/\/www.youtube-nocookie.com\/embed\//);
  assert.equal(instances.length, 0);
  abort.abort();
  assert.equal(host.children.length, 0);
  window.YT = {Player}; window.onYouTubeIframeAPIReady();
  await pending;
  assert.equal(instances.length, 0);
}));

test('desktop preparation waits for page load and idle, respects data saving and cleans up', async () => environment(async ({module, window, document, listeners}) => {
  const events = new Map(); const tasks = new Map(); let next = 0; let prepared = 0;
  window.addEventListener = (name, fn) => events.set(name, fn);
  window.removeEventListener = (name, fn) => {if (events.get(name) === fn) events.delete(name);};
  window.requestIdleCallback = (fn) => {tasks.set(++next, fn); return next;};
  window.cancelIdleCallback = (id) => tasks.delete(id);
  window.matchMedia = () => ({matches: true});
  window.navigator = {connection: {saveData: false}};
  document.readyState = 'loading';
  const stop = module.prepareYouTubeOnIdle(() => prepared++);
  assert.equal(tasks.size, 0);
  document.readyState = 'complete'; events.get('load')();
  assert.equal(tasks.size, 1); assert.equal(prepared, 0);
  tasks.get(1)(); assert.equal(prepared, 1);
  listeners.get('visibilitychange')(); assert.equal(prepared, 1);
  stop(); assert.equal(tasks.size, 0); assert.equal(listeners.size, 0);
  const cancelled = module.prepareYouTubeOnIdle(() => prepared++);
  const late = tasks.get(2); cancelled(); late(); assert.equal(prepared, 1);
  for (const connection of [{saveData: true}, {effectiveType: '2g'}, {effectiveType: 'slow-2g'}]) {
    window.navigator.connection = connection;
    module.prepareYouTubeOnIdle(() => prepared++)();
    assert.equal(tasks.size, 0);
  }
  window.navigator.connection = {};
  window.matchMedia = () => ({matches: false});
  module.prepareYouTubeOnIdle(() => prepared++)();
  assert.equal(tasks.size, 0);
}));
