import "../styles/testimonials.css"; // must stay last
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  EyeOff,
  Mail,
  MessageCircle,
  Play,
  Quote,
} from "lucide-react";
import PageFrame from "../components/layout/PageFrame";
import Button from "../components/ui/Button";
import SectionTitle from "../components/ui/SectionTitle";
import pageSettings from "../data/testimonials-page-settings.json";
import testimonials from "../data/testimonials.json";

const READ_MORE_LIMIT = 250;
// Mobile (up to 767px) and desktop (1024px and up). Tablets show the full text.
const READ_MORE_QUERY = "(max-width: 767px), (min-width: 1024px)";

const MOBILE_QUERY = "(max-width: 767px)";

const readMoreButtonStyle = {
  display: "inline-block",
  marginTop: 8,
  padding: 0,
  border: 0,
  background: "none",
  color: "inherit",
  font: "inherit",
  fontWeight: 600,
  textDecoration: "underline",
  cursor: "pointer",
};

function useMediaQuery(query) {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    const update = () => setMatches(mediaQuery.matches);

    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, [query]);

  return matches;
}

function ReadMoreText({ text, enabled, collapseOnSwipe }) {
  const [expanded, setExpanded] = useState(false);
  const wrapperRef = useRef(null);

  // Close the text once its card is swiped mostly out of the row
  useEffect(() => {
    if (!expanded || !collapseOnSwipe) return undefined;

    const card = wrapperRef.current?.closest(".tm-ba");
    const row = card?.parentElement;
    if (!row) return undefined;

    const handleScroll = () => {
      const cardRect = card.getBoundingClientRect();
      const rowRect = row.getBoundingClientRect();
      const visibleWidth =
        Math.min(cardRect.right, rowRect.right) -
        Math.max(cardRect.left, rowRect.left);

      if (visibleWidth < cardRect.width / 2) setExpanded(false);
    };

    row.addEventListener("scroll", handleScroll, { passive: true });
    return () => row.removeEventListener("scroll", handleScroll);
  }, [expanded, collapseOnSwipe]);
  // Array.from keeps emoji from being cut in half
  const characters = Array.from(String(text));

  if (!enabled || characters.length <= READ_MORE_LIMIT) {
    return <p>{text}</p>;
  }

  const sliced = characters.slice(0, READ_MORE_LIMIT).join("");
  const lastSpace = sliced.lastIndexOf(" ");
  // Avoid cutting in the middle of a word
  const preview = (lastSpace > 0 ? sliced.slice(0, lastSpace) : sliced).trimEnd();

  return (
    <div ref={wrapperRef}>
      <p>{expanded ? text : `${preview}…`}</p>
      <button
        type="button"
        className="tm-readmore"
        style={readMoreButtonStyle}
        aria-expanded={expanded}
        onClick={() => setExpanded((value) => !value)}
      >
        {expanded ? "Read less" : "Read more"}
      </button>
    </div>
  );
}

function ScrollableRow({
  className,
  label,
  children,
  wrapperClassName = "",
}) {
  const rowRef = useRef(null);
  const [scrollState, setScrollState] = useState({
    canScroll: false,
    canScrollBack: false,
    canScrollForward: false,
  });

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;

    const updateScrollState = () => {
      const maxScroll = row.scrollWidth - row.clientWidth;
      setScrollState({
        canScroll: maxScroll > 1,
        canScrollBack: row.scrollLeft > 1,
        canScrollForward: row.scrollLeft < maxScroll - 1,
      });
    };

    updateScrollState();
    row.addEventListener("scroll", updateScrollState, { passive: true });
    const resizeObserver = new ResizeObserver(updateScrollState);
    resizeObserver.observe(row);

    return () => {
      row.removeEventListener("scroll", updateScrollState);
      resizeObserver.disconnect();
    };
  }, []);

  const scroll = (direction) => {
    const row = rowRef.current;
    if (!row) return;
    const cards = Array.from(row.children);
    const rowRect = row.getBoundingClientRect();
    const rowCenter = rowRect.left + rowRect.width / 2;
    const currentIndex = cards.reduce(
      (closestIndex, card, index) => {
        const rect = card.getBoundingClientRect();
        const distance = Math.abs(rect.left + rect.width / 2 - rowCenter);
        return distance < closestIndex.distance
          ? { index, distance }
          : closestIndex;
      },
      { index: 0, distance: Number.POSITIVE_INFINITY },
    ).index;
    const targetCard = cards[currentIndex + direction];
    if (!targetCard) return;

    const cardRect = targetCard.getBoundingClientRect();
    row.scrollBy({
      left: cardRect.left + cardRect.width / 2 - rowCenter,
      behavior: "smooth",
    });
  };

  return (
    <div className={`tm-scroll-row ${wrapperClassName}`}>
      <div
        className={`tm-scroll-controls${scrollState.canScroll ? " is-scrollable" : ""}`}
        role="group"
        aria-label={`${label} controls`}
      >
        <button
          type="button"
          className="tm-scroll-button"
          aria-label={`Scroll ${label} left`}
          disabled={!scrollState.canScrollBack}
          onClick={() => scroll(-1)}
        >
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="tm-scroll-button"
          aria-label={`Scroll ${label} right`}
          disabled={!scrollState.canScrollForward}
          onClick={() => scroll(1)}
        >
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
      <div className={`tm-scroll-row-track ${className}`} ref={rowRef}>
        {children}
      </div>
    </div>
  );
}

