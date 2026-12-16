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
  url.searchParams.set('loop', video.preview ? '1' : '0');
  if (video.preview) {url.searchParams.set('mute', '1'); url.searchParams.set('playlist', video.id); url.searchParams.set('controls', '0');}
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
  let progressTimer;
  let previousTime = 0;
  const finish = () => {if (!ended && !destroyed && !signal.aborted) {ended = true; callbacks.onEnded?.();}};
  // Some Shorts silently loop without emitting ENDED. Detect the natural wrap.
  const checkProgress = () => {
    if (document.hidden || destroyed || signal.aborted || player?.getPlayerState?.() !== 1) return;
    const current = player.getCurrentTime();
    const duration = player.getDuration();
    if (!video.preview && duration > 2 && previousTime >= duration - 1 && current < 1) finish();
    previousTime = current;
  };
  const visible = (callback) => (...args) => {if (!destroyed && !signal.aborted) callback?.(...args);};
  const pauseHidden = () => {if (document.hidden && !destroyed) player?.pauseVideo();};
  const destroy = () => {
    if (destroyed) return;
    destroyed = true;
    clearTimeout(readyTimer);
    clearInterval(progressTimer);
    signal.removeEventListener('abort', destroy);
    document.removeEventListener('visibilitychange', pauseHidden);
    try {player?.destroy();} finally {host.replaceChildren();}
  };
  signal.addEventListener('abort', destroy, {once: true});
  document.addEventListener('visibilitychange', pauseHidden);
  try {
    readyTimer = setTimeout(() => {visible(callbacks.onError)(); destroy();}, 15000);
    player = new api.Player(iframe, {events: {
      onReady: visible((event) => {clearTimeout(readyTimer); progressTimer = setInterval(checkProgress, 250); callbacks.onReady?.(); if (video.preview) event.target.mute(); else event.target.unMute?.(); event.target.playVideo();}),
      onStateChange: visible((event) => {
        if (event.data === 1) callbacks.onPlaying?.();
        if (event.data === 0) {if (video.preview) event.target.playVideo(); else finish();}
      }),
      onAutoplayBlocked: visible(callbacks.onBlocked),
      onError: visible(() => {callbacks.onError?.(); destroy();}),
    }});
  } catch (error) {destroy(); throw error;}
  return destroy;
}
