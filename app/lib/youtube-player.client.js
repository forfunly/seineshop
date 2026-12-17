// Prepare the official API near the video rail; retain each warmed player across hover and click.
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
  if (signal.aborted) return;
  const apiPromise = loadYouTubeApi();
  const iframe = document.createElement('iframe');
  const url = new URL(video.embed);
  url.searchParams.set('enablejsapi', '1');
  url.searchParams.set('autoplay', video.playback === 'idle' ? '0' : '1');
  url.searchParams.set('playsinline', '1');
  url.searchParams.set('loop', '0');
  url.searchParams.set('controls', '1');
  url.searchParams.set('mute', video.playback === 'full' || !video.playback && !video.preview ? '0' : '1');
  url.searchParams.set('iv_load_policy', '3');
  url.searchParams.set('origin', window.location.origin);
  iframe.src = url.href;
  iframe.title = video.title;
  iframe.tabIndex = video.playback === 'full' || !video.playback && !video.preview ? 0 : -1;
  iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  host.replaceChildren(iframe);
  // Start the frame and SDK together instead of waiting for the SDK round trip.
  const cancelPending = () => host.replaceChildren();
  signal.addEventListener('abort', cancelPending, {once: true});
  let api;
  try {api = await apiPromise;}
  catch (error) {if (!signal.aborted) host.replaceChildren(); throw error;}
  finally {signal.removeEventListener('abort', cancelPending);}
  if (signal.aborted) return;
  let player;
  let ready = false;
  let warming = video.playback === 'idle' && video.prebuffer === true;
  let playback = video.playback || (video.preview ? 'preview' : 'full');
  const setPlayback = (mode) => {
    playback = mode;
    if (!ready || destroyed || signal.aborted) return;
    iframe.tabIndex = mode === 'full' ? 0 : -1;
    if (mode === 'idle') {
      if (warming && !document.hidden) {player.mute(); player.playVideo();}
      else player.pauseVideo();
      return;
    }
    warming = false;
    ended = false;
    if (mode === 'preview') player.mute(); else player.unMute?.();
    player.playVideo();
  };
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
    if (playback === 'full' && duration > 2 && previousTime >= duration - 1 && current < 1) finish();
    previousTime = current;
  };
  const visible = (callback) => (...args) => {if (!destroyed && !signal.aborted) callback?.(...args);};
  const pauseHidden = () => {if (document.hidden && !destroyed) {setPlayback('idle'); callbacks.onPause?.();}};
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
      onReady: visible(() => {clearTimeout(readyTimer); ready = true; progressTimer = setInterval(checkProgress, 250); callbacks.onReady?.(); setPlayback(playback);}),
      onStateChange: visible((event) => {
        if (event.data === 1) {if (playback === 'idle') {warming = false; event.target.pauseVideo();} else callbacks.onPlaying?.();}
        if (event.data === 0) {if (playback === 'preview') event.target.playVideo(); else if (playback === 'full') finish();}
      }),
      onAutoplayBlocked: visible(callbacks.onBlocked),
      onError: visible(() => {callbacks.onError?.(); destroy();}),
    }});
  } catch (error) {destroy(); throw error;}
  destroy.setPlayback = setPlayback;
  return destroy;
}

// Warm only two desktop clips after page load, without competing with the hero.
export function prepareYouTubeOnIdle(prepare) {
  if (!window.matchMedia('(any-hover: hover) and (prefers-reduced-motion: no-preference)').matches ||
    window.navigator?.connection?.saveData || /^(slow-)?2g$/.test(window.navigator?.connection?.effectiveType || '')) return () => {};
  let idle;
  let timer;
  let stopped = false;
  let scheduled = false;
  const run = () => {if (!stopped && !document.hidden) {stopped = true; prepare();}};
  const schedule = () => {
    if (stopped || scheduled || document.hidden || document.readyState !== 'complete') return;
    scheduled = true;
    const task = () => {scheduled = false; run();};
    if (window.requestIdleCallback) idle = window.requestIdleCallback(task, {timeout: 1500});
    else timer = setTimeout(task, 500);
  };
  window.addEventListener('load', schedule, {once: true});
  document.addEventListener('visibilitychange', schedule);
  schedule();
  return () => {
    stopped = true;
    clearTimeout(timer);
    if (idle !== undefined) window.cancelIdleCallback?.(idle);
    window.removeEventListener('load', schedule);
    document.removeEventListener('visibilitychange', schedule);
  };
}
