<script lang="ts">
  import { api, artistLine, artistLinks, img, type Track } from '../api'
  import { fade, fly } from 'svelte/transition'
  import { cubicOut } from 'svelte/easing'
  import { addToNewPlaylist, addToPlaylist, blockArtist, copyLink, layout, openAlbum, openArtist, openArtistNamed, player, playRadio, queueTracks, radioFromHere, refreshPlaylists, showToast, ui } from '../state.svelte'
  import Icon from './Icon.svelte'
  import Mosaic from './Mosaic.svelte'

  let name = $state('')
  let menu: HTMLDivElement | undefined = $state()

  // Keep the menu on screen.
  const pos = $derived.by(() => {
    const m = ui.addMenu
    if (!m) return { left: 0, top: 0 }
    const w = 280
    const one = m.tracks.length === 1 ? m.tracks[0] : null
    const acts = (m.queue ? 0 : 2 * 44) + (one ? 64 + (2 + one.artists.length) * 44 : 0)
    const h = Math.min(innerHeight - 16, 600, 176 + acts + ui.playlists.length * 52)
    return {
      left: Math.max(8, Math.min(m.x - w, window.innerWidth - w - 8)),
      top: Math.max(8, Math.min(m.y, window.innerHeight - h - 8)),
    }
  })

  $effect(() => {
    if (ui.addMenu) {
      name = ''
      // Not on a phone: focusing would throw the keyboard over the list.
      if (!layout.phone) menu?.querySelector<HTMLInputElement>('input')?.focus()
    }
  })

  // For one song: the playlists it's already in (and where), checked; tapping one takes it out.
  let holding = $state<Map<number, number>>(new Map())
  $effect(() => {
    holding = new Map()
    const t = ui.addMenu?.tracks.length === 1 && !ui.addMenu.queue ? ui.addMenu.tracks[0] : null
    if (!t) return
    api.playlistsWith(t.id).then((r) => (holding = new Map(r))).catch(() => {})
  })
  async function pick(id: number) {
    const m = ui.addMenu
    if (!m) return
    const at = holding.get(id)
    if (at === undefined) return addToPlaylist(id, m.tracks)
    ui.addMenu = null
    const name = ui.playlists.find((p) => p.id === id)?.name ?? 'playlist'
    try {
      await api.removeFromPlaylist(id, at)
      showToast(`Removed from ${name}`)
      refreshPlaylists()
    } catch (e) {
      showToast(String(e))
    }
  }

  function close() {
    ui.addMenu = null
  }
  // The song's own actions: where it's from, and a radio of it.
  // Run it with the song in hand: closing the menu clears `single`, and Start radio once got
  // null (an error, and the player emptied).
  function act(f: (t: Track) => void) {
    const t = single
    ui.addMenu = null
    if (t) f(t)
  }
  function create() {
    if (ui.addMenu) addToNewPlaylist(name || 'New playlist', ui.addMenu.tracks)
  }
  const count = $derived(ui.addMenu?.tracks.length ?? 0)
  // One song: offer to keep its artist out of radio.
  const single = $derived(ui.addMenu?.tracks.length === 1 && !ui.addMenu.queue ? ui.addMenu.tracks[0] : null)
</script>

<!-- Capture runs before Now Playing's Escape: one press closes the menu, not what's behind it. -->
<svelte:window onkeydowncapture={(e) => {
  if (e.key === 'Escape' && ui.addMenu) (e.stopPropagation(), close())
}} />

