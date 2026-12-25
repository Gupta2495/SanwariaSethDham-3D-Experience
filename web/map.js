const svgNS = 'http://www.w3.org/2000/svg'

const areas = {
  township: { label: 'Township', bounds: [-205, -325, 460, 655], points: ['North parking', 'Mandir cottage', 'Prasad counter', 'Meera Rangmanch', 'Yashoda Vihar', 'Bhojanshala', 'Covered approach', 'Township'] },
  grounds: { label: 'Temple grounds', bounds: [-27, -81, 266, 167], points: ['Temple', 'Garden', 'Main gate', 'Gallery lawn', 'VIP parking', 'Round junction', 'Side exit', 'Entrance', 'Side ramp', 'North shrine', 'South shrine'] },
  temple: { label: 'Temple interior', bounds: [-15, -22, 77, 44], points: ['Darshan', 'Main mandap', 'Outer dome', 'Right passage', 'Left passage'] }
}

function areaFor(place) {
  if (place.x < -30 || Math.abs(place.y) > 80 || ['Township', 'Region', 'Local roads', 'Covered approach', 'Canopy walk'].includes(place.name)) return 'township'
  if (place.x > -13 && place.x < 59 && Math.abs(place.y) <= 14 && !['Temple', 'Pathway'].includes(place.name)) return 'temple'
  return 'grounds'
}

function svgNode(tag, attrs) {
  const node = document.createElementNS(svgNS, tag)
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value)
  return node
}

