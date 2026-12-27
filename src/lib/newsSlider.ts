import { Swiper } from "swiper";
import { Autoplay, Pagination } from "swiper/modules";


type SliderElement = HTMLElement & { swiper?: Swiper };

export function initializeNewsSliders() {
  document.querySelectorAll<HTMLElement>("[data-news-section]").forEach((section) => {
    const element = section.querySelector<SliderElement>(".testimonial-slider");
    const toggle = section.querySelector<HTMLButtonElement>("[data-news-toggle]");
    if (!element || !toggle || element.swiper) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let userPaused = motion.matches;
    let inView = false;
    let hovered = false;
    let focused = false;
    const slider = new Swiper(element, {
      modules: [Pagination, Autoplay],
      spaceBetween: 24,
      initialSlide: 0,
      loop: false,
      rewind: true,
      centeredSlides: false,
      autoplay: { delay: 12000, disableOnInteraction: true },
      pagination: {
        el: section.querySelector<HTMLElement>(".testimonial-slider-pagination"),
        type: "bullets",
        clickable: true,
      },
      breakpoints: { 768: { slidesPerView: 2 }, 992: { slidesPerView: 3 } },
    });
    // Do not consume the start card while the user is still above the news section.
    slider.autoplay.stop();
    const syncAutoplay = () => {
      const shouldRun = !userPaused && inView && !hovered && !focused && !document.hidden;
      if (shouldRun && !slider.autoplay.running) slider.autoplay.start();
      if (!shouldRun && slider.autoplay.running) slider.autoplay.stop();
      toggle.textContent = userPaused ? toggle.dataset.playLabel! : toggle.dataset.pauseLabel!;
      toggle.setAttribute("aria-pressed", String(userPaused));
    };
    const stopForReading = () => { userPaused = true; syncAutoplay(); };
    toggle.addEventListener("click", () => { userPaused = !userPaused; syncAutoplay(); });
    section.querySelector("[data-news-start]")?.addEventListener("click", () => { stopForReading(); slider.slideTo(0); });
    section.querySelector("[data-news-previous]")?.addEventListener("click", () => { stopForReading(); slider.slidePrev(); });
    section.querySelector("[data-news-next]")?.addEventListener("click", () => { stopForReading(); slider.slideNext(); });
    slider.on("sliderFirstMove", stopForReading);
    section.querySelector(".testimonial-slider-pagination")?.addEventListener("click", stopForReading);
    element.addEventListener("pointerenter", (event) => { hovered = event.pointerType === "mouse"; syncAutoplay(); });
    element.addEventListener("pointerleave", () => { hovered = false; syncAutoplay(); });
    element.addEventListener("focusin", (event) => { focused = !!(event.target as HTMLElement).closest(".swiper-slide"); syncAutoplay(); });
    element.addEventListener("focusout", (event) => {
      focused = !!(event.relatedTarget as HTMLElement | null)?.closest?.(".swiper-slide");
      syncAutoplay();
    });
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncAutoplay();
    }, { threshold: 0.15 });
    observer.observe(element);
    const onMotionChange = () => { if (motion.matches) stopForReading(); };
    document.addEventListener("visibilitychange", syncAutoplay);
    motion.addEventListener("change", onMotionChange);
    slider.on("beforeDestroy", () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncAutoplay);
      motion.removeEventListener("change", onMotionChange);
    });
    syncAutoplay();
  });
}

export function destroyNewsSliders() {
  document.querySelectorAll<SliderElement>(".testimonial-slider").forEach((element) => {
    element.swiper?.destroy(true, true);
  });
}
