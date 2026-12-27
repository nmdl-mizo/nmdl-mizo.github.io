import { Swiper } from "swiper";
import { Autoplay, Pagination } from "swiper/modules";


type SliderElement = HTMLElement & { swiper?: Swiper };

export function initializeNewsSliders() {
  document.querySelectorAll<HTMLElement>("[data-news-section]").forEach((section) => {
    const element = section.querySelector<SliderElement>(".testimonial-slider");
    if (!element || element.swiper) return;
    const slider = new Swiper(element, {
      modules: [Pagination, Autoplay],
      spaceBetween: 24,
      initialSlide: 0,
      loop: false,
      rewind: true,
      centeredSlides: false,
      autoplay: { delay: 4000, disableOnInteraction: false, pauseOnMouseEnter: false },
      pagination: {
        el: section.querySelector<HTMLElement>(".testimonial-slider-pagination"),
        type: "bullets",
        clickable: true,
      },
      breakpoints: { 768: { slidesPerView: 2 }, 992: { slidesPerView: 3 } },
    });
    // Begin at the start card when the news first enters view, then keep advancing.
    slider.autoplay.stop();
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        slider.autoplay.start();
        observer.disconnect();
      }
    });
    observer.observe(element);
    slider.on("beforeDestroy", () => observer.disconnect());
  });
}

export function destroyNewsSliders() {
  document.querySelectorAll<SliderElement>(".testimonial-slider").forEach((element) => {
    element.swiper?.destroy(true, true);
  });
}
