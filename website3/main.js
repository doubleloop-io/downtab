"use strict"

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches
const isMobile = () => matchMedia("(max-width: 767px)").matches

const clamp01 = (value) => Math.min(1, Math.max(0, value))

// One rAF-throttled pass over every scroll-linked effect
const scrollEffects = []
let frame = 0
const runScrollEffects = () => {
  frame = 0
  scrollEffects.forEach((effect) => effect())
}
const scheduleScrollEffects = () => {
  if (!frame) frame = requestAnimationFrame(runScrollEffects)
}
addEventListener("scroll", scheduleScrollEffects, { passive: true })
addEventListener("resize", scheduleScrollEffects)

function setUpNav() {
  const header = document.querySelector("[data-nav]")
  const toggle = header.querySelector(".menu-toggle")
  const panel = document.getElementById("menu-mobile")
  const footerSlot = document.querySelector("[data-footer-slot]")
  const pageContent = document.querySelectorAll("[data-inert-with-menu]")
  let open = false

  header.querySelector(".skip-link").addEventListener("click", () => {
    document.getElementById("content").focus()
  })

  scrollEffects.push(() => {
    const overFooter = footerSlot.getBoundingClientRect().top < 96
    header.toggleAttribute("data-hidden", overFooter && !open)
  })
  // Keyboard focus inside the pill brings it back even over the footer
  header.addEventListener("focusin", () => header.removeAttribute("data-hidden"))

  const onKey = (event) => {
    if (event.key === "Escape") {
      setOpen(false, true)
      return
    }
    if (event.key !== "Tab") return
    const focusables = [...header.querySelectorAll("a[href], button:not([disabled])")].filter(
      (element) => element.offsetParent !== null,
    )
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const onPointer = (event) => {
    if (!header.contains(event.target)) setOpen(false, false)
  }

  // Open menu: page inert, Esc closes, Tab cycles inside the nav, focus on the first entry
  function setOpen(value, restoreFocus) {
    if (value === open) return
    open = value
    panel.hidden = !open
    toggle.setAttribute("aria-expanded", String(open))
    toggle.setAttribute("aria-label", open ? "Close menu" : "Menu")
    pageContent.forEach((element) => {
      element.inert = open
    })
    if (open) {
      panel.querySelector("a").focus()
      document.addEventListener("keydown", onKey)
      document.addEventListener("pointerdown", onPointer)
    } else {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onPointer)
      if (restoreFocus) toggle.focus()
    }
  }

  toggle.addEventListener("click", () => setOpen(!open, false))
  panel.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false, false)))
  header.querySelector(".nav-brand").addEventListener("click", () => setOpen(false, false))
  matchMedia("(min-width: 768px)").addEventListener("change", (event) => {
    if (event.matches) setOpen(false, false)
  })
}

// A key pressed in a field or with a modifier is not the gesture: leave it to the browser
function isTypingTarget(element) {
  if (!(element instanceof HTMLElement)) return false
  return element.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(element.tagName)
}

/*
  The ↓ key in the hero: at the top of the page ↓ drops to "How it works" while the key sinks in indaco;
  further down ↓ stays native scrolling (the key still sinks while visible). On touch it is a plain link.
*/
function setUpHeroKey() {
  const link = document.querySelector(".hero-key-link")
  const target = document.getElementById("how-it-works")
  let releaseTimer = 0

  const press = () => {
    clearTimeout(releaseTimer)
    link.dataset.pressed = "true"
  }
  // A quick tap must still show: the key stays down for a moment
  const release = () => {
    clearTimeout(releaseTimer)
    releaseTimer = setTimeout(() => {
      link.dataset.pressed = "false"
    }, 140)
  }
  const inView = () => {
    const rect = link.getBoundingClientRect()
    return rect.bottom > 0 && rect.top < innerHeight
  }

  addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown" || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (isTypingTarget(event.target) || !inView()) return
    press()
    if (scrollY < 8 && !event.repeat) {
      event.preventDefault()
      target.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" })
    }
  })
  addEventListener("keyup", (event) => {
    if (event.key === "ArrowDown") release()
  })
  link.addEventListener("pointerdown", press)
  for (const type of ["pointerup", "pointerleave", "pointercancel"]) link.addEventListener(type, release)
}

/*
  Demo video: light version on phones, plays only while in view, never autoplays with reduced motion.
  It widens while scrolling: from 62% to full width on desktop, from 92% on phones.
*/
function setUpVideo() {
  const slot = document.querySelector(".video-slot")
  const frameElement = slot.querySelector(".video-frame")
  const video = slot.querySelector("video")
  const toggle = slot.querySelector(".video-toggle")
  let userPaused = reducedMotion()

  video.src = isMobile() ? video.dataset.srcMobile : video.dataset.srcDesktop

  const play = () => video.play().catch(() => {})
  new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) video.pause()
      else if (!userPaused) play()
    },
    { threshold: 0.25 },
  ).observe(video)

  const sync = () => {
    toggle.toggleAttribute("data-playing", !video.paused)
    toggle.setAttribute("aria-label", video.paused ? "Play video" : "Pause video")
  }
  video.addEventListener("play", sync)
  video.addEventListener("pause", sync)
  toggle.addEventListener("click", () => {
    userPaused = !video.paused
    if (video.paused) play()
    else video.pause()
  })

  scrollEffects.push(() => {
    if (reducedMotion()) {
      frameElement.style.removeProperty("--video-scale")
      return
    }
    const mobile = isMobile()
    const [from, start, end] = mobile ? [0.92, 0.95, 0.55] : [0.62, 0.92, 0.18]
    const top = slot.getBoundingClientRect().top
    const progress = clamp01((start * innerHeight - top) / ((start - end) * innerHeight))
    frameElement.style.setProperty("--video-scale", String(from + (1 - from) * progress))
  })
}

function setUpCopyButtons() {
  document.querySelectorAll("[data-copy]").forEach((button) => {
    const label = button.querySelector("span")
    let timer = 0
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy)
        label.textContent = "Copied"
        clearTimeout(timer)
        timer = setTimeout(() => {
          label.textContent = "Copy"
        }, 2000)
      } catch {
        // Clipboard unavailable: the command stays selectable by hand
      }
    })
  })
}

function setUpFaq() {
  const section = document.getElementById("faq")
  section.querySelectorAll(".faq-question").forEach((button) => {
    const row = button.closest(".faq-row")
    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") !== "true"
      button.setAttribute("aria-expanded", String(expanded))
      row.toggleAttribute("data-open", expanded)
    })
  })

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      section.classList.add("is-in")
      observer.disconnect()
    },
    { rootMargin: "0px 0px -20% 0px" },
  )
  observer.observe(section)
}

/*
  Revealed footer (desktop): the page lifts and the name was waiting below. The footer counter-translates
  while its one-screen slot rises; the name rises a little slower unless motion is reduced.
*/
function setUpFooter() {
  const slot = document.querySelector("[data-footer-slot]")
  const footer = slot.querySelector(".site-footer")
  const name = slot.querySelector(".footer-name")

  scrollEffects.push(() => {
    if (isMobile()) return
    const rect = slot.getBoundingClientRect()
    const progress = clamp01((innerHeight - rect.top) / rect.height)
    footer.style.setProperty("--footer-shift", `${(progress - 1) * 100}%`)
    name.style.setProperty("--name-shift", reducedMotion() ? "0%" : `${(1 - progress) * 30}%`)
  })
}

setUpNav()
setUpHeroKey()
setUpVideo()
setUpCopyButtons()
setUpFaq()
setUpFooter()
runScrollEffects()
