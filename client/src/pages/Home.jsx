import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/home.css";
import "../styles/testimonials.css";
import { Helmet } from "react-helmet-async";
import {
  ShieldCheck,
  Stethoscope,
  Pill,
  Baby,
  Brain,
  Check,
  BookOpen,
  Clock3,
  Play,
  MessageCircle,
  ClipboardCheck,
  Lightbulb,
  RefreshCw,
  Timer,
  Video,
} from "lucide-react";
import homeContent from "../data/home.json";
import faqs from "../data/faqs.json";
import testimonials from "../data/testimonials.json";
import homeLogo from "../assets/nclex-logo.png";
import instructorTeamImage from "../assets/instructor-team.png";
import programGalleryImage1 from "../assets/program-gallery-1.png";
import programGalleryImage2 from "../assets/program-gallery-2.png";
import programGalleryImage3 from "../assets/program-gallery-3.png";
import programGalleryImage4 from "../assets/program-gallery-4.png";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import Button from "../components/ui/Button";
import Eyebrow from "../components/ui/Eyebrow";
import SectionTitle from "../components/ui/SectionTitle";
import ProcessFeature from "../components/home/ProcessFeature";
import CourseListing from "../components/home/CourseListing";
import TestimonialSection from "../components/home/TestimonialSection";
import QAModal from "../components/home/QAModal";
import { Target, FileSignature, Briefcase, LineChart, ArrowRight } from "lucide-react";

const programGalleryImages = [
  programGalleryImage1,
  programGalleryImage2,
  programGalleryImage3,
  programGalleryImage4,
];

// Approach steps: pick an icon from the step's title (first match wins).
// If nothing matches, fall back to an icon by position, so editing the
// titles in home.json never breaks the layout.
const APPROACH_TITLE_ICONS = [
  [/re-?evaluat|refine|adapt/i, RefreshCw],
  [/assess|diagnos|baseline/i, ClipboardCheck],
  [/learn|teach|understand/i, Lightbulb],
  [/practi[cs]e|question|qbank/i, Target],
  [/review|live|rationale/i, Video],
  [/test|mock|exam/i, Timer],
];
const APPROACH_FALLBACK_ICONS = [
  ClipboardCheck,
  Lightbulb,
  Target,
  Video,
  Timer,
  RefreshCw,
];

function approachIcon(title = "", index = 0) {
  const match = APPROACH_TITLE_ICONS.find(([pattern]) => pattern.test(title));
  if (match) return match[1];
  return APPROACH_FALLBACK_ICONS[index % APPROACH_FALLBACK_ICONS.length];
}

