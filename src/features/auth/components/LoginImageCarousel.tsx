import { useEffect, useState } from "react";

const images = [
  "/foto-login-1.avif",
  "/foto-login-2.avif",
  "/foto-login-3.avif",
];
const SLIDE_DURATION_MS = 5000;

function LoginImageCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, SLIDE_DURATION_MS);

    return () => clearInterval(interval);
  }, []);

  // Preload the next image slightly before it's needed, so the transition
  // never shows a blank frame while the browser fetches it.
  useEffect(() => {
    const nextIndex = (activeIndex + 1) % images.length;
    const img = new Image();
    img.src = images[nextIndex];
  }, [activeIndex]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Slides track - shifts horizontally based on activeIndex */}
      <div
        className="flex h-full transition-transform duration-700 ease-in-out"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {images.map((src, index) => (
          <div
            key={index}
            className="w-full h-full flex-shrink-0 flex items-center justify-center p-2"
          >
            <img
              src={src}
              alt=""
              // Only the first slide should block/prioritize initial paint.
              // The rest can load lazily since they're off-screen initially.
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "auto"}
              decoding="async"
              className="w-full h-full object-cover rounded-[18px]"
            />
          </div>
        ))}
      </div>

      {/* Dot indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 cursor-pointer">
        {images.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`Go to slide ${index + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              index === activeIndex
                ? "w-8 bg-[var(--accent)]"
                : "w-2 bg-[var(--border)]"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default LoginImageCarousel;