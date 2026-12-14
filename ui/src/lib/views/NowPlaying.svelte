<script lang="ts">
  import { api, artistLine, artistLinks, fmtTime, img, type TrackNote } from '../api'
  import { cubicOut } from 'svelte/easing'
  import { flip } from 'svelte/animate'
  import { closeNowPlaying, layout, player, ui, setAutoplay, setNpSheet, toggleLike, reason, openAddMenu, radioFromHere, openAlbum, prefetchOnHover } from '../state.svelte'
  import ArtistLinks from '../components/ArtistLinks.svelte'
  import Icon from '../components/Icon.svelte'
  import Progress from '../components/Progress.svelte'
  import Lyrics from '../components/Lyrics.svelte'
  import SleepTimer from '../components/SleepTimer.svelte'
  import RepeatButton from '../components/RepeatButton.svelte'
  import ShuffleButton from '../components/ShuffleButton.svelte'

  // Remember which tab you left open.
  let tab = $state<'next' | 'lyrics'>((localStorage.getItem('hum.npTab') as 'next' | 'lyrics') ?? 'lyrics')
  $effect(() => {
    try {
      localStorage.setItem('hum.npTab', tab)
    } catch {}
  })

  // Up next is the whole queue: the songs already played above the current one, dimmed, so
  // tapping a song only moves the highlight and nothing jumps. The list keeps the current song
  // at its top (scroll up for what played), except right after you tap, so the row stays under
  // your finger.
  const rows = $derived.by(() => {
    const from = Math.max(0, player.index - 50)
    const to = player.index + 51
    // A queue can hold one id twice (an album listing two takes under one video id), so each
    // row's key counts which copy of its id it is. Counted from the queue's start, keys stay put
    // as the window moves, so rows still slide when the song changes.
    const seen = new Map<string, number>()
    const keys = player.queue.slice(0, to).map((t) => {
      const n = seen.get(t.id) ?? 0
      seen.set(t.id, n + 1)
      return `${t.id} ${n}`
    })
    // `head`: the song a run of upcoming autoplay songs is like, on the first song of the run.
    return player.queue.slice(from, to).map((t, i, list) => {
      const at = from + i
      const seed = at > player.index ? player.radio[t.id] : undefined
      const prev = at - 1 > player.index ? player.radio[list[i - 1]?.id] : undefined
      return { t, at, key: keys[at], head: seed && seed !== prev ? seed : null }
    })
  })
  /** Rows, with the autoplay heading as an item of its own above the first song of its run.
   *  Keyed by its title and which run it heads, so it slides when its song moves. */
  const items = $derived.by(() => {
    const out: ({ key: string; at: number; head: string; t?: undefined } | { key: string; at: number; head: null; t: (typeof rows)[number]['t'] })[] = []
    const runs = new Map<string, number>()
    for (const r of rows) {
      if (r.head) {
        const n = runs.get(r.head) ?? 0
        runs.set(r.head, n + 1)
        out.push({ key: `head ${r.head} ${n}`, at: r.at, head: r.head })
      }
      out.push({ key: r.key, at: r.at, head: null, t: r.t })
    }
    return out
  })
  /** Where the song playing came from: autoplay, else what was picked to play. */
  const playingFrom = $derived((player.current && player.radio[player.current.id] && `Autoplay: songs like ${player.radio[player.current.id]}`) || player.from || 'Your queue')
  let queueEl = $state<HTMLElement>()
  let tapped: string | undefined
  function tapRow(at: number) {
    if (swallowClick) return void (swallowClick = false)
    if (at === player.index) return
    tapped = player.queue[at].id
    api.jump(at)
  }
  function toCurrent(smooth: boolean) {
    const row = queueEl?.querySelector<HTMLElement>('.qrow.now')
    if (!queueEl || !row) return
    const top = queueEl.scrollTop + row.getBoundingClientRect().top - queueEl.getBoundingClientRect().top - 4
    queueEl.scrollTo({ top, behavior: smooth && motion ? 'smooth' : 'auto' })
  }
  // Opening Up next lands on the current song; a song that changes by itself scrolls there.
  $effect(() => {
    if (!queueEl) return
    queueMicrotask(() => toCurrent(false))
  })
  let shownId: string | undefined
  $effect(() => {
    const id = player.current?.id
    if (id === shownId) return
    const first = shownId === undefined
    shownId = id
    if (first || id === tapped) return
    queueMicrotask(() => toCurrent(true))
  })
  const motion = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1

  // Editing Up next, songs still to come only: drag one by its grip to move it; × takes it out
  // (a swipe left on a phone). The list changes here at once; the engine's queue follows.
  let drag = $state<{ from: number; to: number; dy: number; h: number } | null>(null)
  let dragCtx: { y0: number; s0: number; y: number; center: number; centers: [number, number][]; raf: number } | null = null
  function gripDown(e: PointerEvent, at: number) {
    if (e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    const item = (e.currentTarget as HTMLElement).closest<HTMLElement>('.qitem')
    if (!queueEl || !item) return
    try {
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    } catch {}
    const top = queueEl.getBoundingClientRect().top - queueEl.scrollTop
    const mid = (el: HTMLElement) => {
      const r = el.getBoundingClientRect()
      return r.top - top + r.height / 2
    }
    const centers = [...queueEl.querySelectorAll<HTMLElement>('.qitem[data-at]')]
      .map((el) => [Number(el.dataset.at), mid(el)] as [number, number])
      .filter(([i]) => i > player.index)
    dragCtx = { y0: e.clientY, s0: queueEl.scrollTop, y: e.clientY, center: mid(item), centers, raf: 0 }
    drag = { from: at, to: at, dy: 0, h: item.getBoundingClientRect().height + 2 }
    dragCtx.raf = requestAnimationFrame(edgeScroll)
  }
  function dragUpdate() {
    if (!drag || !dragCtx || !queueEl) return
    const dy = dragCtx.y - dragCtx.y0 + queueEl.scrollTop - dragCtx.s0
    const c = dragCtx.center + dy
    let to = drag.from
    for (const [i, ci] of dragCtx.centers) {
      if (i > drag.from && c > ci) to = Math.max(to, i)
      if (i < drag.from && c < ci) to = Math.min(to, i)
    }
    drag = { ...drag, dy, to }
  }
  // Held near the list's top or bottom edge, the list scrolls on.
  function edgeScroll() {
    if (!dragCtx || !queueEl) return
    const r = queueEl.getBoundingClientRect()
    const edge = 56
    const v = dragCtx.y < r.top + edge ? -(r.top + edge - dragCtx.y) : dragCtx.y > r.bottom - edge ? dragCtx.y - (r.bottom - edge) : 0
    if (v) queueEl.scrollTop += Math.max(-14, Math.min(14, v / 4))
    dragUpdate()
    dragCtx.raf = requestAnimationFrame(edgeScroll)
  }
  function gripMove(e: PointerEvent) {
    if (!dragCtx) return
    dragCtx.y = e.clientY
    dragUpdate()
  }
  function gripUp() {
    if (!drag || !dragCtx) return
    cancelAnimationFrame(dragCtx.raf)
    const { from, to } = drag
    if (from !== to && player.queue[from]) {
      const q = [...player.queue]
      const [t] = q.splice(from, 1)
      q.splice(to, 0, t)
      player.queue = q
      api.moveInQueue(from, to, t.id).catch(() => {})
    }
    drag = null
    dragCtx = null
  }
  /** Where a row sits while another is dragged past it. */
  function shift(at: number) {
    if (!drag) return undefined
    const { from, to, dy, h } = drag
    if (at === from) return `translateY(${dy}px)`
    if (from < to && at > from && at <= to) return `translateY(${-h}px)`
    if (to < from && at >= to && at < from) return `translateY(${h}px)`
    return undefined
  }
  function removeAt(at: number) {
    const t = player.queue[at]
    if (!t || at <= player.index) return
    player.queue = player.queue.filter((_, i) => i !== at)
    api.removeFromQueue(at, t.id).catch(() => {})
  }
  // Phone: swipe a song left to take it out of the queue.
  let swipe = $state<{ at: number; dx: number; settling: boolean } | null>(null)
  let sw: { x: number; y: number; on: boolean; w: number } | null = null
  let swallowClick = false
  function rowDown(e: PointerEvent, at: number) {
    swallowClick = false
    if (e.pointerType === 'mouse' || at <= player.index || drag) return
    sw = { x: e.clientX, y: e.clientY, on: false, w: (e.currentTarget as HTMLElement).offsetWidth }
  }
  function rowMove(e: PointerEvent, at: number) {
    if (!sw) return
    const dx = e.clientX - sw.x
    const dy = e.clientY - sw.y
    if (!sw.on) {
      if (Math.abs(dy) > 10) return void (sw = null)
      if (dx > -10 || Math.abs(dx) < Math.abs(dy)) return
      sw.on = true
      try {
        ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
      } catch {}
    }
    swipe = { at, dx: Math.min(0, dx), settling: false }
  }
  function rowUp(at: number) {
    if (!sw) return
    const { on, w } = sw
    sw = null
    if (!on || !swipe) return
    swallowClick = true
    if (swipe.dx < -w * 0.35) {
      swipe = { at, dx: -w, settling: true }
      setTimeout(() => {
        removeAt(at)
        swipe = null
      }, 180)
    } else {
      swipe = { at, dx: 0, settling: true }
      setTimeout(() => (swipe = null), 180)
    }
  }
  function rowCancel() {
    sw = null
    if (swipe && !swipe.settling) swipe = null
  }

  // Why each song is in Up next, from your listening history.
  let notes = $state<Record<string, TrackNote>>({})
  $effect(() => {
    const ids = rows.map((r) => r.t.id)
    if (!ids.length) return
    api.trackNotes(ids).then((n) => (notes = n)).catch(() => {})
  })
  const why = (id: string) => reason(notes[id])

  // Whether this song is in any playlist, so + can show a check like the heart shows a like.
  // Re-asked when the add menu closes or the playlists change.
  let inPlaylist = $state(false)
  let askedFor: string | undefined
  $effect(() => {
    const id = player.current?.id
    void ui.playlists
    if (id !== askedFor) inPlaylist = false
    askedFor = id
    if (!id || ui.addMenu) return
    api.playlistsWith(id).then((r) => (inPlaylist = r.length > 0 && player.current?.id === id)).catch(() => {})
  })

  function close() {
    closeNowPlaying()
  }

  // Opening and closing: on a phone the screen slides up from the mini player and back down
  // (from wherever a drag left it); on desktop it rises a little and fades.
  function sheet(node: HTMLElement, { out = false } = {}) {
    if (!layout.phone) {
      return { duration: 200, easing: cubicOut, css: (t: number, u: number) => `opacity: ${t}; transform: translateY(${u * 24}px)` }
    }
    const h = node.clientHeight || innerHeight
    const from = out ? dragY : 0
    return {
      duration: out ? 240 : 320,
      easing: cubicOut,
      css: (_t: number, u: number) => `transform: translateY(${out ? from + u * (h - from) : u * h}px)`,
    }
  }

  // Phone gestures. Drag the player down to close it, or sideways to change song; drag the Up
  // next bar up to open its sheet, and the sheet down (from its top, or from a list already
  // scrolled to the top) to put it away. The first 10px pick the direction, so taps and the
  // progress bar keep working.
  let dragY = $state(0) // the whole screen, while closing it
  let sheetDy = $state(0) // the sheet, while moving it
  let artDx = $state(0) // the cover, while swiping to another song
  let artSettling = $state(false)
  let dragging = $state(false)
  // Set as the sheet's own transform, not a CSS variable: a variable is inherited, so each
  // finger move restyled every row of Up next, and dragging the sheet lagged.
  const sheetTransform = $derived(
    sheetDy ? (ui.npSheet ? `translateY(${sheetDy}px)` : `translateY(calc(100% - var(--peek) + ${sheetDy}px))`) : undefined,
  )
  let g: { x: number; y: number; t: number; mode: 'np' | 'sheet' } | null = null
  let axis: 'x' | 'y' | null = null
  let dragged = false
  function down(e: PointerEvent) {
    if (!layout.phone || e.pointerType === 'mouse') return
    const el = e.target as HTMLElement
    if (el.closest('.progress, .menu, .backdrop')) return
    // The screen's edges belong to Android's back gesture.
    if (e.clientX < 24 || e.clientX > innerWidth - 24) return
    const onSheetTop = !!el.closest('.grab, .panel .tabs')
    if (el.closest('.panel') && !onSheetTop) return
    g = { x: e.clientX, y: e.clientY, t: performance.now(), mode: onSheetTop ? 'sheet' : ui.npSheet ? 'sheet' : 'np' }
    if (g.mode === 'np' && ui.npSheet) g = null
    axis = null
    dragged = false
  }
  function move(e: PointerEvent) {
    if (!g) return
    const mx = e.clientX - g.x
    const my = e.clientY - g.y
    if (!axis && Math.hypot(mx, my) > 10) {
      axis = Math.abs(my) > Math.abs(mx) ? 'y' : 'x'
      try {
        ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
      } catch {}
    }
    if (axis === 'x' && g.mode === 'np') {
      artSettling = false
      artDx = mx
      return
    }
    if (axis !== 'y') return
    dragging = true
    if (g.mode === 'np') dragY = Math.max(0, my)
    else sheetDy = ui.npSheet ? Math.max(0, my) : Math.min(0, my)
  }
  function up(e: PointerEvent) {
    if (!g) return
    const my = e.clientY - g.y
    const speed = my / Math.max(1, performance.now() - g.t) // px/ms, down is positive
    if (axis) dragged = true
    if (axis === 'x' && g.mode === 'np') {
      const mx = e.clientX - g.x
      const fast = Math.abs(mx) / Math.max(1, performance.now() - g.t) > 0.5
      if (Math.abs(mx) > innerWidth * 0.25 || fast) swipeSong(Math.sign(mx))
      else {
        artSettling = true
        artDx = 0
      }
    }
    if (axis === 'y') {
      if (g.mode === 'np') {
        if (my > 140 || speed > 0.6) close()
        else settle()
      } else if (ui.npSheet && (my > 100 || speed > 0.6)) {
        setNpSheet(false)
        settle()
      } else if (!ui.npSheet && (my < -60 || speed < -0.6)) {
        setNpSheet(true)
        settle()
      } else settle()
    }
    g = null
    axis = null
  }
  // The cover slides off, the next (or previous) song is shown at once, and its cover slides
  // in from the other side. Previous more than 3 s in restarts this song, as the button does.
  function swipeSong(dir: number) {
    artSettling = true
    artDx = dir * innerWidth
    setTimeout(() => {
      const target = dir < 0 ? player.queue[player.index + 1] : player.position > 3 ? player.current : player.queue[player.index - 1]
      if (target) player.current = target
      if (dir < 0) api.next()
      else api.previous()
      artSettling = false
      artDx = -dir * innerWidth * 0.3
      requestAnimationFrame(() => requestAnimationFrame(() => ((artSettling = true), (artDx = 0))))
    }, 120)
  }

  // A drag down inside Up next or the lyrics, with the list already at its top, moves the
  // sheet instead. Touch events, not pointer ones: the list scrolls natively, and only a
  // non-passive touchmove can take the gesture back from it.
  function sheetPull(node: HTMLElement) {
    let y0 = 0
    let t0 = 0
    let list: HTMLElement | null = null
    let pulling = false
    let dy = 0
    const start = (e: TouchEvent) => {
      const el = e.target as HTMLElement
      list = ui.npSheet && layout.phone && !el.closest('.qgrip') ? el.closest<HTMLElement>('.scroll') : null
      y0 = e.touches[0].clientY
      t0 = performance.now()
      pulling = false
      dy = 0
    }
    const moveT = (e: TouchEvent) => {
      if (!list) return
      dy = e.touches[0].clientY - y0
      if (!pulling && dy > 6 && list.scrollTop <= 0 && !sw?.on) pulling = true
      if (!pulling) return
      e.preventDefault()
      dragging = true
      sheetDy = Math.max(0, dy)
    }
    const end = () => {
      if (pulling) {
        const speed = dy / Math.max(1, performance.now() - t0)
        if (dy > 100 || speed > 0.6) setNpSheet(false)
        settle()
      }
      list = null
      pulling = false
    }
    node.addEventListener('touchstart', start, { passive: true })
    node.addEventListener('touchmove', moveT, { passive: false })
    node.addEventListener('touchend', end)
    node.addEventListener('touchcancel', end)
    return {
      destroy() {
        node.removeEventListener('touchstart', start)
        node.removeEventListener('touchmove', moveT)
        node.removeEventListener('touchend', end)
        node.removeEventListener('touchcancel', end)
      },
    }
  }

  function settle() {
    dragging = false
    if (ui.nowPlayingOpen) dragY = 0
    sheetDy = 0
  }
  // Android's back gesture (or anything else) took the touch: put everything back, the
  // cover too.
  function cancel() {
    g = null
    axis = null
    settle()
    artSettling = true
    artDx = 0
  }
  function click(e: MouseEvent) {
    if (dragged) {
      e.stopPropagation()
      e.preventDefault()
      dragged = false
    }
  }
  function pickTab(t: 'next' | 'lyrics') {
    tab = t
    if (layout.phone) setNpSheet(true)
  }
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (ui.npSheet ? setNpSheet(false) : close())} />