export default function Home() {
  const content = homeContent;
  const [openFaq, setOpenFaq] = useState(faqs[0]?.id ?? null);
  const [activeTopic, setActiveTopic] = useState(0);
  const [qaOpen, setQaOpen] = useState(false);
  const [qaStatus, setQaStatus] = useState("idle");
  const mainRef = useRef(null);
  const TOPIC_ICONS = {
    "Fundamentals & safety": ShieldCheck,
    "Medical-surgical nursing": Stethoscope,
    "Pharmacology": Pill,
    "Maternity & pediatrics": Baby,
    "Mental health": Brain,
    "NGN & clinical judgment": BookOpen,
  };

  // Scroll-reveal: watches every ".scroll-reveal" section and adds
  // "is-visible" once it enters the viewport. Runs after content (and
  // therefore all conditional sections) has rendered.
  // - Reduced-motion users (and browsers without IntersectionObserver)
  //   see everything immediately.
  // - Threshold is low so very tall sections on phones still reveal.
  useEffect(() => {
    if (!content || !mainRef.current) return undefined;
    const targets = mainRef.current.querySelectorAll(".scroll-reveal");
    if (!targets.length) return undefined;

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [content]);

  const c = content;
  const ICONS = [Target, FileSignature, Briefcase, LineChart];
  const show = (key) => c.sectionVisibility?.[key] !== false;

  return (
    <>
      <Helmet>
        <title>{c.seo.title}</title>
        <meta name="description" content={c.seo.description} />
      </Helmet>
      <Header transparent={show("hero")} logo={homeLogo} />
      <main className="home-page" ref={mainRef}>
        {show("hero") && (
          <section className="hero scroll-reveal">
            <div className="hero-copy">
              <h1>
                {c.hero.title.split(". ").map((line, index) => (
                  <span key={line}>
                    {index > 0 && ". "}
                    <em>{line}</em>
                    {index < c.hero.title.split(". ").length - 1 ? "." : ""}
                    <br />
                  </span>
                ))}
              </h1>
              <p className="hero-text">{c.hero.description}</p>
              <div className="button-row">
                <Button target="_blank" href={c.hero.whatsappHref || "#contact"}>
                  {c.hero.whatsappCta || "Contact us on Whatsapp"}
                </Button>
                <Button secondary href="/book">{c.hero.secondaryCta}</Button>
              </div>
            </div>
            <div className="hero-visual">
              <img src={c.hero.image} alt={c.hero.imageAlt} />
              <div className="hero-note">
                <span>{c.hero.noteOne || "11 weeks"}</span>
                <span>{c.hero.noteTwo || "Live classes"}</span>
                <span>{c.hero.noteThree || "Daily support"}</span>
              </div>
              <div className="hero-caption">
                {c.hero.caption || "A clear plan for a consequential exam."}
              </div>
            </div>
          </section>
        )}

        {show("snapshot") && (
          <section className="snapshot scroll-reveal" aria-label="Program snapshot">
            {c.snapshot.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </section>
        )}

        {show("audience") && (
          <section className="reference-section reference-audience section-tone-blush scroll-reveal">
            <div className="audience-header">
              <div className="audience-header-left">
                <Eyebrow>{c.audience.eyebrow}</Eyebrow>
                <h2>{c.audience.title}</h2>
              </div>
              <div
                className={`audience-header-right${c.audience.desktopText ? " has-desktop-copy" : ""}`}
              >
                {c.audience.desktopText && (
                  <p className="audience-desktop-copy">{c.audience.desktopText}</p>
                )}
                <div className="audience-mobile-copy">
                  {c.audience.copy && <p>{c.audience.copy}</p>}
                  {c.audience.copySecondary &&
                    c.audience.copySecondary.trim() !== c.audience.copy?.trim() && (
                      <p>{c.audience.copySecondary}</p>
                    )}
                </div>
              </div>
            </div>

            <div className="svc-grid">
              {c.audience.items.map((item, index) => {
                const Icon = ICONS[index % ICONS.length];
                return (
                  <article className="svc-item" key={item.title}>
                    <div className="svc-item-icon">
                      <Icon
                        size={25}
                        strokeWidth={1.5}
                        className="svc-icon"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="svc-item-copy">
                      <h4>{item.title}</h4>
                      {item.text && <p>{item.text}</p>}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {show("approach") && c.approach?.steps?.length > 0 && (
          <section className="reference-section reference-approach scroll-reveal">
            <div className="approach-header">
              <div>
                <Eyebrow>{c.approach.eyebrow}</Eyebrow>
                {c.approach.label && (
                  <p className="approach-label">{c.approach.label}</p>
                )}
                <h2>{c.approach.title}</h2>
              </div>
              <p className="approach-copy">{c.approach.copy}</p>
            </div>
            <div className="approach-steps">
              {c.approach.steps.map((step, index) => {
                const Icon = approachIcon(step.title, index);
                const number = String(index + 1).padStart(2, "0");
                return (
                  <article className="approach-step" key={step.title}>
                    <span className="approach-step-ghost" aria-hidden="true">
                      {number}
                    </span>
                    {/* <div className="approach-step-top">
                      <span className="approach-step-number">{number}</span>
                      <span className="approach-step-line" aria-hidden="true" />
                      <span className="approach-step-icon" aria-hidden="true">
                        <Icon size={20} strokeWidth={1.7} />
                      </span>
                    </div> */}
                    <h3>{step.title}</h3>
                    <p>{step.copy}</p>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {show("curriculum") && (
          <section
            className="section curriculum section-tone-sage scroll-reveal"
            id="curriculum"
          >
            <SectionTitle eyebrow={c.curriculum.eyebrow} copy={c.curriculum.copy}>
              {c.curriculum.title}
            </SectionTitle>
            <div className="curriculum-layout">
              <div className="topic-tabs">
                {c.curriculum.topics.map((topic, index) => (
                  <button
                    className={activeTopic === index ? "active" : ""}
                    key={topic.title}
                    onClick={() => setActiveTopic(index)}
                  >
                    <span>0{index + 1}</span>
                    {topic.title}
                    <ArrowRight size={17} className="tab-arrow" />
                  </button>
                ))}
              </div>
              <div className="topic-detail" key={activeTopic}>
                <span className="topic-mark">
                  {(() => {
                    const Icon =
                      TOPIC_ICONS[c.curriculum.topics[activeTopic].title] ||
                      BookOpen;
                    return <Icon size={16} strokeWidth={1.5} />;
                  })()}
                </span>
                <h3>{c.curriculum.topics[activeTopic].title}</h3>
                <p>{c.curriculum.topics[activeTopic].description}</p>
                <div className="detail-line">
                  <BookOpen size={17} />{" "}
                  {c.curriculum.detailLine || "Guided teaching + focused practice"}
                </div>
              </div>
            </div>
            <div className="button-row curriculum-link-row">
              <Button secondary href="/curriculum">
                See the full curriculum
              </Button>
            </div>
          </section>
        )}

        {show("instructor") && (
          <section className="reference-section reference-instructor home-blue-section scroll-reveal">
            <div className="reference-instructor-image">
              <img
                src={instructorTeamImage}
                alt="Nursing instructor guiding a group of students through clinical study"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="reference-instructor-copy">
              <Eyebrow>{c.instructor.eyebrow}</Eyebrow>
              <h2>{c.instructor.title}</h2>
              {c.instructor.copy.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <div className="reference-credential-list">
                {c.instructor.credentials.map((item) => (
                  <span key={item}>
                    <Check />
                    {item}
                  </span>
                ))}
              </div>
              <Button href={c.instructor.buttonHref || "/about"}>
                {c.instructor.buttonText || "Meet the instructor"}
              </Button>
            </div>
          </section>
        )}

        {show("process") && (
          <div className="scroll-reveal">
            <ProcessFeature content={c} />
          </div>
        )}

        {show("gallery") && (
          <section className="program-gallery section-tone-sage scroll-reveal">
            <div className="program-gallery-head">
              <div>
                <Eyebrow>{c.editorial.galleryEyebrow}</Eyebrow>
                <h2>{c.editorial.galleryTitle}</h2>
              </div>
              <p>{c.editorial.galleryCopy}</p>
            </div>
            <div className="program-gallery-grid">
              {c.editorial.galleryItems.map((item, index) => (
                <article
                  className="program-card"
                  key={item.title}
                  style={{
                    "--program-card-image": `url("${programGalleryImages[index]}")`,
                  }}
                >
                  <img
                    className="program-card-image"
                    src={programGalleryImages[index]}
                    alt={item.imageAlt || item.title}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="card-number"></span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {show("courses") && <CourseListing content={c.courseListing} />}

        {show("testimonials") && (
          <div className="section-tone-blush scroll-reveal">
            <TestimonialSection testimonials={testimonials} />
          </div>
        )}

        {show("community") && (
          <section className="reference-section reference-community section-tone-sage scroll-reveal">
            <div className="reference-community-copy">
              <Eyebrow>{c.community.eyebrow}</Eyebrow>
              <h2>{c.community.title}</h2>
              <p>{c.community.copy}</p>
              <div className="reference-community-items">
                {c.community.items.slice(0, 3).map((item, index) => (
                  <div key={item}>
                    <span className="reference-icon">
                      <MessageCircle />
                    </span>
                    <div>
                      <h3>{item}</h3>
                      <p>{c.experience.items[index] || c.community.copy}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="reference-community-image">
              <img
                src={c.community.image}
                alt={c.community.imageAlt || c.community.title}
                loading="lazy"
                decoding="async"
              />
            </div>
          </section>
        )}

        {show("qa") && (
          <section className="reference-section reference-qa section-tone-blush-2 scroll-reveal">
            <div className="reference-qa-copy">
              <Eyebrow>{c.qa.eyebrow}</Eyebrow>
              <h2>{c.qa.title}</h2>
              <p>{c.qa.copy}</p>
              <div className="qa-meta">
                <span>
                  <Clock3 />
                  Every Wednesday
                </span>
                <span>
                  <Play />
                  Live session
                </span>
                <span>
                  <MessageCircle />
                  Open to NCLEX-RN students
                </span>
              </div>
              <button className="button" onClick={() => setQaOpen(true)}>
                {c.qa.button} <ArrowRight size={17} />
              </button>
            </div>
            <div className="reference-qa-image">
              <img
                src={c.qa.image}
                alt={c.qa.imageAlt || c.qa.title}
                loading="lazy"
                decoding="async"
              />
            </div>
          </section>
        )}

        {show("faqs") && faqs.length > 0 && (
          <section className="reference-section reference-faq home-blue-section scroll-reveal">
            <div className="reference-faq-copy">
              <Eyebrow>{c.faq?.eyebrow}</Eyebrow>
              <h2>{c.faq?.title}</h2>
              <p>{c.faq?.copy}</p>
              <Link className="button reference-faq-desktop-link" to="/faqs">
                {c.faq?.button} <ArrowRight size={17} />
              </Link>
            </div>
            <div className="reference-faq-list">
              {faqs.slice(0, 5).map((item) => {
                const isOpen = openFaq === item.id;
                const panelId = `faq-panel-${item.id}`;
                return (
                  <div
                    className={`faq-item${isOpen ? " is-open" : ""}`}
                    key={item.id}
                  >
                    <button
                      type="button"
                      className="faq-question"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() =>
                        setOpenFaq((current) =>
                          current === item.id ? null : item.id,
                        )
                      }
                    >
                      {item.question}
                      <ArrowRight size={17} />
                    </button>
                    <div className="faq-answer" id={panelId}>
                      <p>{item.answer}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <Link className="button reference-faq-mobile-link" to="/faqs">
              {c.faq?.button} <ArrowRight size={17} />
            </Link>
          </section>
        )}
      </main>
      <Footer />
      {qaOpen && (
        <QAModal
          status={qaStatus}
          setStatus={setQaStatus}
          close={() => setQaOpen(false)}
        />
      )}
    </>
  );
}
