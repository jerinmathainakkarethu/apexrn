import { ArrowRight, Check, Clock3, Users } from "lucide-react";
import Eyebrow from "../ui/Eyebrow";

export const DEFAULT_COURSE_LISTING = {
  eyebrow: "Enrollment",
  title: "Course registrations and payments.",
  copy:
    "Both options cover the same 12-week program. The only difference is the payment schedule. The next batch starts January 11, 2027, but you can join at any time. If you join mid-cycle, you can complete any missed topics in the next round at no extra cost.",
  curriculumLinkText: "See the full curriculum",
  curriculumHref: "/curriculum",
  // Set `offer` to null (or give it no text) to hide the banner.
  offer: {
    icon: "🎄",
    text: "Christmas Offer – Enroll for $1,000 instead of $1,200. Offer ends December 26, 2026.",
  },
  includesTitle: "Both plans include",
  includes: [
    "Full UWorld access",
    "Weekly study materials",
    "Weekly NGN case reviews",
    "Live Q&A until your exam date",
    "Live classes Monday to Friday",
    "Guided question practice",
    "Weekly mock tests",
    "Final revision before your NCLEX",
  ],
  courses: [
    {
      id: "prep-full",
      code: "01",
      title: "12 Week Prep",
      subtitle: "Full payment",
      description:
        "Complete course access with a single payment, including UWorld and weekly mock tests.",
      meta: ["12 weeks", "Live online"],
      originalPrice: 1200,
      price: 1000,
      currency: "USD",
      priceNote: "One-time payment",
      tone: "clay",
      href: "/book",
      buttonText: "Enroll",
    },
    {
      id: "prep-installment",
      code: "02",
      title: "12 Week Prep",
      subtitle: "Installment plan",
      description: "The same complete program with three convenient payments.",
      meta: ["12 weeks", "Live online"],
      installments: [
        { label: "At enrollment", amount: 400 },
        { label: "Week 3 after first payment", amount: 400 },
        { label: "Week 6 of the course", amount: 400 },
      ],
      price: 1000,
      currency: "USD",
      priceNote: "Total in three payments",
      tone: "sage",
      href: "/book",
      buttonText: "Enroll",
    },
  ],
};

const formatters = new Map();

function formatPrice(value, currency) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return String(value ?? "");
  if (!formatters.has(currency)) {
    try {
      formatters.set(
        currency,
        new Intl.NumberFormat("en-US", {
          style: "currency",
          currency,
          minimumFractionDigits: 2,
        }),
      );
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      return `${currency} ${amount.toFixed(2)}`;
    }
  }
  return formatters.get(currency).format(amount);
}

export default function CourseListing({ content }) {
  const listing = {
    ...DEFAULT_COURSE_LISTING,
    ...content,
    courses: Array.isArray(content?.courses)
      ? content.courses
      : DEFAULT_COURSE_LISTING.courses,
    includes: Array.isArray(content?.includes)
      ? content.includes
      : DEFAULT_COURSE_LISTING.includes,
  };

  const offer = listing.offer?.text ? listing.offer : null;

  return (
    <section className="section course-listing home-blue-section scroll-reveal">
      <div className="course-listing-head">
        <div>
          <Eyebrow>{listing.eyebrow}</Eyebrow>
          <h2>{listing.title}</h2>
        </div>
        <div className="course-listing-intro">
          <p>{listing.copy}</p>
          <a className="course-listing-all" href={listing.curriculumHref}>
            <span>{listing.curriculumLinkText}</span>
            <ArrowRight size={17} />
          </a>
        </div>
      </div>

      {offer && ( <></>
        // <div className="course-offer" role="note">
        //   {offer.icon && (
        //     <span className="course-offer-icon" aria-hidden="true">
        //       {offer.icon}
        //     </span>
        //   )}
        //   <span>{offer.text}</span>
        // </div>
      )}

      {listing.courses.length > 0 && (
        <div className="course-grid">
          {listing.courses.map((course, index) => {
            const defaults =
              DEFAULT_COURSE_LISTING.courses[
                index % DEFAULT_COURSE_LISTING.courses.length
              ];
            const meta = Array.isArray(course.meta) ? course.meta : defaults.meta;
            const tone = course.tone || defaults.tone;
            const title = course.title ?? defaults.title;
            const plan = course.subtitle ?? defaults.subtitle;
            const buttonText = course.buttonText ?? defaults.buttonText;
            const currency = course.currency || defaults.currency;

            // Optional extras: only what the course itself provides
            // (never borrowed from the defaults, so the numbers stay consistent).
            const installments = Array.isArray(course.installments)
              ? course.installments.filter((row) => row && row.label)
              : [];
            const hasOriginal =
              Number.isFinite(Number(course.originalPrice)) &&
              Number(course.originalPrice) > 0;

            const total =
              course.price ??
              (installments.length
                ? installments.reduce((sum, row) => sum + Number(row.amount || 0), 0)
                : defaults.price);

            return (
              <article
                className={`course-option-card tone-${tone}`}
                key={course.id || `${course.code || "course"}-${index}`}
              >
                <div className="course-option-header">
                  <span className="course-option-code">
                    {course.code ?? defaults.code}
                  </span>
                  <span className="course-option-plan">{plan}</span>
                </div>

                <div className="course-option-body">
                  <h3>{title}</h3>
                  <div className="course-option-meta">
                    <span>
                      <Clock3 size={15} />
                      {meta[0] ?? defaults.meta[0]}
                    </span>
                    <span>
                      <Users size={15} />
                      {meta[1] ?? defaults.meta[1]}
                    </span>
                  </div>
                  <p className="course-option-copy">
                    {course.description ?? defaults.description}
                  </p>

                  {installments.length > 0 && (
                    <ul className="course-option-installments">
                      {installments.map((row, rowIndex) => (
                        <li key={`${row.label}-${rowIndex}`}>
                          <span>{row.label}</span>
                          <strong>{formatPrice(row.amount, currency)}</strong>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="course-option-footer">
                  <div className="course-option-price">
                    {hasOriginal && (
                      <del
                        className="course-option-original"
                        aria-label={`Original price ${formatPrice(
                          course.originalPrice,
                          currency,
                        )}`}
                      >
                        {formatPrice(course.originalPrice, currency)}
                      </del>
                    )}
                    <span className="course-option-price-value">
                      {formatPrice(total, currency)}
                    </span>
                    <span className="course-option-price-note">
                      {course.priceNote ?? defaults.priceNote}
                    </span>
                  </div>
                  <a
                    className="button course-option-button"
                    href={course.href || defaults.href || "/curriculum"}
                    aria-label={`${buttonText}: ${title}, ${plan}`}
                  >
                    {buttonText}
                    <ArrowRight size={17} />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {listing.includes.length > 0 && (
        <div className="course-includes">
          {listing.includesTitle && (
            <h3 className="course-includes-title">{listing.includesTitle}</h3>
          )}
          <ul
            className="course-includes-list"
            style={{
              "--include-rows": Math.ceil(listing.includes.length / 2),
            }}
          >
            {listing.includes.map((item) => (
              <li key={item}>
                <Check size={18} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}