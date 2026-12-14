<script lang="ts">
  import { artistLine, artistLinks, fmtTime, img, type Track } from '../api'
  import { hoverCancel, hoverPrefetch, layout, openAddMenu, player, queueTracks, touchPrefetch } from '../state.svelte'
  import Icon from './Icon.svelte'
  import ArtistLinks from './ArtistLinks.svelte'
  import Playing from './Playing.svelte'
  import type { Snippet } from 'svelte'

  let {
    track,
    onplay,
    detail,
    suffix,
    number,
    showDuration = true,
    actions,
    swipe = true,
  }: {
    track: Track
    onplay: () => void
    /** Replaces the artist line. */
    detail?: string
    /** Shown after the (linked) artist names, e.g. ", 2 days ago". */
    suffix?: string
    /** Show this track number instead of the cover (album pages). */
    number?: number
    showDuration?: boolean
    /** Extra buttons shown on hover, after "Add to playlist" (e.g. Remove). */
    actions?: Snippet
    /** Phone: swipe right to add to the queue. Off in lists that scroll sideways. */
    swipe?: boolean
  } = $props()

  const playing = $derived(player.current?.id === track.id)

  // Phone: swipe the song right to add it to the queue. The first 10 px pick the direction, so
  // scrolling the list and tapping still work; the screen's edges belong to Android's back.
  const QUEUE_AT = 80
  let dx = $state(0)
  let settling = $state(false)
  let sw: { x: number; y: number; on: boolean } | null = null
  let swallow = false
  function down(e: PointerEvent) {
    swallow = false
    if (!swipe || e.pointerType === 'mouse' || e.clientX < 24 || e.clientX > innerWidth - 24) return
    sw = { x: e.clientX, y: e.clientY, on: false }
  }
  function move(e: PointerEvent) {
    if (!sw) return
    const mx = e.clientX - sw.x
    const my = e.clientY - sw.y
    if (!sw.on) {
      if (Math.abs(my) > 10) return void (sw = null)
      if (mx < 10 || mx < Math.abs(my)) return
      sw.on = true
      try {
        ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
      } catch {}
    }
    settling = false
    clearTimeout(settleTimer)
    // Past the mark it drags slower, so it reads as "that's enough".
    dx = mx <= QUEUE_AT ? Math.max(0, mx) : QUEUE_AT + (mx - QUEUE_AT) * 0.3
  }
  function up() {
    if (!sw) return
    const on = sw.on
    sw = null
    if (!on) return
    swallow = true
    if (dx >= QUEUE_AT) queueTracks([track], false)
    settle()
  }
  function cancel() {
    sw = null
    settle()
  }
  let settleTimer: ReturnType<typeof setTimeout> | undefined
  function settle() {
    settling = true
    dx = 0
    clearTimeout(settleTimer)
    settleTimer = setTimeout(() => (settling = false), 200)
  }
  function play() {
    if (swallow) return void (swallow = false)
    onplay()
  }
</script>

<div
  class="row"
  class:playing
  class:swipe={swipe && layout.phone}
  class:settling
  class:moving={dx !== 0 || settling}
  style:--dx={dx ? `${dx}px` : undefined}
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={cancel}
  role="group"
  aria-label={`${track.title} by ${artistLine(track)}`}
  onmouseenter={() => hoverPrefetch(track.id)}
  ontouchstart={() => touchPrefetch(track.id)}
  onmouseleave={hoverCancel}
  oncontextmenu={(e) => openAddMenu([track], e)}
