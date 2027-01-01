// Matches the one-column breakpoint in Listening.css (max-width: 900px).
const TWO_COLUMNS = "(min-width: 901px)";
const MIN_ZOOM = 0.75; // smaller than this is hard to read, so scroll instead
const MAX_ZOOM = 1.6;

// A ref callback: `<main ref={fitToWindow}>` scales the element to fill the window.
// One-column (narrow) layouts are left at normal size and scroll.
export function fitToWindow(element) {
    const parent = element.parentElement;
    let frame = 0;

    const fit = () => {
        element.style.zoom = 1;
        if (!window.matchMedia(TWO_COLUMNS).matches) return;
        const { width, height } = element.getBoundingClientRect();
        const pad = getComputedStyle(parent);
        const roomWide = parent.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight);
        const roomTall = window.innerHeight - parseFloat(pad.paddingTop) - parseFloat(pad.paddingBottom);
        const zoom = Math.min(roomWide / width, roomTall / height, MAX_ZOOM);
        element.style.zoom = Math.max(zoom, MIN_ZOOM);
    };
    const refit = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(fit);
    };

    window.scrollTo(0, 0);
    fit();
    // Content can grow (a new message, a loaded image or font) without the window changing.
    const observer = new ResizeObserver(refit);
    observer.observe(element);
    window.addEventListener("resize", refit);

    return () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        window.removeEventListener("resize", refit);
    };
}