<div class="np" class:dragging role="dialog" aria-label="Now playing" in:sheet|global out:sheet|global={{ out: true }}
  style:transform={dragY ? `translateY(${dragY}px)` : undefined}
  onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={cancel} onclickcapture={click}>
  <header>
    <button class="round" onclick={close} aria-label="Close now playing"><Icon name="chevronDown" /></button>
    <div class="from">
      <span class="from-l">Playing from</span> <strong class="ellipsis">{playingFrom}</strong>
    </div>
    <span class="spacer"></span>
    <!-- Phone: the player bar is hidden here, so its sleep timer moves up here. -->
    <span class="phone-only side-ctl right"><SleepTimer size={22} down /></span>
  </header>

  {#if player.current}
    {@const t = player.current}
    <div class="body">
      <section class="left" aria-label="Song">
        {#if t.cover}
          <img class="art" class:settling={artSettling} src={img(t.cover, true)} alt={`${t.album ?? t.title} cover`}
            style:transform={artDx ? `translateX(${artDx}px)` : undefined} style:opacity={artDx ? Math.max(0.3, 1 - Math.abs(artDx) / 500) : undefined} />
        {:else}
          <div class="art" class:settling={artSettling} style:transform={artDx ? `translateX(${artDx}px)` : undefined}></div>
        {/if}
        <div class="meta">
          <div class="titles">
            <!-- Phone drops the album line; the title takes you to the album instead. -->
            <h1>{#if t.album_id && layout.phone}<button class="title-link" onclick={() => openAlbum(t.album_id)}>{t.title}</button>{:else}{t.title}{/if}</h1>
            <div class="artist"><ArtistLinks artists={artistLinks(t)} /></div>
            {#if t.album}
              {#if t.album_id}<button class="album album-link" onclick={() => openAlbum(t.album_id)}>{t.album}</button>
              {:else}<div class="album">{t.album}</div>{/if}
            {/if}
          </div>
          <button class="heart radio" class:on={player.radioOn} aria-pressed={player.radioOn}
            aria-label={player.radioOn ? 'Stop the radio' : 'Start radio: songs like this one'} title={player.radioOn ? 'Radio on. Tap to stop' : 'Start radio'} onclick={radioFromHere}>
            <Icon name="radio" size={24} />
          </button>
          <button class="heart" class:on={player.liked} aria-pressed={player.liked}
            aria-label={player.liked ? 'Remove from Liked songs' : 'Add to Liked songs'} onclick={toggleLike}>
            <Icon name={player.liked ? 'heart' : 'heartOutline'} size={24} />
          </button>
          <button class="heart" class:on={inPlaylist} aria-label={inPlaylist ? 'In a playlist. Add to another' : 'Add to playlist'}
            title={inPlaylist ? 'In a playlist' : 'Add to playlist'} onclick={(e) => openAddMenu([t], e)}>
            <Icon name={inPlaylist ? 'check' : 'plus'} size={24} />
          </button>
        </div>
        <!-- Desktop: the player bar below is part of this screen and has the seek bar and every
             control, so they aren't repeated here. -->
        {#if layout.phone}
        <div class="progress">
          <Progress tone="np" />
          <div class="times"><span>{fmtTime(player.position)}</span><span>{fmtTime(player.duration)}</span></div>
        </div>
        <div class="controls">
          <!-- Phone: the player bar is hidden here, so shuffle and repeat join this row. -->
          <span class="phone-only side-ctl"><ShuffleButton size={22} /></span>
          <button class="ctl" aria-label="Previous" onclick={() => api.previous()}><Icon name="prev" size={28} /></button>
          <button class="big" aria-label={player.paused ? 'Play' : 'Pause'} onclick={() => api.togglePause()}>
            <Icon name={player.paused ? 'play' : 'pause'} size={30} />
          </button>
          <button class="ctl" aria-label="Next" onclick={() => api.next()}><Icon name="next" size={28} /></button>
          <span class="phone-only side-ctl right"><RepeatButton size={22} /></span>
        </div>
        {/if}
      </section>

      <section class="panel" use:sheetPull class:open={ui.npSheet} class:dragging aria-label="Up next and lyrics" style:transform={sheetTransform}>
        <!-- Phone: the sheet's handle. Tap or drag it to pull the sheet up or put it away. -->
        <button class="grab phone-only" aria-label={ui.npSheet ? 'Hide up next and lyrics' : 'Show up next and lyrics'}
          aria-expanded={ui.npSheet} onclick={() => setNpSheet(!ui.npSheet)}><span></span></button>
        <div class="tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'next'} class:sel={tab === 'next' && (ui.npSheet || !layout.phone)} onclick={() => pickTab('next')}><span class="trim">Up next</span></button>
          <button role="tab" aria-selected={tab === 'lyrics'} class:sel={tab === 'lyrics' && (ui.npSheet || !layout.phone)} onclick={() => pickTab('lyrics')}><span class="trim">Lyrics</span></button>
          <span class="spacer"></span>
          <button class="save" title="Save the queue as a playlist" aria-label="Save the queue as a playlist"
            onclick={(e) => openAddMenu(player.queue, e, true)}><Icon name="playlist-add" size={20} /></button>
          <label class="auto desk-only">
            Autoplay
            <input class="switch" type="checkbox" checked={ui.autoplay} onchange={(e) => setAutoplay(e.currentTarget.checked)} />
          </label>
        </div>

        {#if tab === 'next'}
          <!-- Phone: autoplay lives in the sheet, not on the bar that peeks below the player. -->
          <label class="auto phone-only auto-row">
            <span><strong>Autoplay radio</strong><span class="auto-d">Keep going with songs like these when the queue ends</span></span>
            <input class="switch" type="checkbox" checked={ui.autoplay} onchange={(e) => setAutoplay(e.currentTarget.checked)} />
          </label>
          <div class="queue scroll" bind:this={queueEl}>
            {#each items as item (item.key)}
              {@const at = item.at}
              {@const next = at > player.index}
              <!-- An autoplay heading is an item of its own: dragging the song under it leaves it
                   in place, and it moves with that song when another is dragged past. -->
              <div class="qitem" class:lifted={!item.head && drag?.from === at} class:shifting={!!drag && drag.from !== at}
                data-at={item.head ? undefined : at} style:transform={item.head && drag?.from === at ? undefined : shift(at)}
                animate:flip={{ duration: 260 * motion, easing: cubicOut }}>
              {#if item.head}
                <p class="qhead">Autoplay: songs like {item.head}<span>Added because autoplay is on. Turn it off to stop when your queue ends.</span></p>
              {:else}
              {@const q = item.t}
              <div class="qline">
                {#if swipe?.at === at}<span class="qbin" aria-hidden="true"><Icon name="trash" size={18} />Remove</span>{/if}
                <button
                  class="qrow"
                  class:now={at === player.index}
                  class:past={at < player.index}
                  class:settling={swipe?.at === at && swipe.settling}
                  style:transform={swipe?.at === at && swipe.dx ? `translateX(${swipe.dx}px)` : undefined}
                  aria-current={at === player.index ? 'true' : undefined}
                  use:prefetchOnHover={q.id}
                  onclick={() => tapRow(at)}
                  onpointerdown={(e) => rowDown(e, at)}
                  onpointermove={(e) => rowMove(e, at)}
                  onpointerup={() => rowUp(at)}
                  onpointercancel={rowCancel}
                >
                  {#if q.thumb}<img class="qart" src={img(q.thumb)} alt="" loading="lazy" />{:else}<div class="qart"></div>{/if}
                  <span class="qtext"><span class="ellipsis qt">{q.title}</span><span class="ellipsis qs">{artistLine(q)}</span></span>
                  <span class="why">{at === player.index ? 'Playing' : next ? why(q.id) : ''}</span>
                  <span class="qd">{fmtTime(q.duration)}</span>
                </button>
                {#if next}
                  <span class="qedit">
                    <button class="qbtn desk-only" title="Remove from queue" aria-label="Remove {q.title} from queue" onclick={() => removeAt(at)}><Icon name="x" size={16} /></button>
                    <button class="qbtn qgrip" title="Drag to move" aria-label="Move {q.title}"
                      onpointerdown={(e) => gripDown(e, at)} onpointermove={gripMove} onpointerup={gripUp} onpointercancel={gripUp} onlostpointercapture={gripUp}><Icon name="grip" size={18} /></button>
                  </span>
                {/if}
              </div>
              {/if}
              </div>
            {/each}
            {#if player.index + 1 >= player.queue.length}
              <p class="empty">
                {#if ui.autoplay}Finding songs like this one…{:else}Nothing queued. Turn on autoplay radio to keep the music going.{/if}
              </p>
            {/if}
          </div>
        {:else}
          <Lyrics />
        {/if}
      </section>
    </div>
  {:else}
    <p class="empty">Nothing is playing.</p>
  {/if}
</div>

<style>
  .np {
    position: absolute;
    inset: 0;
    z-index: 10;
    display: flex;
    flex-direction: column;
    color: var(--np-text);
    background: radial-gradient(1100px 700px at 22% 30%, var(--np-bg, var(--np-bg-default)) 0%, var(--np-bg-2, var(--np-bg-2-default)) 100%);
    transition: background 0.4s;
  }
  header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px 24px;
  }
  .round {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: color-mix(in srgb, black 22%, transparent);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .from {
    font-size: 13px;
    color: var(--np-muted);
  }
  .from strong {
    color: var(--np-text);
    font-weight: 600;
  }
  .spacer {
    flex: 1;
  }
  /* Two columns that fill exactly the height Now Playing has, so the panel ends above the
     player bar however tall the window is. (A wrapping flex row sized the panel by its
     content plus a 100vh guess, and it ran ~40px under the bar.) */
  .body {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: minmax(280px, 440px) minmax(0, 1fr);
    gap: 48px;
    padding: 4px 56px 32px;
  }
  .left {
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 20px;
    justify-content: safe center;
  }
  /* The cover gives way first when the window is short: it takes the height left after the
     title and controls (its width follows), and never more than the column's width. */
  .art {
    flex: 0 1 440px;
    min-height: 96px;
    width: auto;
    max-width: 100%;
    align-self: flex-start;
    aspect-ratio: 1;
    border-radius: var(--r-lg);
    object-fit: cover;
    background: color-mix(in srgb, black 25%, transparent);
    box-shadow: 0 24px 48px rgba(0, 0, 0, 0.35);
  }
  .meta {
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }
  .titles {
    flex: 1;
    min-width: 0;
  }
  .heart {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--np-muted);
    flex: none;
  }
  .heart.on {
    color: var(--np-text);
  }
  /* A radio playing: lit like the song playing in Up next, so it reads as a switch that's on. */
  .heart.radio.on {
    color: var(--accent, var(--np-text));
    background: color-mix(in srgb, var(--accent, var(--np-text)) 16%, transparent);
    border-radius: 999px;
  }
  h1 {
    font-size: 30px;
    font-weight: 800;
    line-height: 1.1;
  }
  .artist {
    font-size: 18px;
    color: var(--np-muted);
    margin-top: 4px;
  }
  .album {
    font-size: 14px;
    color: var(--np-muted);
  }
  .title-link {
    padding: 0;
    font: inherit;
    color: inherit;
    text-align: left;
  }
  .album-link {
    display: block;
    padding: 0;
    text-align: left;
    font: inherit;
    font-size: 14px;
  }
  /* Hover only where there's a pointer: after a tap a touchscreen keeps :hover, which left
     the underline stuck. */
  @media (hover: hover) {
    .album-link:hover {
      text-decoration: underline;
    }
  }
  .album-link:focus-visible {
    text-decoration: underline;
  }
  .progress {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  /* The column's 20px gap is right around the cover, too loose between the titles and the bar. */
  .meta + .progress {
    margin-top: -8px;
  }
  /* The bar's own flex: 1 is for the player bar's row; in this column it collapsed the bar
     to 0px tall, so the times sat on the line and the knob over them. */
  .progress :global(.track) {
    flex: none;
  }
  .times {
    display: flex;
    justify-content: space-between;
    font-size: 13px;
    color: var(--np-muted);
    font-variant-numeric: tabular-nums;
  }
  .controls {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 28px;
  }
  .ctl {
    width: 52px;
    height: 52px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .big {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    background: var(--np-text);
    color: var(--np-bg-2, var(--np-bg-2-default));
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .panel {
    flex: 999 1 420px;
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
    background: color-mix(in srgb, black 20%, transparent);
    border-radius: var(--r-lg);
    padding: 18px 20px;
  }
  /* Narrow windows: stack, and let the whole screen scroll instead. */
  @media (max-width: 900px) {
    /* A flex column, not a one-column grid: with min-height: 0 on the items, the grid's rows
       shrank to fit the screen and the panel slid over the cover. */
    .body {
      display: flex;
      flex-direction: column;
      overflow-y: auto;
      padding: 4px 24px 24px;
      gap: 24px;
    }
    .left {
      flex: none;
      max-width: 440px;
    }
    .panel {
      flex: none;
      height: 70vh;
    }
  }
  .phone-only {
    display: none;
  }
  /* Phone: Now Playing is its own full screen over the tab bar (see the block below). */
  @media (max-width: 640px) {
    /* One screen, no scrolling: the cover gives way on short phones, and Up next and lyrics
       wait in a sheet whose bar is pinned at the bottom. */
    /* clip, not hidden: a hidden box can still be scrolled by code, which once slid the whole
       player up to the lyrics. */
    .np {
      position: fixed;
      z-index: 40;
      overflow: clip;
      touch-action: none;
      --peek: calc(64px + env(safe-area-inset-bottom));
    }
    .art.settling {
      transition: transform 0.12s ease-out, opacity 0.12s ease-out;
    }
    .np:not(.dragging) {
      transition: transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    /* Everything sits on one 24px gutter: the close button, cover, titles and the icons at
       both ends of the transport row (their buttons pulled out by their padding). */
    /* Header: a bare chevron, the source centered on two lines, the sleep timer. */
    header {
      display: grid;
      grid-template-columns: 64px 1fr 64px;
      padding: calc(4px + env(safe-area-inset-top)) 24px 0;
    }
    header .spacer {
      display: none;
    }
    .round {
      background: none;
      margin-left: -10px;
    }
    .from {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      font-size: 11px;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }
    .from strong {
      font-size: 13px;
      letter-spacing: 0;
      text-transform: none;
    }
    .desk-only {
      display: none;
    }
    .body {
      overflow: clip;
      padding: 8px 24px calc(var(--peek) + 8px);
      gap: 0;
    }
    /* The cover sits centered in the room above; the song, progress and controls stay
       anchored at the bottom, where the thumb is. */
    /* Fixed, tight steps inside the song block (title, seek bar, times, controls); the spare
       height goes in three equal parts: above the cover, between cover and title, and under
       the controls (the auto margins on .art and .controls). */
    .left {
      flex: 1 1 auto;
      min-height: 0;
      max-width: none;
      justify-content: flex-start;
      gap: 0;
    }
    /* Square at the full width when there's room; shorter phones shrink it (width follows). */
    .art {
      flex: 0 1 calc(100vw - 48px);
      width: auto;
      min-height: 120px;
      margin: auto 0;
      align-self: center;
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.35);
    }
    /* Spacing like Spotify's player: the cover takes the slack, the bottom group gets a
       steady rhythm (title, 24, seek bar, 12, controls, 24, sheet bar). */
    h1,
    .title-link {
      font-size: 22px;
      line-height: 1.2;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      overflow: hidden;
    }
    .artist {
      font-size: 15px;
      line-height: 1.4;
      margin-top: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    /* Room for a two-line title whatever this song's is, sitting on the bottom: the cover
       takes the height left above, so a title that wraps no longer moves or resizes it. */
    .meta {
      align-items: flex-end;
    }
    .titles {
      min-height: calc(2 * 22px * 1.2 + 2px + 15px * 1.4);
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
    }
    .album {
      display: none;
    }
    .meta + .progress {
      margin-top: 10px;
    }
    .controls {
      margin-top: 12px;
      margin-bottom: auto;
    }
    .times {
      font-size: 12px;
      margin-top: -4px;
    }
    .meta .heart {
      margin-right: -10px;
    }
    .meta .heart + .heart {
      margin-left: -12px;
    }
    /* Not after the radio button: its lit background would touch the heart. */
    .meta .heart.radio + .heart {
      margin-left: 4px;
    }
    .controls {
      gap: 0;
      justify-content: space-between;
    }
    .phone-only {
      display: flex;
    }
    .side-ctl {
      width: 64px;
      color: var(--np-muted);
      --text: var(--np-text);
      --muted: var(--np-muted);
    }
    .side-ctl.right {
      justify-content: flex-end;
    }
    .side-ctl:not(.right) :global(.icon-btn) {
      margin-left: -11px;
    }
    .side-ctl.right :global(.icon-btn) {
      margin-right: -11px;
    }
    .side-ctl :global(.icon-btn) {
      color: var(--np-muted);
    }
    .side-ctl :global(.icon-btn.on) {
      color: var(--np-text);
    }
    /* The sheet: parked with only its handle and tabs showing, pulled up to just under the
       header. A drag sets its transform inline (sheetTransform). */
    .panel {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      top: calc(64px + env(safe-area-inset-top));
      height: auto;
      flex: none;
      gap: 10px;
      z-index: 2;
      padding: 0 16px env(safe-area-inset-bottom);
      border-radius: 20px 20px 0 0;
      background: color-mix(in srgb, var(--np-bg-2, var(--np-bg-2-default)) 92%, black);
      box-shadow: 0 -8px 24px rgb(0 0 0 / 0.25);
      transform: translateY(calc(100% - var(--peek)));
    }
    .panel.open {
      transform: translateY(0);
    }
    .panel.dragging {
      will-change: transform;
    }
    /* Parked, only the handle and the tabs show; the list under them stays hidden instead of
       peeking out as a sliver (it fades in as the sheet comes up). */
    /* :global: the lyrics are another component's element, which a scoped selector skipped,
       so their sliver still showed. */
    .panel > :global(:not(.grab):not(.tabs)) {
      transition: opacity 0.2s;
    }
    .panel:not(.open):not(.dragging) > :global(:not(.grab):not(.tabs)) {
      opacity: 0;
      pointer-events: none;
    }
    .panel:not(.dragging) {
      transition: transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    .grab {
      flex: none;
      height: 20px;
      justify-content: center;
      align-items: center;
    }
    .grab span {
      width: 36px;
      height: 4px;
      border-radius: 2px;
      background: color-mix(in srgb, var(--np-text) 35%, transparent);
    }
    /* Parked, the bar is two even labels; pulled up, the chosen one fills. */
    .tabs {
      flex: none;
      margin-top: -6px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .tabs .spacer {
      display: none;
    }
    .tabs:has(.save) {
      grid-template-columns: 1fr 1fr auto;
    }
    .tabs button.save {
      width: 40px;
    }
    .tabs button {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    /* Above Up next's list, so it doesn't scroll away with it. */
    .auto-row {
      background: color-mix(in srgb, var(--np-bg-2, var(--np-bg-2-default)) 92%, black);
      display: flex;
      justify-content: space-between;
      gap: 16px;
      padding: 8px 8px 14px;
      margin-bottom: 4px;
      border-bottom: 1px solid color-mix(in srgb, var(--np-text) 10%, transparent);
      font-size: 14px;
      color: var(--np-text);
    }
    .auto-row > span {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .auto-d {
      font-size: 12px;
      color: var(--np-muted);
    }
    .panel :global(.scroll) {
      touch-action: pan-y;
    }
    .qd {
      display: none;
    }
    .why {
      max-width: 38%;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
  :global([data-theme='light']) .panel {
    background: color-mix(in srgb, white 45%, transparent);
  }
  .tabs {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .tabs button {
    height: 40px;
    padding: 0 18px;
    border-radius: 999px;
    font-weight: 600;
    color: var(--np-muted);
    /* With the sheet's slide, not before it. */
    transition: background 0.28s, color 0.28s;
  }
  .tabs button.save {
    width: 40px;
    padding: 0;
    display: grid;
    place-items: center;
  }
  @media (hover: hover) {
    .tabs button.save:hover {
      color: var(--np-text);
      background: color-mix(in srgb, var(--np-text) 10%, transparent);
    }
  }
  .tabs button.sel {
    background: var(--np-text);
    color: var(--np-bg-2, var(--np-bg-2-default));
  }
  .auto {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--np-muted);
    cursor: pointer;
  }
  .auto {
    font-weight: 600;
    padding-right: 4px;
  }
  .queue {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
    /* Clear of the scrollbar, which WebKitGTK draws over the content. */
    padding-right: 18px;
  }
  @media (max-width: 640px) {
    .queue {
      padding-right: 0;
    }
  }
  .qitem {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  /* Over the first song autoplay added: says where the rest of Up next comes from. */
  .qhead {
    margin: 14px 8px 4px;
    font-size: 13px;
    font-weight: 600;
    color: var(--np-text);
  }
  .qhead span {
    display: block;
    font-weight: 400;
    color: var(--np-muted);
  }
  .qrow {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 6px 8px;
    border-radius: var(--r-md);
    text-align: left;
    min-height: 52px;
  }
  @media (hover: hover) {
    .qrow:hover {
      background: color-mix(in srgb, var(--np-text) 8%, transparent);
    }
  }
  .qrow {
    transition: background 0.25s, opacity 0.25s;
  }
  .qline {
    position: relative;
    display: flex;
    align-items: center;
  }
  .qline .qrow {
    flex: 1;
    min-width: 0;
  }
  .qrow.settling {
    transition: transform 0.18s ease-out;
  }
  /* Behind a song swiped left: what letting go does. */
  .qbin {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 6px;
    padding-right: 20px;
    border-radius: var(--r-md);
    background: #c0392b;
    color: white;
    font-size: 13px;
    font-weight: 700;
  }
  .qline:has(.qbin) .qrow {
    background: var(--np-bg-2, var(--np-bg-2-default));
  }
  /* Desktop: remove and move show over the song's duration while the pointer is on it. */
  .qedit {
    position: absolute;
    right: 6px;
    top: 50%;
    translate: 0 -50%;
    display: flex;
    gap: 2px;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.15s;
  }
  /* Keyboard focus only: WebKit focuses a pressed button, which would leave them shown over
     the duration after the pointer moves on. */
  .qline:hover .qedit,
  .qline:has(:focus-visible) .qedit,
  .lifted .qedit {
    opacity: 1;
    pointer-events: auto;
  }
  .qline:has(.qedit):hover .qd,
  .qline:has(.qedit):hover .why,
  .qline:has(:focus-visible) .qd,
  .qline:has(:focus-visible) .why,
  .lifted .qd,
  .lifted .why {
    visibility: hidden;
  }
  .qbtn {
    width: 30px;
    height: 30px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    color: var(--np-muted);
  }
  .qbtn:hover {
    color: var(--np-text);
    background: color-mix(in srgb, var(--np-text) 10%, transparent);
  }
  .qgrip {
    cursor: grab;
    touch-action: none;
  }
  .lifted {
    position: relative;
    z-index: 2;
  }
  .lifted .qrow {
    background: color-mix(in srgb, var(--np-text) 14%, var(--np-bg-2, var(--np-bg-2-default)));
    box-shadow: 0 8px 24px rgb(0 0 0 / 0.35);
  }
  .lifted .qgrip {
    cursor: grabbing;
  }
  .shifting {
    transition: transform 0.15s ease-out;
  }
  /* Phone: the grip always shows, beside the song; a swipe left removes it. */
  @media (max-width: 640px) {
    .qedit {
      position: static;
      translate: none;
      opacity: 1;
      pointer-events: auto;
    }
    .qline:has(.qedit):hover .why,
    .qline:has(:focus-visible) .why {
      visibility: visible;
    }
    .qbtn.desk-only {
      display: none;
    }
    .qgrip {
      width: 40px;
      height: 44px;
    }
  }
  /* The song you tapped, playing; the ones you skipped to get there. */
  .qrow.now {
    background: color-mix(in srgb, var(--np-text) 10%, transparent);
  }
  .qrow.now .qt,
  .qrow.now .why {
    color: var(--accent, var(--np-text));
  }
  .qrow.past {
    opacity: 0.45;
  }
  .qart {
    width: 40px;
    height: 40px;
    border-radius: var(--r-sm);
    object-fit: cover;
    flex: none;
    background: color-mix(in srgb, black 25%, transparent);
  }
  .qtext {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .qt {
    font-weight: 600;
  }
  .qs,
  .qd,
  .why {
    font-size: 13px;
    color: var(--np-muted);
  }
  .why {
    font-weight: 600;
    white-space: nowrap;
  }
  .qd {
    font-variant-numeric: tabular-nums;
    width: 40px;
    text-align: right;
  }
  .empty {
    color: var(--np-muted);
    padding: 24px;
    font-size: 15px;
  }
  /* After .auto, which would otherwise show both switches everywhere. */
  .auto.phone-only {
    display: none;
  }
  @media (max-width: 640px) {
    .auto.phone-only {
      display: flex;
    }
    .auto.desk-only {
      display: none;
    }
  }
</style>
