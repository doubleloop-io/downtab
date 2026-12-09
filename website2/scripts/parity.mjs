#!/usr/bin/env node
/*
  Layout parity between the Next.js landing (website2, static export in out/) and its static port (website3).
  Loads both pages in headless Chrome at a desktop and a phone viewport, then compares:
  - position and size of every section, heading, paragraph, list item and button (1 px tolerance);
  - the scroll-linked effects: video scale and footer reveal at a few scroll positions.
  Exits 1 on any difference. No dependencies: Node 22+ (global WebSocket) and a local Chrome.

  Usage: npm run parity   (builds the static export first)
  Chrome path: CHROME env var, otherwise the default macOS location.
*/
import { spawn } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { tmpdir } from "node:os"
import { extname, join, resolve } from "node:path"

const ROOT = resolve(import.meta.dirname, "..")
const SITES = { next: join(ROOT, "out"), static: resolve(ROOT, "../website3") }
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const TOLERANCE_PX = 1
const SCALE_TOLERANCE = 0.01
const MAX_REPORTED = 12
const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900, mobile: false, scrolls: [800, 1200, "bottom"] },
  { name: "phone", width: 390, height: 844, mobile: true, scrolls: [600, "bottom"] },
]
// GSAP scrubs with 0.8 s of smoothing: give both pages time to settle after a jump
const SETTLE_MS = 1500

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
  ".woff2": "font/woff2",
  ".txt": "text/plain",
}

function serve(dir) {
  const server = createServer((request, response) => {
    let path = join(dir, decodeURIComponent(new URL(request.url, "http://x").pathname))
    try {
      if (statSync(path).isDirectory()) path = join(path, "index.html")
      const body = readFileSync(path)
      response.writeHead(200, { "content-type": MIME[extname(path)] ?? "application/octet-stream" })
      response.end(body)
    } catch {
      response.writeHead(404).end()
    }
  })
  return new Promise((done) => server.listen(0, "127.0.0.1", () => done(server)))
}

function launchChrome() {
  const profile = mkdtempSync(join(tmpdir(), "parity-chrome-"))
  const chrome = spawn(CHROME, [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--mute-audio",
    "--autoplay-policy=no-user-gesture-required",
    "about:blank",
  ])
  const endpoint = new Promise((done, fail) => {
    let log = ""
    chrome.stderr.on("data", (chunk) => {
      log += chunk
      const match = log.match(/DevTools listening on (ws:\/\/\S+)/)
      if (match) done(match[1])
    })
    chrome.on("exit", () => fail(new Error(`Chrome exited before DevTools was ready:\n${log}`)))
  })
  const stop = async () => {
    const exited = new Promise((done) => chrome.once("exit", done))
    chrome.kill()
    await exited
    rmSync(profile, { recursive: true, force: true })
  }
  return { endpoint, stop }
}

// Minimal DevTools protocol client over one browser connection, with flattened page sessions
async function connect(url) {
  const socket = new WebSocket(url)
  await new Promise((done, fail) => {
    socket.onopen = done
    socket.onerror = fail
  })
  let nextId = 0
  const pending = new Map()
  const listeners = new Set()
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    if (message.id !== undefined) {
      const { done, fail } = pending.get(message.id)
      pending.delete(message.id)
      if (message.error) fail(new Error(message.error.message))
      else done(message.result)
    } else {
      listeners.forEach((listener) => listener(message))
    }
  }
  const send = (method, params = {}, sessionId) =>
    new Promise((done, fail) => {
      const id = nextId++
      pending.set(id, { done, fail })
      socket.send(JSON.stringify({ id, method, params, sessionId }))
    })
  const once = (method, sessionId) =>
    new Promise((done) => {
      const listener = (message) => {
        if (message.method === method && message.sessionId === sessionId) {
          listeners.delete(listener)
          done(message.params)
        }
      }
      listeners.add(listener)
    })
  return { send, once, close: () => socket.close() }
}

async function openPage(cdp, viewport) {
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" })
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true })
  const send = (method, params) => cdp.send(method, params, sessionId)
  await send("Page.enable")
  await send("Emulation.setDeviceMetricsOverride", {
    width: viewport.width,
    height: viewport.height,
    deviceScaleFactor: 1,
    mobile: viewport.mobile,
  })
  await send("Emulation.setTouchEmulationEnabled", { enabled: viewport.mobile })
  // Headless Chrome throttles requestAnimationFrame in background tabs, and GSAP runs on it
  const evaluate = async (expression) => {
    await send("Page.bringToFront")
    const { result, exceptionDetails } = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    })
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
    return result.value
  }
  const load = async (url) => {
    const loaded = cdp.once("Page.loadEventFired", sessionId)
    await send("Page.navigate", { url })
    await loaded
    await evaluate("document.fonts.ready.then(() => new Promise((done) => setTimeout(done, 500)))")
  }
  return { load, evaluate, close: () => cdp.send("Target.closeTarget", { targetId }) }
}