>
  {#if dx || settling}<span class="queued" class:ready={dx >= QUEUE_AT} aria-hidden="true"><Icon name="queue" size={22} /></span>{/if}
  <!-- The play button stretches over the whole row (see .main::after); artist links sit above it. -->
  {#if number != null}
    <span class="num">{#if playing}<Playing />{:else}<span aria-hidden="true">{number}</span>{/if}</span>
  {:else}
    <span class="artwrap">
      {#if track.thumb}
        <img class="cover art" src={img(track.thumb)} alt="" loading="lazy" width="44" height="44" />
      {:else}
        <div class="cover art"></div>
      {/if}
      {#if playing}<span class="eqover"><Playing /></span>{/if}
    </span>
  {/if}
  <span class="text">
    <button class="main title ellipsis" onclick={play} aria-label={`Play ${track.title} by ${artistLine(track)}`}>{track.title}</button>
    {#if detail !== ''}<span class="sub ellipsis">{#if detail != null}{detail}{:else if layout.phone}{artistLine(track)}{suffix ?? ''}{:else}<ArtistLinks artists={artistLinks(track)} />{suffix ?? ''}{/if}</span>{/if}
  </span>
  <span class="tools">
    <!-- Phone: ⋮ for the song's menu (also on a long press); its artist links live there, not
         in the row, where they were easy to hit when you meant to play. -->
    <button class="tool" aria-label={layout.phone ? `More for ${track.title}` : `Add ${track.title} to a playlist`}
      title={layout.phone ? 'More' : 'Add to playlist'} onclick={(e) => openAddMenu([track], e)}>
      <Icon name={layout.phone ? 'more' : 'plus'} size={18} />
    </button>
    {@render actions?.()}
  </span>
  {#if showDuration}<span class="dur">{fmtTime(track.duration)}</span>{/if}
</div>

<style>
  .row {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 6px 16px 6px 8px;
    border-radius: var(--r-md);
    min-height: 56px;
    /* Off-screen rows in long lists (liked songs, history) skip layout and paint. */
    content-visibility: auto;
    contain-intrinsic-size: auto 56px;
  }
  /* Swiping: the song slides right over what letting go does. */
  .row.swipe {
    touch-action: pan-y;
    /* Its own stacking context, so the strip behind (z-index -1) stays inside the row. */
    isolation: isolate;
  }
  /* Only while moving: any translate makes each child the containing block of .main::after,
     which would shrink the row's tap area to the title. */
  .row.moving > :not(.queued) {
    translate: var(--dx, 0) 0;
  }
  .row.settling > :not(.queued) {
    transition: translate 0.18s ease-out;
  }
  /* Only as wide as the swipe: the gap the song leaves, with the queue icon in it. */
  .queued {
    position: absolute;
    inset: 4px auto 4px 0;
    width: var(--dx, 0);
    z-index: -1;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    border-radius: var(--r-md);
    background: var(--raised);
    color: var(--muted);
    transition: background 0.15s, color 0.15s;
  }
  .row.settling .queued {
    transition: width 0.18s ease-out;
  }
  .queued.ready {
    background: var(--accent, var(--accent-default));
    color: var(--on-accent);
  }
  .row:has(:focus-visible) {
    background: var(--raised);
  }
  @media (hover: hover) {
    .row:hover {
      background: var(--raised);
    }
  }
  .main {
    display: block;
    max-width: 100%;
    padding: 0;
    text-align: left;
    font: inherit;
    color: inherit;
  }
  .main::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: var(--r-md);
  }
  .main:focus-visible {
    outline: none;
  }
  .main:focus-visible::after {
    outline: 2px solid var(--accent, var(--accent-default));
    outline-offset: -2px;
  }
  .artwrap {
    position: relative;
    flex: none;
  }
  .eqover {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--r-sm);
    background: rgb(0 0 0 / 0.55);
  }
  /* On the dark scrim the bars read best in white, whatever the accent. */
  .eqover :global(.eq) {
    color: #fff;
  }
  .num {
    width: 44px;
    flex: none;
    display: flex;
    justify-content: center;
    color: var(--muted);
    font-variant-numeric: tabular-nums;
  }
  .playing .num {
    color: var(--accent, var(--accent-default));
    font-weight: 700;
  }
  .art {
    width: 44px;
    height: 44px;
    border-radius: var(--r-sm);
    flex: none;
  }
  .text {
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex: 1;
  }
  .title {
    font-weight: 600;
  }
  .playing .title {
    color: var(--accent, var(--accent-default));
  }
  .sub,
  .dur {
    color: var(--muted);
    font-size: 13px;
  }
  .dur {
    font-variant-numeric: tabular-nums;
    min-width: 36px;
    text-align: right;
  }
  .tools {
    display: flex;
    opacity: 0;
    position: relative;
    z-index: 1;
  }
  .row:has(:focus-visible) .tools {
    opacity: 1;
  }
  @media (hover: hover) {
    .row:hover .tools {
      opacity: 1;
    }
  }
  .tools :global(.tool) {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--muted);
  }
  @media (hover: hover) {
    .tools :global(.tool:hover) {
      color: var(--text);
      background: var(--raised-2);
    }
  }
  /* Touch screens have no hover: keep the row's tools in reach. */
  /* Phone: covers and durations line up with the page's 16px gutter, not 8px inside it. */
  @media (max-width: 640px) {
    .row {
      padding: 6px 8px;
      margin: 0 -8px;
    }
    /* ⋮ at the edge, where the thumb looks for it; the duration before it. */
    .tools {
      order: 1;
      margin-right: -10px;
    }
  }
  @media (hover: none) {
    .tools {
      opacity: 1;
    }
  }
</style>