function isEmbeddableVideoUrl(url = "") {
  return /youtube\.com|youtu\.be|vimeo\.com/.test(url);
}

function isYouTubeUrl(url = "") {
  return /youtube\.com|youtu\.be/.test(url);
}

function youtubeId(url = "") {
  try {
    const parsed = new URL(
      /^https?:\/\//i.test(url) ? url : `https://${url}`,
    );
    if (parsed.hostname === "youtu.be") {
      return parsed.pathname.split("/").filter(Boolean)[0] || "";
    }
    return parsed.searchParams.get("v") || "";
  } catch {
    return "";
  }
}

function toEmbedUrl(url = "") {
  try {
    if (url.includes("youtu.be/")) {
      const id = url.split("youtu.be/")[1]?.split(/[?&]/)[0];
      return `https://www.youtube.com/embed/${id}`;
    }
    if (url.includes("youtube.com/watch")) {
      const id = new URL(url).searchParams.get("v");
      return `https://www.youtube.com/embed/${id}`;
    }
    if (url.includes("youtube.com/embed/")) return url;
    if (url.includes("vimeo.com/")) {
      const id = url.split("vimeo.com/")[1]?.split(/[?&]/)[0];
      return `https://player.vimeo.com/video/${id}`;
    }
  } catch {
    return url;
  }
  return url;
}

function ScreenshotCard({ shot }) {
  const kind = shot.kind || "message";
  const isEmail = kind.toLowerCase() === "email";
  const Icon = isEmail ? Mail : MessageCircle;

  if (!shot.image && !shot.caption && !shot.kindLabel) return null;

  return (
    <figure className="tm-shot">
      {shot.image && (
        <div className={`tm-shot-frame tm-shot-frame-${kind}`}>
          <img
            className="tm-shot-image"
            src={shot.image}
            alt={shot.alt || shot.kindLabel || kind}
            loading="lazy"
          />
        </div>
      )}
      <figcaption>
        {(shot.kindLabel || kind) && (
          <span className="tm-shot-kind">
            <Icon size={13} aria-hidden="true" />
            {shot.kindLabel || kind}
          </span>
        )}
        {shot.caption}
      </figcaption>
    </figure>
  );
}

