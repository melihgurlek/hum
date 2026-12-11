<script lang="ts">
  import { onMount } from 'svelte'
  import { back, copyToastDetails, go, startListening, ui } from './lib/state.svelte'
  import Sidebar from './lib/components/Sidebar.svelte'
  import TabBar from './lib/components/TabBar.svelte'
  import PlayerBar from './lib/components/PlayerBar.svelte'
  import Home from './lib/views/Home.svelte'
  import Search from './lib/views/Search.svelte'
  import Library from './lib/views/Library.svelte'
  import Settings from './lib/views/Settings.svelte'
  import NowPlaying from './lib/views/NowPlaying.svelte'
  import PlaylistView from './lib/views/PlaylistView.svelte'
  import ArtistView from './lib/views/ArtistView.svelte'
  import AlbumView from './lib/views/AlbumView.svelte'
  import AddMenu from './lib/components/AddMenu.svelte'

  onMount(() => {
    startListening()
  })

  function keys(e: KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      go('search')
    }
    if (e.altKey && e.key === 'ArrowLeft') {
      e.preventDefault()
      back()
    }
  }
  // The webview's own menu (Reload, Back, Inspect Element) isn't hum's. Text fields and selected
  // text keep it for copy and paste; rows and cards open their own menu before this runs.
  function contextMenu(e: MouseEvent) {
    const t = e.target as HTMLElement | null
    if (t?.closest('input, textarea, [contenteditable]')) return
    if (window.getSelection()?.toString()) return
    e.preventDefault()
  }
  // Mouse "back" side button.
  function mouse(e: MouseEvent) {
    if (e.button === 3) {
      e.preventDefault()
      back()
    }
  }
</script>

<svelte:window onkeydown={keys} onmouseup={mouse} oncontextmenu={contextMenu} />

<div class="app">
  <div class="side"><Sidebar /></div>
  <main>
    {#if ui.view === 'home'}<Home />
    {:else if ui.view === 'search'}<Search />
    {:else if ui.view === 'library'}<Library />
    {:else if ui.view === 'playlist'}<PlaylistView />
    {:else if ui.view === 'artist'}{#key ui.artistId}<ArtistView />{/key}
    {:else if ui.view === 'album'}{#key ui.albumId}<AlbumView />{/key}
    {:else}<Settings />{/if}
    {#if ui.nowPlayingOpen}<NowPlaying />{/if}
  </main>
  <div class="player"><PlayerBar /></div>
  <div class="tabbar"><TabBar /></div>
  <!-- Phone: a solid strip under the status bar; the artist page lets its banner show there. -->
  <div class="statusbar" class:clear={ui.view === 'artist' && !ui.nowPlayingOpen}></div>
  <AddMenu />
  {#if ui.toast}
    <div class="toast" role="status">
      <span>{ui.toast}</span>
      {#if ui.toastDetails}<button class="copy" onclick={copyToastDetails}>Copy details</button>{/if}
    </div>
  {/if}
</div>

<style>
  .app {
    height: 100%;
    display: grid;
    grid-template-columns: 240px 1fr;
    grid-template-rows: 1fr auto;
  }
  main {
    position: relative;
    min-width: 0;
    min-height: 0;
  }
  .player {
    grid-column: 1 / -1;
  }
  .toast {
    position: fixed;
    left: 50%;
    bottom: 100px;
    transform: translateX(-50%);
    background: var(--text);
    color: var(--bg);
    padding: 12px 18px;
    border-radius: var(--r-md);
    font-weight: 600;
    max-width: min(90vw, 640px);
    z-index: 60;
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .copy {
    flex: none;
    min-height: 32px;
    padding: 0 12px;
    border-radius: 999px;
    font-weight: 700;
    color: var(--bg);
    background: color-mix(in srgb, var(--bg) 14%, transparent);
  }
  @media (hover: hover) {
    .copy:hover {
      background: color-mix(in srgb, var(--bg) 24%, transparent);
    }
  }
  .side {
    display: contents;
  }
  .tabbar,
  .statusbar {
    display: none;
  }
  @media (max-width: 860px) {
    .app {
      grid-template-columns: 72px 1fr;
    }
  }
  /* Phone: one column, the mini player and the tab bar at the bottom, clear of the status bar. */
  @media (max-width: 640px) {
    .app {
      grid-template-columns: 1fr;
      grid-template-rows: 1fr auto auto;
    }
    .statusbar {
      display: block;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: env(safe-area-inset-top);
      z-index: 6;
      background: var(--bg);
      transition: background 0.2s;
    }
    .statusbar.clear {
      background: transparent;
    }
    .side {
      display: none;
    }
    .tabbar {
      display: block;
      grid-column: 1 / -1;
    }
    .toast {
      bottom: calc(140px + env(safe-area-inset-bottom));
      max-width: calc(100vw - 32px);
      font-size: 14px;
    }
  }
</style>
