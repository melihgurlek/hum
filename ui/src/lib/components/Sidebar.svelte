<script lang="ts">
  import { go, newPlaylistFromSidebar, openHistory, openLiked, openPlaylist, ui, type View } from '../state.svelte'
  import Icon from './Icon.svelte'
  import Mosaic from './Mosaic.svelte'

  const items: { view: View; label: string; icon: string }[] = [
    { view: 'home', label: 'Home', icon: 'home' },
    { view: 'search', label: 'Search', icon: 'search' },
  ]
</script>

<nav class="side" aria-label="Main">
  <div class="logo">
    <span class="mark" aria-hidden="true">
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.85"><path d="M-7.6 16.5C-3.67 16.5-.73 11.5 3.2 11.5S10.07 16.5 14 16.5 20.87 11.5 24.8 11.5 31.67 16.5 35.6 16.5" /></svg>
    </span>
    hum
  </div>
  {#each items as it}
    <button class="link" class:active={ui.view === it.view && !ui.nowPlayingOpen} onclick={() => go(it.view)}>
      <Icon name={it.icon} />{it.label}
    </button>
  {/each}

  <div class="head">
    <h2 class="label">Library</h2>
    <button class="add" aria-label="New playlist" title="New playlist" onclick={newPlaylistFromSidebar}><Icon name="plus" size={18} /></button>
  </div>
  <div class="recent scroll">
    <button class="mini" class:active={ui.view === 'library' && ui.libraryTab === 'liked' && !ui.nowPlayingOpen} onclick={openLiked}>
      <span class="liked" aria-hidden="true"><Icon name="heart" size={16} /></span>
      <span class="text"><span class="ellipsis t">Liked songs</span></span>
    </button>
    <button class="mini" class:active={ui.view === 'library' && ui.libraryTab === 'history' && !ui.nowPlayingOpen} onclick={openHistory}>
      <span class="liked hist" aria-hidden="true"><Icon name="clock" size={16} /></span>
      <span class="text"><span class="ellipsis t">History</span></span>
    </button>
    {#each ui.playlists as p (p.id)}
      <button class="mini" class:active={ui.view === 'playlist' && ui.playlistId === p.id && !ui.nowPlayingOpen} onclick={() => openPlaylist(p.id)}>
        <Mosaic covers={p.covers} size={32} radius={6} />
        <span class="text"><span class="ellipsis t">{p.name}</span><span class="ellipsis muted s">{p.count} {p.count === 1 ? 'song' : 'songs'}</span></span>
      </button>
    {/each}
  </div>

  <button class="link settings" class:active={ui.view === 'settings' && !ui.nowPlayingOpen} onclick={() => go('settings')}>
    <Icon name="settings" />Settings
  </button>
</nav>

<style>
  .side {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 18px 12px;
    border-right: 1px solid var(--line);
    min-height: 0;
  }
  .logo {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 4px 12px 18px;
    font-weight: 800;
    font-size: 20px;
    letter-spacing: -0.02em;
  }
  .mark {
    width: 28px;
    height: 28px;
    border-radius: var(--r-sm);
    background: var(--accent, var(--accent-default));
    color: var(--on-accent);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    transition: background 0.4s;
  }
  .link {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 12px;
    min-height: 44px;
    border-radius: var(--r-md);
    color: var(--muted);
    font-weight: 600;
    text-align: left;
  }
  @media (hover: hover) {
    .link:hover {
      color: var(--text);
    }
  }
  .link.active {
    background: var(--raised);
    color: var(--text);
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 18px 4px 6px 12px;
  }
  .label {
    font-size: 13px;
    font-weight: 700;
    color: var(--muted);
    letter-spacing: 0;
  }
  .add {
    width: 32px;
    height: 32px;
    border-radius: var(--r-sm);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--muted);
  }
  @media (hover: hover) {
    .add:hover {
      color: var(--text);
      background: var(--raised);
    }
  }
  .mini.active {
    background: var(--raised);
  }
  .liked {
    width: 32px;
    height: 32px;
    border-radius: var(--r-sm);
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--accent, var(--accent-default));
    color: var(--on-accent);
  }
  .liked.hist {
    background: var(--raised-2);
    color: var(--text);
  }
  .recent {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-height: 0;
    flex: 1;
  }
  .mini {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 12px;
    border-radius: var(--r-md);
    text-align: left;
    min-height: 44px;
  }
  @media (hover: hover) {
    .mini:hover {
      background: var(--raised);
    }
  }
  .text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .t {
    font-weight: 600;
    font-size: 13px;
  }
  .s {
    font-size: 12px;
  }
  .settings {
    margin-top: auto;
  }
</style>