export default function TestimonialsPage() {
  const content = pageSettings;
  const [activeVideoId, setActiveVideoId] = useState(null);
  const useReadMore = useMediaQuery(READ_MORE_QUERY);
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const isVisible = (key) => content.sectionVisibility?.[key] !== false;
  const beforeAfter = Array.isArray(content.beforeAfter)
    ? content.beforeAfter
    : [];
  const screenshots = Array.isArray(content.screenshots)
    ? content.screenshots
    : [];
  const stories = testimonials.filter(
    (item) => item.status === "published" && (item.story || item.result),
  );
  const journeyItems = stories.map((item) => ({
    id: item.id,
    who: [item.display_name, item.country].filter(Boolean).join(", "),
    country: item.country,
    before: item.story,
    after: item.result,
    video: item.video_url,
    videoPoster: item.photo_url,
  }));

  return (
    <PageFrame showHero={false}>
      <div className="tm">
        {isVisible("stories") && stories.length > 0 && (
          <section
            className="tm-block section-tone-blush"
            aria-label={content.storiesSection?.title || "Student stories"}
          >
            <SectionTitle
              eyebrow={content.beforeAfterSection?.eyebrow}
              copy={content.beforeAfterSection?.copy}
            >
              {content.beforeAfterSection?.title}
            </SectionTitle>

            <ScrollableRow
              className="tm-ba-list"
              wrapperClassName="tm-ba-scroll"
              label="before and after stories"
            >
              {journeyItems.map((item) => (
                  <article className="tm-ba" key={item.id}>
                    {item.who && (
                      <span className="tm-ba-who">{item.who}</span>
                    )}
                    <div className="tm-ba-row">
                      <div className="tm-ba-side tm-ba-before">
                        {content.beforeAfterSection?.beforeLabel && (
                          <span>
                            {content.beforeAfterSection.beforeLabel}
                          </span>
                        )}
                        {item.before && (
                          <ReadMoreText
                            text={item.before}
                            enabled={useReadMore}
                            collapseOnSwipe={isMobile}
                          />
                        )}
                      </div>
                      <span className="tm-ba-arrow" aria-hidden="true">
                        <ArrowRight size={20} />
                      </span>
                      <div className="tm-ba-side tm-ba-after">
                        {content.beforeAfterSection?.afterLabel && (
                          <span>
                            {content.beforeAfterSection.afterLabel}
                          </span>
                        )}
                        {item.video ? (
                          <div className="tm-ba-video-wrap">
                            <div className="tm-ba-video">
                              {isYouTubeUrl(item.video) ? (
                                activeVideoId === item.id ? (
                                  <iframe
                                    src={`${toEmbedUrl(item.video)}?autoplay=1&rel=0&playsinline=1`}
                                    title={`${item.who || "Student"} video testimonial`}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                  />
                                ) : (
                                  <button
                                    type="button"
                                    className="tm-ba-video-preview"
                                    onClick={() => setActiveVideoId(item.id)}
                                    aria-label={`Play ${item.who || "student"} video testimonial`}
                                  >
                                    <img
                                      src={`https://i.ytimg.com/vi/${youtubeId(item.video)}/hqdefault.jpg`}
                                      alt=""
                                      loading="lazy"
                                    />
                                    <span aria-hidden="true">
                                      <Play size={22} fill="currentColor" />
                                    </span>
                                  </button>
                                )
                              ) : isEmbeddableVideoUrl(item.video) ? (
                                <iframe
                                  src={toEmbedUrl(item.video)}
                                  title={`${item.who || "Student"} video testimonial`}
                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                  allowFullScreen
                                  loading="lazy"
                                />
                              ) : (
                                <video
                                  src={item.video}
                                  poster={
                                    item.videoPoster
                                      ? item.videoPoster
                                      : undefined
                                  }
                                  controls
                                  preload="metadata"
                                />
                              )}
                            </div>
                            {/* {item.after && (
                              <p className="tm-ba-video-caption">
                                {item.after}
                              </p>
                            )} */}
                          </div>
                        ) : (
                          item.after && (
                            <ReadMoreText
                              text={item.after}
                              enabled={useReadMore}
                              collapseOnSwipe={isMobile}
                            />
                          )
                        )}
                      </div>
                    </div>
                  </article>
              ))}
            </ScrollableRow>
          </section>
        )}

        {isVisible("messages") && (
          <section
            className="tm-block tm-student-messages blue-page-shell"
            aria-label={content.messagesSection?.title || "Student messages"}
          >
            <SectionTitle
              eyebrow={content.messagesSection?.eyebrow}
              copy={content.messagesSection?.copy}
            >
              {content.messagesSection?.title}
            </SectionTitle>

            <ScrollableRow
              className="tm-shot-grid"
              wrapperClassName="tm-shot-scroll"
              label="student messages"
            >
              {screenshots.map((shot, index) => (
                <ScreenshotCard
                  shot={shot}
                  key={shot.id || `screenshot-${index}`}
                />
              ))}
            </ScrollableRow>

            {content.messagesSection?.privacyNote && (
              <p className="tm-privacy">
                <EyeOff size={15} aria-hidden="true" />
                {content.messagesSection.privacyNote}
              </p>
            )}
          </section>
        )}

        {isVisible("finalCta") && (
          <section className="final-cta">
            {content.finalCta?.eyebrow && (
              <p className="eyebrow">{content.finalCta.eyebrow}</p>
            )}
            {content.finalCta?.title && <h2>{content.finalCta.title}</h2>}
            {content.finalCta?.copy && <p>{content.finalCta.copy}</p>}
            <div className="button-row">
              {content.finalCta?.primary && (
                <Button href={content.finalCta.primaryHref || "#"}>
                  {content.finalCta.primary}
                </Button>
              )}
              {content.finalCta?.secondary && (
                <Button
                  secondary
                  href={content.finalCta.secondaryHref || "#"}
                >
                  {content.finalCta.secondary}
                </Button>
              )}
            </div>
          </section>
        )}
      </div>
    </PageFrame>
  );
}