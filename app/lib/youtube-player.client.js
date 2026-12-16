// The official IFrame API is requested only after a visitor starts a video.
let apiRequest;

export function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiRequest) return apiRequest;
  apiRequest = new Promise((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    const script = document.createElement('script');
    let timer;
    const cleanup = () => {
      clearTimeout(timer);
      if (window.onYouTubeIframeAPIReady === ready) window.onYouTubeIframeAPIReady = previous;
      script.onerror = null;
    };
    const fail = () => {cleanup(); script.remove(); reject(new Error('Video player unavailable'));};
    const ready = () => {
      cleanup();
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error('Video player unavailable'));
      if (typeof previous === 'function') previous();
    };
    window.onYouTubeIframeAPIReady = ready;
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = fail;
    timer = setTimeout(fail, 15000);
    document.head.appendChild(script);
  }).catch((error) => {apiRequest = undefined; throw error;});
  return apiRequest;
}

export async function mountYouTubePlayer(host, video, callbacks, signal) {
  const api = await loadYouTubeApi();
  if (signal.aborted) return;
  const iframe = document.createElement('iframe');
  const url = new URL(video.embed);
  url.searchParams.set('enablejsapi', '1');
  url.searchParams.set('autoplay', '1');
  url.searchParams.set('playsinline', '1');
  url.searchParams.set('iv_load_policy', '3');
  url.searchParams.set('origin', window.location.origin);
  iframe.src = url.href;
  iframe.title = video.title;
  iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  host.replaceChildren(iframe);
  let player;
  let destroyed = false;
  let ended = false;
  let readyTimer;
  const visible = (callback) => (...args) => {if (!destroyed && !signal.aborted) callback?.(...args);};
  const pauseHidden = () => {if (document.hidden && !destroyed) player?.pauseVideo();};
  const destroy = () => {
    if (destroyed) return;
    destroyed = true;
    clearTimeout(readyTimer);
    signal.removeEventListener('abort', destroy);
    document.removeEventListener('visibilitychange', pauseHidden);
    try {player?.destroy();} finally {host.replaceChildren();}
  };
  signal.addEventListener('abort', destroy, {once: true});
  document.addEventListener('visibilitychange', pauseHidden);
  try {
    readyTimer = setTimeout(() => {visible(callbacks.onError)(); destroy();}, 15000);
    player = new api.Player(iframe, {events: {
      onReady: visible((event) => {clearTimeout(readyTimer); callbacks.onReady?.(); event.target.playVideo();}),
      onStateChange: visible((event) => {
        if (event.data === 1) {ended = false; callbacks.onPlaying?.();}
        if (event.data === 0 && !ended) {ended = true; callbacks.onEnded?.();}
      }),
      onAutoplayBlocked: visible(callbacks.onBlocked),
      onError: visible(() => {callbacks.onError?.(); destroy();}),
    }});
  } catch (error) {destroy(); throw error;}
  return destroy;
}
