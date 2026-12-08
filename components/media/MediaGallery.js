
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { mediaImages } from "../../data/media";

const IMAGES_PER_PAGE = 40;

export default function MediaGallery() {
  const [page, setPage] = useState(1);
  const [selectedIndex, setSelectedIndex] = useState(null);

  const totalPages = Math.ceil(mediaImages.length / IMAGES_PER_PAGE);

  const startIndex = (page - 1) * IMAGES_PER_PAGE;
  const visibleImages = mediaImages.slice(
    startIndex,
    startIndex + IMAGES_PER_PAGE
  );

  const closeViewer = useCallback(() => {
    setSelectedIndex(null);
  }, []);

  const showPrevious = useCallback(() => {
    setSelectedIndex((current) =>
      current === null
        ? null
        : (current - 1 + mediaImages.length) % mediaImages.length
    );
  }, []);

  const showNext = useCallback(() => {
    setSelectedIndex((current) =>
      current === null
        ? null
        : (current + 1) % mediaImages.length
    );
  }, []);

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeViewer();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedIndex, closeViewer, showPrevious, showNext]);

  const openViewer = (imageIndex) => {
    setSelectedIndex(startIndex + imageIndex);
  };

  const changePage = (newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const selectedImage =
    selectedIndex !== null ? mediaImages[selectedIndex] : null;

  if (mediaImages.length === 0) {
    return (
      <div className="rounded-2xl bg-[#F8F5EF] px-6 py-20 text-center">
        <p className="text-lg font-semibold text-[#493A35]">
          No photographs available yet.
        </p>
        <p className="mt-2 text-sm text-[#75665C]">
          School photographs will appear here soon.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Gallery Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {visibleImages.map((image, index) => (
          <button
            key={image.src}
            type="button"
            onClick={() => openViewer(index)}
            className="group relative aspect-square overflow-hidden rounded-xl bg-[#F8F5EF] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C24D4A] focus-visible:ring-offset-2"
            aria-label={`View ${image.alt}`}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />

            <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/20 group-hover:opacity-100">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#493A35] shadow-lg">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="10.5" cy="10.5" r="6.5" />
                  <path d="m16 16 5 5M10.5 7v7M7 10.5h7" />
                </svg>
              </span>
            </span>
          </button>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => changePage(page - 1)}
            disabled={page === 1}
            className="rounded-lg border border-[#E8DDC9] px-4 py-2 text-sm font-semibold text-[#493A35] transition hover:bg-[#F8F5EF] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>

          {Array.from({ length: totalPages }, (_, index) => index + 1).map(
            (number) => (
              <button
                key={number}
                type="button"
                onClick={() => changePage(number)}
                aria-current={page === number ? "page" : undefined}
                className={`h-10 min-w-10 rounded-lg px-3 text-sm font-semibold transition ${
                  page === number
                    ? "bg-[#C24D4A] text-white"
                    : "border border-[#E8DDC9] text-[#493A35] hover:bg-[#F8F5EF]"
                }`}
              >
                {number}
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => changePage(page + 1)}
            disabled={page === totalPages}
            className="rounded-lg border border-[#E8DDC9] px-4 py-2 text-sm font-semibold text-[#493A35] transition hover:bg-[#F8F5EF] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {/* Image Counter */}
      <p className="mt-5 text-center text-sm text-[#75665C]">
        Showing {startIndex + 1}–
        {Math.min(startIndex + IMAGES_PER_PAGE, mediaImages.length)} of{" "}
        {mediaImages.length} photographs
      </p>

      {/* Full-Screen Image Viewer */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4"
          onClick={closeViewer}
          role="dialog"
          aria-modal="true"
          aria-label="Photograph viewer"
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={closeViewer}
            aria-label="Close image viewer"
            className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-3xl text-white transition hover:bg-white/30"
          >
            &times;
          </button>

          {/* Previous Button */}
          {mediaImages.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showPrevious();
              }}
              aria-label="Previous photograph"
              className="absolute left-2 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-3xl text-white transition hover:bg-white/30 sm:left-5"
            >
              &#8249;
            </button>
          )}

          {/* Full Image */}
          <div
            className="relative h-[80vh] w-full max-w-6xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              key={selectedImage.src}
              src={selectedImage.src}
              alt={selectedImage.alt}
              fill
              priority
              sizes="100vw"
              className="object-contain"
            />
          </div>

          {/* Next Button */}
          {mediaImages.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showNext();
              }}
              aria-label="Next photograph"
              className="absolute right-2 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-3xl text-white transition hover:bg-white/30 sm:right-5"
            >
              &#8250;
            </button>
          )}

          {/* Image Position */}
          <p className="absolute bottom-5 left-0 right-0 text-center text-sm text-white/80">
            {selectedIndex + 1} / {mediaImages.length}
          </p>
        </div>
      )}
    </>
  );
}
