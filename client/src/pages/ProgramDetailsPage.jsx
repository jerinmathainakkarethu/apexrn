import "../styles/program-details.css"; // must stay last
import { Helmet } from "react-helmet-async";
import data from "../data/program-details.json";
import {
  Baby,
  BarChart3,
  BookOpen,
  Brain,
  CalendarCheck,
  Calculator,
  Check,
  ClipboardCheck,
  Clock3,
  Layers,
  Lightbulb,
  ListChecks,
  MessageCircle,
  Pill,
  Play,
  ShieldCheck,
  Smartphone,
  Stethoscope,
  Target,
  Users2,
  Video,
} from "lucide-react";
import PageFrame from "../components/layout/PageFrame";
import Button from "../components/ui/Button";
import SectionTitle from "../components/ui/SectionTitle";

const SYSTEM_ICONS = {
  "Fundamentals & safety": ShieldCheck,
  "MedSurg core systems": Stethoscope,
  Pharmacology: Pill,
  "Maternity & OB": Baby,
  Pediatrics: Users2,
  "Mental health & psych": Brain,
  "NGN practice sessions": BookOpen,
};

const RESOURCE_ICONS = {
  slide: ListChecks,
  video: Play,
  cheatsheet: BookOpen,
};

// UWorld features: pick an icon from the wording (first match wins).
const UWORLD_FEATURE_ICONS = [
  [/dosage|calculation/i, Calculator],
  [/mobile|\bapp\b/i, Smartphone],
  [/video/i, Video],
  [/flashcard|notebook/i, Layers],
  [/planner|test date/i, CalendarCheck],
  [/performance|report/i, BarChart3],
  [/rationale/i, Lightbulb],
  [/mock|readiness|self-assessment|adaptive|\bcat\b/i, ClipboardCheck],
  [/strategy|coaching/i, Target],
  [/weekly|live/i, CalendarCheck],
];

function uworldFeatureIcon(text) {
  const match = UWORLD_FEATURE_ICONS.find(([pattern]) => pattern.test(text));
  return match ? match[1] : Check;
}

// Features that start with a number ("2,800+ questions...", "3 readiness
// self-assessments...") are shown as highlight tiles. Everything comes from
// the data itself; if fewer than two features start with a number, all of
// them are shown as normal cards instead.
const STAT_PATTERN = /^(\d[\d,]*\+?)\s+(.+)$/;
const MAX_UWORLD_STATS = 3;

function splitUworldFeatures(features = []) {
  const stats = [];
  const rest = [];
  features.forEach((feature) => {
    const match = typeof feature === "string" ? feature.match(STAT_PATTERN) : null;
    if (match && stats.length < MAX_UWORLD_STATS) {
      stats.push({
        value: match[1],
        label: match[2].charAt(0).toUpperCase() + match[2].slice(1),
      });
    } else {
      rest.push(feature);
    }
  });
  return stats.length >= 2 ? { stats, rest } : { stats: [], rest: features };
}

