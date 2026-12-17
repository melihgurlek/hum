<script lang="ts">
  import { api, img, type ArtistPage, type Track } from '../api'
  import { copyLink, loadArtist, playArtistRadio, playList, prefetchOnHover, ui } from '../state.svelte'
  import Icon from '../components/Icon.svelte'
  import TrackRow from '../components/TrackRow.svelte'
  import AlbumCard from '../components/AlbumCard.svelte'
  import BackButton from '../components/BackButton.svelte'

  let artist = $state<ArtistPage | null>(null)
  let failed = $state(false)
  /** All the artist's songs, most played first; the five top songs are only its head. */
  let songs = $state<Track[] | null>(null)

  function load() {
    const id = ui.artistId
    if (!id) return
    failed = false
    loadArtist(id)
      .then((a) => {
        if (ui.artistId !== id) return
        artist = a
        if (a.songs) api.ytPlaylist(a.songs).then((t) => {
          if (ui.artistId === id && t.length) songs = t
        }, () => {})
      })
      .catch(() => {
        if (ui.artistId === id) failed = true
      })
  }
  load()

  /** Play from the `i`th top song on through all their songs, so Play doesn't run out after five. */
  function playTop(i: number) {
    if (!artist) return
    const j = songs?.findIndex((t) => t.id === artist!.top[i].id) ?? -1
    if (songs && j >= 0) playList(songs, j, artist.name)
    else playList(artist.top, i, artist.name)
  }
</script>

<div class="page scroll">
  <BackButton />
  {#if artist}
    <header class="hero" class:plain={!artist.banner}>
      {#if artist.banner}<img class="banner" src={img(artist.banner)} alt="" />{/if}
      <div class="shade"></div>
      <div class="who">
        <h1>{artist.name}</h1>
        {#if artist.subscribers}<p class="subs">{artist.subscribers} subscribers</p>{/if}
      </div>
    </header>

    <div class="actions">
      <button class="primary" disabled={!artist.top.length} use:prefetchOnHover={artist.top[0]?.id} onclick={() => playTop(0)}>
        <Icon name="play" size={16} /><span class="trim">Play</span>
      </button>
      <button class="secondary" onclick={() => artist && playArtistRadio(artist.id, artist.name)}>
        <Icon name="radio" size={16} /><span class="trim">Radio</span>
      </button>
      <button class="icon-btn" aria-label="Copy link to this artist" title="Copy link" onclick={() => artist && copyLink('artist', artist.id)}>
        <Icon name="link" size={20} />
      </button>
    </div>

    {#if artist.top.length}
      <section>
        <h2>Top songs</h2>
        <div class="list">
          {#each artist.top as t, i (`${i} ${t.id}`)}
            <TrackRow track={t} showDuration={false} detail={t.album ?? undefined} onplay={() => playTop(i)} />
          {/each}
        </div>
      </section>
    {/if}

    {#if artist.albums.length}
      <section>
        <h2>Albums</h2>
        <div class="grid">
          {#each artist.albums as a (a.id)}<AlbumCard album={a} />{/each}
        </div>
      </section>
    {/if}

    {#if artist.singles.length}
      <section>
        <h2>Singles and EPs</h2>
        <div class="grid">
          {#each artist.singles as a (a.id)}<AlbumCard album={a} />{/each}
        </div>
      </section>
    {/if}
  {:else if failed}
    <p class="muted retry">Couldn't load this artist. Check your connection.</p>
    <button class="secondary fit" onclick={load}><span class="trim">Try again</span></button>
  {:else}
    <header class="hero plain loading" aria-busy="true">
      <div class="who"><div class="ghost name"></div><div class="ghost subs-ghost"></div></div>
    </header>
  {/if}
</div>

<style>
  .page {
    height: 100%;
    padding: 0 32px 40px;
    display: flex;
    flex-direction: column;
    gap: 28px;
  }
  .hero {
    position: relative;
    /* Up by the page's 28px gap too (it sits under the zero-height back button strip). */
    margin: -28px -32px -8px;
    height: clamp(240px, 30vw, 360px);
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding: 76px 32px 0;
    flex: none;
    overflow: hidden;
  }
  /* Phone: the banner reaches the screen's edges and up under the status bar. */
  @media (max-width: 640px) {
    .hero {
      margin: calc(-44px - env(safe-area-inset-top)) -16px -8px;
      height: calc(280px + env(safe-area-inset-top));
      padding: calc(76px + env(safe-area-inset-top)) 16px 0;
    }
    h1 {
      font-size: 40px;
      overflow-wrap: anywhere;
    }
  }
  .hero.plain {
    height: auto;
    min-height: 180px;
  }
  .banner {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 25%;
  }
  .shade {
    position: absolute;
    inset: 0;
    background: linear-gradient(to bottom, rgb(0 0 0 / 0.25) 0%, transparent 35%, color-mix(in srgb, var(--bg) 70%, transparent) 72%, var(--bg) 100%);
  }
  .plain .shade {
    display: none;
  }
  .who {
    position: relative;
  }
  .retry {
    margin-top: 76px;
  }
  h1 {
    font-size: clamp(36px, 5.5vw, 64px);
    font-weight: 800;
    letter-spacing: -0.035em;
    line-height: 1;
  }
  .subs {
    margin: 8px 0 0;
    color: var(--muted);
    font-weight: 600;
  }
  .actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .primary,
  .secondary {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 44px;
    padding: 0 20px;
    border-radius: 999px;
    font-weight: 700;
  }
  .primary {
    background: var(--accent, var(--accent-default));
    color: var(--on-accent);
  }
  /* One filled button per screen (Play); the rest stay quiet until hovered. */
  .secondary {
    background: transparent;
    color: var(--muted);
    padding: 0 14px;
  }
  @media (hover: hover) {
    .secondary:hover:not(:disabled) {
      color: var(--text);
      background: var(--raised);
    }
  }
  .fit {
    align-self: flex-start;
  }
  button:disabled {
    opacity: 0.4;
    cursor: default;
  }
  h2 {
    font-size: 18px;
    font-weight: 700;
    margin-bottom: 12px;
  }
  .list {
    display: flex;
    flex-direction: column;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 24px 20px;
  }
  .ghost {
    background: var(--raised);
    border-radius: var(--r-md);
  }
  .ghost.name {
    width: min(360px, 70%);
    height: 56px;
  }
  .subs-ghost {
    width: 140px;
    height: 18px;
    margin-top: 12px;
  }
</style>