export function setupMap({ views, stroll, goView, button, ready=()=>true }) {
  const styles = document.createElement('style')
  styles.textContent = `
    #dham-map{box-sizing:border-box; width:min(940px,calc(100% - 22px));max-width:none;max-height:92dvh;padding:0;border:1px solid #dacebb;border-radius:20px;background:#fbf6eb;color:#392c25;box-shadow:0 24px 80px #22140b55;font:15px/1.4 system-ui,sans-serif}
    #dham-map::backdrop{background:#21181180;backdrop-filter:blur(4px)}
    #dham-map *{box-sizing:border-box}
    #dham-map button{appearance:none;position:static;font:inherit;white-space:normal;background:#fffaf1;color:inherit;border:1px solid #deceb8;border-radius:9px;box-shadow:none;padding:7px 12px;cursor:pointer}
    #dham-map button:hover,#dham-map button[aria-pressed="true"]{background:#efe0c9}
    #dham-map button:focus-visible,#dham-map input:focus-visible,#dham-map svg g:focus-visible{outline:2px solid #a64c32;outline-offset:2px}
    #dham-map .dm-heading{display:flex;justify-content:space-between;align-items:center;padding:15px 19px;border-bottom:1px solid #e7dac7}
    #dham-map h2{font:600 28px/1.1 Georgia,serif;margin:0}
    #dham-map .dm-body{display:grid;grid-template-columns:minmax(0,1fr) 265px;min-width:0}
    #dham-map .dm-cartography{padding:14px;min-width:0}
    #dham-map .dm-tabs{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}
    #dham-map .dm-tabs button{padding:6px 9px;font-size:13px}
    #dham-map .dm-canvas{position:relative;background:#eae9d8;border:1px solid #dad4bd;border-radius:12px;overflow:hidden}
    #dham-map svg{display:block;width:100%;height:min(55dvh,520px)}
    #dham-map svg g[role="button"]{cursor:pointer}
    #dham-map .dm-legend{display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:#57483b;margin-top:8px}
    #dham-map .dm-side{min-width:0;border-left:1px solid #e7dac7;padding:14px;display:flex;flex-direction:column;gap:9px}
    #dham-map label{font-weight:650}
    #dham-map input{appearance:none;width:100%;min-height:40px;border:1px solid #d7c6ae;border-radius:9px;background:#fffaf1;color:inherit;padding:8px 10px;font:inherit}
    #dham-map .dm-list{list-style:none;padding:0;margin:0;height:clamp(125px,32dvh,335px);overflow:auto;display:grid;align-content:start;gap:4px}
    #dham-map .dm-list button{width:100%;text-align:left;display:flex;align-items:baseline;justify-content:space-between;gap:7px}
    #dham-map small{color:#67594d;font-size:11px}
    #dham-map .dm-selection{border-top:1px solid #e7dac7;padding-top:9px;display:grid;gap:6px}
    #dham-map .dm-go{background:#8e412d;color:white;border-color:#8e412d;font-weight:650}
    #dham-map .dm-go:hover{background:#71321f}
    #dham-map [hidden]{display:none}
    @media(max-width:640px){
      #dham-map .dm-body{display:block}
      #dham-map .dm-side{border-left:0;border-top:1px solid #e7dac7}
      #dham-map svg{height:clamp(170px,34dvh,290px)}
      #dham-map .dm-list{height:clamp(75px,16dvh,180px)}
      #dham-map .dm-heading{padding:11px 14px}
      #dham-map h2{font-size:24px}
    }
  `
  document.head.append(styles)
  const dialog = document.createElement('dialog')
  dialog.id = 'dham-map'
  dialog.setAttribute('aria-labelledby', 'dm-title')
  dialog.innerHTML = `
    <div class="dm-heading"><h2 id="dm-title">Explore the dham</h2><button type="button" class="dm-close" autofocus>Close</button></div>
    <div class="dm-body">
      <div class="dm-cartography">
        <div class="dm-tabs" role="group" aria-label="Map area"></div>
        <div class="dm-canvas"><svg aria-label="Destination map" role="group"></svg></div>
        <div class="dm-legend"><span>● Viewpoint</span><span>◆ Walk start</span><span>◎ Your location</span></div>
      </div>
      <div class="dm-side">
        <label for="dm-search">Find a destination</label>
        <input id="dm-search" type="search" placeholder="Search places" autocomplete="off">
        <ul class="dm-list" aria-label="Destinations"></ul>
        <div class="dm-selection" hidden><strong class="dm-name"></strong><button type="button" class="dm-go"></button></div>
      </div>
    </div>`
  document.body.append(dialog)
  const get = selector => dialog.querySelector(selector)
  const search = get('input'), list = get('.dm-list'), map = get('svg'), tabs = get('.dm-tabs')
  const selection = get('.dm-selection'), action = get('.dm-go')
  const places = views.flatMap(([name, x, y], index) => index === 23 ? [] : [{ name, x, y, index, type: 'Viewpoint' }])
  const starts = Array.isArray(stroll.names) ? stroll.start : stroll.names
  for (const [name, [x, y]] of Object.entries(starts ?? {})) places.push({ name, x, y, type: 'Walk start' })
  for (const place of places) place.area = areaFor(place)
  let active = 'grounds', selected, roads = [], lanes = []

  function choose(place, source) {
    selected = place
    active = place.area
    render()
    if (source === 'map') action.focus()
    if (source === 'list') list.querySelector('[aria-pressed="true"]')?.focus()
  }

  for (const [key, { label }] of Object.entries(areas)) {
    const tab = document.createElement('button')
    tab.type = 'button'
    tab.dataset.area = key
    tab.textContent = label
    tab.onclick = () => { active = key; selected = null; search.value = ''; render() }
    tabs.append(tab)
  }

  function drawMap(matches) {
    map.replaceChildren()
    const { bounds, points, label } = areas[active]
    map.setAttribute('viewBox', bounds.join(' '))
    map.setAttribute('aria-label', label + ' destination map')
    const unit = active === 'township' ? 2.2 : active === 'grounds' ? 1 : .34
    const add = (tag, attrs) => map.appendChild(svgNode(tag, attrs))
    const rect = (x, y, width, height, fill, rx = 0) => add('rect', { x, y: -y-height, width, height, fill, rx })
    const path = (d, stroke, width) => add('path', { d, stroke, 'stroke-width': width, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
    if (active === 'township') {
      for (const [width, p] of lanes) {
        const d = []
        for (let i = 0; i < p.length; i += 2) d.push((i ? 'L' : 'M') + (.997564 * p[i] - .069756 * p[i+1]).toFixed(1) + ' ' + (-.069756 * p[i] - .997564 * p[i+1]).toFixed(1))
        path(d.join(''), '#cfc6b4', width)
      }
      for (const [townX, townY, , width, depth, , angle, color] of roads) {
        const x = .997564 * townX - .069756 * townY
        const y = .069756 * townX + .997564 * townY
        if (x+width < bounds[0] || x-width > bounds[0]+bounds[2] || -y+width < bounds[1] || -y-width > bounds[1]+bounds[3]) continue
        add('rect', { x: -width/2, y: -depth/2, width, height: depth, fill: '#' + color, transform: `translate(${x} ${-y}) rotate(${-angle * 180 / Math.PI - 4})` })
      }
      rect(-20, -55, 232, 110, '#ddcfaf', 4)
      path('M217 40L217 0 121 0 28 0M80 -48L80 -143 80 -170', '#fbf3e0', 6)
      rect(-10, -13, 69, 26, '#bea88b', 3)
    } else if (active === 'grounds') {
      rect(-20, -56, 232, 112, '#ded0b1', 4)
      for (const y of [-44, 13]) rect(21, y, 100, 31, '#c9d4ac', 3)
      rect(150, 14, 41, 28, '#cab99e', 2)
      rect(150, -42, 41, 28, '#cab99e', 2)
      path('M217 0H-13M-13 -49H121V49H-13V-49M81 -49V-79M216 -2L217 42', '#fff2dc', 6)
      add('circle', { cx: 130, cy: 0, r: 17, fill: '#f5e6cd' })
      rect(-10, -13, 32, 26, '#bea88b', 3)
      rect(22, -8, 38, 16, '#bea88b', 2)
    } else {
      rect(-11, -13.4, 34, 26.8, '#d0b699', 2)
      rect(23, -7.5, 35, 15, '#dcc8a9', 2)
      rect(-5, -5.5, 10, 11, '#b59579', 1)
      path('M58 0H3M15.5 -15V15', '#fbefda', 2)
      for (const x of [15.5, 41]) add('circle', { cx: x, cy: 0, r: 6, fill: '#ecdbc2', opacity: '.7' })
    }
    const visible = search.value.trim() ? matches.filter(place => place.area === active) : points.map(name => places.find(place => place.name === name && place.area === active)).filter(Boolean)
    const pinPlaces = [...new Set([...visible.filter(place => place !== selected), ...(selected ? [selected] : [])])]
    for (const place of pinPlaces) {
      if (place.area !== active) continue
      const pin = add('g', { role: 'button', tabindex: 0, 'aria-label': place.name + ', ' + place.type, transform: `translate(${place.x} ${-place.y})` })
      const r = 3.4 * unit
      const fill = place === selected ? '#55271c' : place.type === 'Viewpoint' ? '#973f2e' : '#3d6659'
      pin.append(svgNode('circle', { r: 8 * unit, fill: 'transparent' }))
      const marker = place.type === 'Viewpoint' ? svgNode('circle', { r, fill }) : svgNode('rect', { x: -r, y: -r, width: 2*r, height: 2*r, transform: 'rotate(45)', fill })
      marker.setAttribute('stroke', '#fff8eb')
      marker.setAttribute('stroke-width', unit)
      pin.append(marker)
      const title = svgNode('title', {})
      title.textContent = place.name
      pin.append(title)
      if (place === selected || !search.value.trim()) {
        const nearRight = place.x > bounds[0] + bounds[2] * .68
        const name = svgNode('text', { x: (nearRight ? -1 : 1) * 5.1 * unit, y: -4.6 * unit, 'text-anchor': nearRight ? 'end' : 'start', 'font-size': 5.5 * unit, 'font-weight': '650', fill: '#392c25', stroke: '#f8f3e6', 'stroke-width': 1.7 * unit, 'paint-order': 'stroke' })
        name.textContent = place.name
        pin.append(name)
      }
      pin.onclick = () => choose(place, 'map')
      pin.onkeydown = event => {
        if (!['Enter', ' '].includes(event.key)) return
        event.preventDefault()
        choose(place, 'map')
      }
    }
    if (stroll.man.visible) {
      const [x, y] = stroll.position()
      if (Number.isFinite(x) && Number.isFinite(y)) {
        const here = add('circle', { cx: x, cy: -y, r: 5.5 * unit, fill: 'none', stroke: '#305d84', 'stroke-width': 1.5 * unit, 'pointer-events': 'none' })
        const title = svgNode('title', {})
        title.textContent = 'Your location'
        here.append(title)
      }
    }
  }

  function render() {
    const query = search.value.trim().toLowerCase()
    const matches = places.filter(place => query ? `${place.name} ${place.type}`.toLowerCase().includes(query) : place.area === active)
    for (const tab of tabs.children) tab.setAttribute('aria-pressed', String(tab.dataset.area === active))
    drawMap(matches)
    list.replaceChildren()
    for (const place of matches) {
      const li = document.createElement('li'), item = document.createElement('button'), type = document.createElement('small')
      item.type = 'button'
      item.textContent = place.name
      type.textContent = place.type
      item.append(type)
      item.setAttribute('aria-pressed', String(place === selected))
      item.onclick = () => choose(place, 'list')
      li.append(item)
      list.append(li)
    }
    if (!matches.length) {
      const empty = document.createElement('li')
      empty.textContent = 'No destinations found.'
      list.append(empty)
    }
    selection.hidden = !selected
    if (selected) {
      get('.dm-name').textContent = selected.name
      action.disabled=!ready()
      action.textContent = action.disabled ? '3D required for visit' : selected.type === 'Viewpoint' ? 'Open viewpoint' : 'Start walking here'
    }
  }

  new MutationObserver(()=>{if(dialog.open&&selected)render()}).observe(document.getElementById('walk'),{attributes:true,attributeFilter:['disabled']})
  action.onclick = () => {
    if (!selected) return
    dialog.close()
    if (selected.type === 'Viewpoint') goView(selected.index)
    else stroll.go(selected.name)
  }
  search.oninput = () => { selected = null; render() }
  get('.dm-close').onclick = () => dialog.close()
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close() })
  button.setAttribute('aria-haspopup', 'dialog')
  button.addEventListener('click', () => {
    selected = null
    search.value = ''
    active = stroll.man.visible && Math.abs(stroll.position()[1]) > 80 ? 'township' : 'grounds'
    render()
    dialog.showModal()
  })
  fetch(new URL('./roads.json?r41', import.meta.url)).then(response => response.ok ? response.json() : { l: [] }).then(data => { lanes = data.l; if (dialog.open && active === 'township') render() }).catch(() => {})
  fetch(new URL('./town.json?r41', import.meta.url))
    .then(response => response.ok ? response.json() : [])
    .then(data => {
      roads = data.filter(([, , z, width, depth, height, , color]) =>
        (z < .15 && height <= .28 && width >= 3 && depth >= 3 && ['bcb6ac', 'c1b9af', 'b8b5a9', 'd7c9b5'].includes(color)) ||
        (z < 1 && height > 1 && width >= 6 && depth >= 6)
      )
      if (dialog.open && active === 'township') render()
    })
    .catch(() => {})
}