export default function ProgramDetailsPage() {
  const {
    seo,
    hero,
    uworld,
    snapshot,
    structure,
    weeksIntro,
    weeks,
    systems,
    resourcesIntro,
    resources,
    practice,
    finalCta,
  } = data;
  const isVisible = (key) => data.sectionVisibility?.[key] !== false;
  const uworldParts = uworld
    ? splitUworldFeatures(uworld.features)
    : { stats: [], rest: [] };
  return (
    <PageFrame
      eyebrow={hero.eyebrow}
      title={hero.title}
      intro={hero.intro}
      showHero={isVisible("hero")}
      pageClassName="curriculum-page"
    >
      <Helmet>
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
      </Helmet>

      <div className="pd">
        {/* {hero.note && <p className="curriculum-note">{hero.note}</p>} */}

        {isVisible("snapshot") && <section
          className="curriculum-snapshot"
          aria-label="Program summary"
        >
          {snapshot.map((item) => (
            <span key={item}>
              <Check size={16} strokeWidth={2.2} aria-hidden="true" />
              {item}
            </span>
          ))}
        </section>}

        {isVisible("uworld") && uworld && (
          <section className="curriculum-block curriculum-uworld curriculum-structure-blue">
            <div className="curriculum-uworld-head">
              <SectionTitle eyebrow={uworld.eyebrow} copy={uworld.copy}>
                {uworld.title}
              </SectionTitle>
              <div className="curriculum-uworld-included">
                <span className="curriculum-uworld-included-icon" aria-hidden="true">
                  <Check size={22} strokeWidth={2.6} />
                </span>
                <div>
                  <small>Included</small>
                  <p>{uworld.included}</p>
                </div>
              </div>
            </div>

            {uworldParts.stats.length > 0 && (
              <ul className="curriculum-uworld-stats">
                {uworldParts.stats.map((stat) => (
                  <li key={`${stat.value}-${stat.label}`}>
                    <b>{stat.value}</b>
                    <span>{stat.label}</span>
                  </li>
                ))}
              </ul>
            )}

            <ul className="curriculum-uworld-features">
              {uworldParts.rest.map((feature) => {
                const Icon = uworldFeatureIcon(feature);
                return (
                  <li key={feature}>
                    <span
                      className="curriculum-uworld-feature-icon"
                      aria-hidden="true"
                    >
                      <Icon size={19} strokeWidth={1.8} />
                    </span>
                    <span className="curriculum-uworld-feature-text">{feature}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {isVisible("structure") && <section className="curriculum-block section-tone-blush">
          <SectionTitle
            eyebrow={structure.eyebrow}
            copy={structure.copy}
          >
            {structure.title}
          </SectionTitle>
          <div className="curriculum-structure">
            {structure.items.map((item) => (
              <article className="curriculum-structure-item" key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.copy}</p>
                <ul>
                  {item.points.map((point) => (
                    <li key={point}>
                      <Check size={15} />
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>}

        {isVisible("weeks") && <section className="curriculum-block curriculum-weeks curriculum-structure-blue">
          <SectionTitle eyebrow={weeksIntro.eyebrow} copy={weeksIntro.copy}>
            {weeksIntro.title}
          </SectionTitle>
          <div className="curriculum-week-list">
            {weeks.map((week, index) => (
              <details
                className="curriculum-week"
                key={week.number}
                open={index === 0}
              >
                <summary>
                  <span className="curriculum-week-number">{week.number}</span>
                  <span className="curriculum-week-title">{week.title}</span>
                  <span className="curriculum-week-toggle" aria-hidden="true" />
                </summary>
                <div className="curriculum-week-body">
                  <p className="curriculum-week-summary">{week.summary}</p>
                  <div className="curriculum-week-meta">
                    <div>
                      <span>
                        <Play size={15} /> Live
                      </span>
                      <p>{week.live}</p>
                    </div>
                    <div>
                      <span>
                        <Clock3 size={15} /> Self-study
                      </span>
                      <p>{week.selfStudy}</p>
                    </div>
                    <div>
                      <span>
                        <Target size={15} /> Homework
                      </span>
                      <p>{week.homework}</p>
                    </div>
                  </div>
                  <h4>Topics covered</h4>
                  <ul className="curriculum-topic-list">
                    {week.topics.map((topic) => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>
                </div>
              </details>
            ))}
          </div>
        </section>}

        {isVisible("systems") && <section className="curriculum-block curriculum-systems section-tone-blush">
          <SectionTitle eyebrow={systems.eyebrow} copy={systems.copy}>
            {systems.title}
          </SectionTitle>
          <div className="curriculum-system-list">
            {systems.items.map((system) => {
              const Icon = SYSTEM_ICONS[system.title] || BookOpen;
              return (
                <article className="curriculum-system" key={system.title}>
                  <span className="curriculum-system-mark">
                    <Icon size={18} strokeWidth={1.6} />
                  </span>
                  <div className="curriculum-system-main">
                    <h3>{system.title}</h3>
                    <p>{system.description}</p>
                    <ul>
                      {system.points.map((point) => (
                        <li key={point}>
                          <Check size={15} />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="curriculum-system-meta">
                    <span>{system.weeks}</span>
                    <span>{system.hours}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>}

        {isVisible("resources") && <section className="curriculum-block curriculum-resources section-tone-sage">
          <SectionTitle
            eyebrow={resourcesIntro.eyebrow}
            copy={resourcesIntro.copy}
          >
            {resourcesIntro.title}
          </SectionTitle>
          <div className="curriculum-resource-grid">
            {resources.map((resource) => {
              const Icon = RESOURCE_ICONS[resource.kind] || BookOpen;
              return (
                <article
                  className={`curriculum-resource curriculum-resource-${resource.kind}`}
                  key={resource.title}
                >
                  {resource.image ? (
                    <div className="curriculum-resource-frame">
                      <img
                        className="curriculum-resource-image"
                        src={resource.image}
                        alt={resource.title}
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <span className="curriculum-resource-mark">
                      <Icon size={20} strokeWidth={1.6} />
                    </span>
                  )}
                  <h3>{resource.title}</h3>
                  <p>{resource.description}</p>
                  <small>{resource.meta}</small>
                  {resource.url ? (
                    <a
                      className="curriculum-resource-link"
                      href={resource.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open sample
                    </a>
                  ) : (
                    <span className="curriculum-resource-note">
                      Add the file URL in the admin editor to show this sample
                      here.
                    </span>
                  )}
                </article>
              );
            })}
          </div>
        </section>}

        {isVisible("practice") && <section className="curriculum-block curriculum-practice section-tone-blush-2">
          <SectionTitle eyebrow={practice.eyebrow} copy={practice.copy}>
            {practice.title}
          </SectionTitle>
          <div className="curriculum-practice-stats">
            {practice.stats.map((stat) => (
              <div key={stat.label}>
                <b>{stat.value}</b>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
          <div className="curriculum-practice-steps">
            {practice.steps.map((step, index) => (
              <div className="curriculum-practice-step" key={step.title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.copy}</p>
                </div>
              </div>
            ))}
          </div>
        </section>}

        {isVisible("finalCta") && <section className="final-cta">
          <p className="eyebrow">{finalCta.eyebrow}</p>
          <h2>{finalCta.title}</h2>
          <p>
            {finalCta.copy} <MessageCircle size={17} />
          </p>
          <div className="button-row">
            <Button secondary href={finalCta.primaryHref || "/contact"}>
              {finalCta.primary}
            </Button>
            <Button href={finalCta.secondaryHref || "#contact"}>
              {finalCta.secondary}
            </Button>
          </div>
        </section>}
      </div>
    </PageFrame>
  );
}