// Runs in the page. Same selectors on both sites: they share the element structure, not the class names
const MEASURE = `(() => {
  const selector = [
    "main section", "main h1", "main h2", "main h3", "main h4", "main li", "main p", "main .btn-primary",
    "footer h2", "footer p", "footer li",
  ].join(", ")
  // Text without whitespace: the hand-written HTML has spaces between tags that React output lacks
  return [...document.querySelectorAll(selector)].map((element) => {
    const box = element.getBoundingClientRect()
    return {
      label: element.tagName.toLowerCase() + " " + JSON.stringify((element.textContent ?? "").trim().replace(/\\s+/g, "").slice(0, 40)),
      box: [box.top + scrollY, box.left, box.width, box.height].map(Math.round),
    }
  })
})()`

const SCROLL_STATE = (position) => `(async () => {
  const top = ${JSON.stringify(position)} === "bottom" ? document.documentElement.scrollHeight : ${JSON.stringify(position)}
  scrollTo({ top, behavior: "instant" })
  await new Promise((done) => setTimeout(done, ${SETTLE_MS}))
  const scaleOf = (element) => new DOMMatrixReadOnly(getComputedStyle(element).transform).a
  const footerBox = document.querySelector("footer").getBoundingClientRect()
  return {
    scrollY: Math.round(scrollY),
    videoScale: scaleOf(document.querySelector("video").parentElement),
    footerTop: Math.round(footerBox.top),
  }
})()`

function compareLayouts(viewport, next, port) {
  const problems = []
  if (next.length !== port.length) {
    problems.push(`${viewport}: ${next.length} measured elements in website2, ${port.length} in website3`)
  }
  for (let index = 0; index < Math.min(next.length, port.length); index++) {
    const a = next[index]
    const b = port[index]
    const moved = a.box.some((value, axis) => Math.abs(value - b.box[axis]) > TOLERANCE_PX)
    if (a.label !== b.label || moved) {
      problems.push(`${viewport}: #${index} website2 ${a.label} [${a.box}] ≠ website3 ${b.label} [${b.box}]`)
    }
  }
  return problems
}

function compareScroll(viewport, position, next, port) {
  const problems = []
  const where = `${viewport} @ scroll ${position}`
  if (next.scrollY !== port.scrollY) problems.push(`${where}: scrollY ${next.scrollY} ≠ ${port.scrollY}`)
  if (Math.abs(next.videoScale - port.videoScale) > SCALE_TOLERANCE) {
    problems.push(`${where}: video scale ${next.videoScale.toFixed(4)} ≠ ${port.videoScale.toFixed(4)}`)
  }
  if (Math.abs(next.footerTop - port.footerTop) > TOLERANCE_PX) {
    problems.push(`${where}: footer top ${next.footerTop} ≠ ${port.footerTop}`)
  }
  return problems
}

async function main() {
  for (const [name, dir] of Object.entries(SITES)) {
    try {
      statSync(join(dir, "index.html"))
    } catch {
      throw new Error(`${name}: no index.html in ${dir}` + (name === "next" ? " (run: npm run parity)" : ""))
    }
  }
  const servers = { next: await serve(SITES.next), static: await serve(SITES.static) }
  const urls = Object.fromEntries(
    Object.entries(servers).map(([name, server]) => [name, `http://127.0.0.1:${server.address().port}/`]),
  )
  const chrome = launchChrome()
  const cdp = await connect(await chrome.endpoint)
  const problems = []

  try {
    for (const viewport of VIEWPORTS) {
      const pages = {
        next: await openPage(cdp, viewport),
        static: await openPage(cdp, viewport),
      }
      await pages.next.load(urls.next)
      await pages.static.load(urls.static)
      const nextLayout = await pages.next.evaluate(MEASURE)
      const portLayout = await pages.static.evaluate(MEASURE)
      problems.push(...compareLayouts(viewport.name, nextLayout, portLayout))
      console.log(`${viewport.name}: compared ${nextLayout.length} elements`)

      for (const position of viewport.scrolls) {
        const nextState = await pages.next.evaluate(SCROLL_STATE(position))
        const portState = await pages.static.evaluate(SCROLL_STATE(position))
        problems.push(...compareScroll(viewport.name, position, nextState, portState))
        console.log(
          `${viewport.name} @ ${position}: video scale ${nextState.videoScale.toFixed(4)} / ${portState.videoScale.toFixed(4)}, ` +
            `footer top ${nextState.footerTop} / ${portState.footerTop}`,
        )
      }
      await Promise.all([pages.next.close(), pages.static.close()])
    }
  } finally {
    cdp.close()
    await chrome.stop()
    Object.values(servers).forEach((server) => server.close())
  }

  if (problems.length) {
    // One change shifts everything below it: the first differences point at the cause
    const shown = problems.slice(0, MAX_REPORTED)
    const more = problems.length - shown.length
    console.error(`\n${problems.length} difference(s):\n${shown.join("\n")}${more ? `\n… and ${more} more` : ""}`)
    process.exit(1)
  }
  console.log("\nparity ok")
}

main().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