{#if ui.addMenu}
  <button class="backdrop" transition:fade={{ duration: 180 }} aria-label="Close menu" onclick={close} oncontextmenu={(e) => (e.preventDefault(), close())}></button>
  <!-- On a phone, a sheet from the bottom edge, in reach of the thumb. -->
  <!-- Phones: the sheet rises from the bottom edge; desktop: the menu drops in a few px. -->
  <div class="menu" class:sheet={layout.phone} bind:this={menu}
    transition:fly={{ y: layout.phone ? 480 : -6, duration: layout.phone ? 260 : 140, easing: cubicOut }} role="dialog" aria-label={single ? single.title : 'Add to playlist'}
    style={layout.phone ? undefined : `left:${pos.left}px;top:${pos.top}px`}>
    {#if single}
      <div class="song">
        {#if single.thumb}<img class="sart" src={img(single.thumb)} alt="" />{:else}<div class="sart"></div>{/if}
        <span class="text"><span class="ellipsis">{single.title}</span><span class="muted n ellipsis">{artistLine(single)}</span></span>
      </div>
    {/if}
    {#if !ui.addMenu.queue}
    <div class="acts">
      <button class="item act" onclick={() => ui.addMenu && queueTracks(ui.addMenu.tracks, true)}><Icon name="play-next" size={20} /><span>Play next</span></button>
      <button class="item act" onclick={() => ui.addMenu && queueTracks(ui.addMenu.tracks, false)}><Icon name="queue" size={20} /><span>Add to queue</span></button>
      {#if single}
        <button class="item act" onclick={() => act((t) => (t.id === player.current?.id ? radioFromHere() : playRadio(t)))}><Icon name="radio" size={20} /><span class="text"><span>Start radio</span><span class="muted n">Songs like this one, without end</span></span></button>
        {#each artistLinks(single) as a}
          <button class="item act" onclick={() => act(() => (a.id ? openArtist(a.id) : openArtistNamed(a.name)))}><Icon name="person" size={20} /><span class="ellipsis">Go to {a.name}</span></button>
        {/each}
        {#if single.album_id}
          <button class="item act" onclick={() => act((t) => openAlbum(t.album_id))}><Icon name="disc" size={20} /><span class="ellipsis">Go to {single.album ?? 'album'}</span></button>
        {/if}
        <button class="item act" onclick={() => act((t) => copyLink('song', t.id))}><Icon name="link" size={20} /><span>Copy link</span></button>
      {:else if ui.addMenu.album}
        <!-- Read the id before closing: closing clears ui.addMenu. -->
        <button class="item act" onclick={() => { const id = ui.addMenu?.album; ui.addMenu = null; if (id) copyLink('album', id) }}><Icon name="link" size={20} /><span>Copy link</span></button>
      {/if}
    </div>
    {/if}
    <div class="title">{ui.addMenu.queue ? `Save the queue (${count} ${count === 1 ? 'song' : 'songs'}) to` : `Add ${count === 1 ? 'song' : `${count} songs`} to`}</div>
    <form class="new" onsubmit={(e) => (e.preventDefault(), create())}>
      <label for="np-name" class="sr">New playlist name</label>
      <input id="np-name" bind:value={name} placeholder="New playlist" autocomplete="off" />
      <button type="submit" class="create"><span class="trim">Create</span></button>
    </form>
    <div class="list scroll">
      {#each ui.playlists as p (p.id)}
        {@const has = holding.has(p.id)}
        <button class="item" aria-pressed={has} onclick={() => pick(p.id)} title={has ? `In ${p.name}. Tap to remove it.` : undefined}>
          <Mosaic covers={p.covers} size={36} radius={5} />
          <span class="text"><span class="ellipsis">{p.name}</span><span class="muted n">{has ? 'Added. Tap to remove' : `${p.count} ${p.count === 1 ? 'song' : 'songs'}`}</span></span>
          {#if has}<span class="check" aria-hidden="true"><Icon name="check" size={16} /></span>{/if}
        </button>
      {:else}
        <p class="muted empty">No playlists yet. Name one above.</p>
      {/each}
    </div>
    {#if single?.artists[0]}
      <button class="item block" onclick={() => single && blockArtist(single)}>
        <span class="text"><span class="ellipsis">Don't play {single.artists[0]}</span><span class="muted n">in radio and quick picks</span></span>
      </button>
    {/if}
  </div>
{/if}

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 50;
    cursor: default;
  }
  .menu {
    position: fixed;
    z-index: 51;
    width: 280px;
    max-height: min(600px, calc(100vh - 16px));
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    border-radius: var(--r-lg);
    background: var(--surface);
    border: 1px solid var(--line);
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35);
  }
  @media (max-width: 640px) {
    .backdrop {
      background: rgb(0 0 0 / 0.45);
    }
  }
  .menu.sheet {
    left: 0;
    right: 0;
    top: auto;
    bottom: 0;
    width: auto;
    max-height: 85vh;
    padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
    border-radius: 20px 20px 0 0;
    border-width: 1px 0 0;
  }
  .song {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 4px 4px 10px;
    border-bottom: 1px solid var(--line);
  }
  .sart {
    width: 44px;
    height: 44px;
    border-radius: var(--r-sm);
    object-fit: cover;
    flex: none;
    background: var(--raised);
  }
  .acts {
    display: flex;
    flex-direction: column;
    padding-bottom: 6px;
    border-bottom: 1px solid var(--line);
  }
  .act {
    gap: 14px;
    padding: 0 8px;
    min-height: 44px;
    color: var(--text);
  }
  .act :global(svg) {
    flex: none;
    color: var(--muted);
  }
  .title {
    font-size: 13px;
    font-weight: 700;
    color: var(--muted);
    padding: 0 4px;
  }
  .sr {
    position: absolute;
    left: -9999px;
  }
  .new {
    display: flex;
    gap: 6px;
  }
  .new input {
    flex: 1;
    min-width: 0;
    height: 40px;
    padding: 0 12px;
    border-radius: var(--r-md);
    border: 1px solid var(--line);
    background: var(--bg);
    outline: none;
    user-select: text;
  }
  .new input:focus {
    border-color: var(--accent, var(--accent-default));
  }
  .create {
    height: 40px;
    padding: 0 14px;
    border-radius: var(--r-md);
    background: var(--accent, var(--accent-default));
    color: var(--on-accent);
    font-weight: 700;
  }
  .list {
    display: flex;
    flex-direction: column;
    min-height: 0;
  }
  .item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px;
    border-radius: var(--r-md);
    text-align: left;
    min-height: 48px;
  }
  @media (hover: hover) {
    .item:hover {
      background: var(--raised);
    }
  }
  .check {
    margin-left: auto;
    width: 24px;
    height: 24px;
    flex: none;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--accent, var(--accent-default));
    color: var(--on-accent);
  }
  .text {
    display: flex;
    flex-direction: column;
    min-width: 0;
    font-weight: 600;
  }
  .n {
    font-size: 12px;
    font-weight: 500;
  }
  .block {
    border-top: 1px solid var(--line, rgb(255 255 255 / 0.08));
    border-radius: 0 0 var(--r-md) var(--r-md);
    margin-top: 4px;
    padding-left: 10px;
  }
  .empty {
    font-size: 13px;
    padding: 4px;
    margin: 0;
  }
</style>
