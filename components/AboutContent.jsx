
import { Suspense } from 'react';
import { connection } from 'next/server';
import { cms } from '../lib/cms';

async function AboutData() {
  // Dynamic CMS request: prevents prerendering Date.now()
  await connection();

  let about = {};

  try {
    about = (await cms.singleton('about-home')) || {};
  } catch (error) {
    console.error('[About CMS Error]', error.message);
  }

  // CMS content with fallback values
  const heading =
    about.about_heading ||
    "We're Advancing the Growth Stories of Odisha to the Globe";

  const firstContent =
    about.about_first_content ||
    `<p>Odisha Rising Foundation works towards empowering communities through innovation and technology.</p>`;

  const secondContent =
    about.about_second_content ||
    'Empowering communities through sustainable development.';

  const image = about.about_image || {};
  const button = about.button_text || {};

  const imageUrl = image.url || '';

  const imageAlt =
    image.alt || 'Odisha Rising Foundation';

  const buttonLabel = button.label || 'Know More';

  const buttonUrl =
    button.url ||
    'https://odisharising.in/odisha-rising-foundation.php';

  return (
    <main className="about-page">

      {/* HERO SECTION */}
      <section className="about-hero">
        <div className="about-container">
          <div className="about-hero-grid">

            {/* LEFT CONTENT */}
            <div className="about-hero-content">

              <div className="about-eyebrow">
                <span className="eyebrow-line"></span>
                <span>WHO WE ARE</span>
              </div>

              <h1 className="about-heading">
                {heading}
              </h1>

              <div
                className="about-description"
                dangerouslySetInnerHTML={{
                  __html: firstContent,
                }}
              />

              <div className="about-actions">

                <a
                  href={buttonUrl}
                  className="about-cta"
                  target={button.new_tab ? '_blank' : undefined}
                  rel={
                    button.new_tab
                      ? 'noopener noreferrer'
                      : undefined
                  }
                >
                  {buttonLabel}
                  <span className="cta-arrow">↗</span>
                </a>

                <span className="about-location">
                  Odisha, India
                </span>

              </div>
            </div>

            {/* RIGHT IMAGE */}
            <div className="about-visual">

              <div className="about-image-frame">

                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={imageAlt}
                    className="about-main-image"
                  />
                ) : (
                  <div className="about-image-fallback">
                    <span>ODISHA</span>

                    <h2>Rising Together.</h2>

                    <p>
                      Empowering communities through innovation.
                    </p>
                  </div>
                )}

              </div>

              <div className="about-image-label">
                <span className="label-dot"></span>
                <span>Odisha Rising Foundation</span>
              </div>

              <div className="about-image-decoration"></div>

            </div>

          </div>
        </div>
      </section>

      {/* MISSION / HIGHLIGHT SECTION */}
      <section className="about-mission">
        <div className="about-container">

          <div className="mission-card">

            <div className="mission-left">
              <span className="mission-eyebrow">
                OUR PURPOSE
              </span>

              <h2>
                Building a better tomorrow, together.
              </h2>
            </div>

            <div
              className="mission-content"
              dangerouslySetInnerHTML={{
                __html: secondContent,
              }}
            />

            <div className="mission-decoration">
              ✳
            </div>

          </div>
        </div>
      </section>

      {/* BOTTOM BRAND MESSAGE */}
      <section className="about-bottom">
        <div className="about-container">

          <div className="about-bottom-content">
            <span>OUR BELIEF</span>

            <h2>
              Every step forward creates a story worth sharing.
            </h2>
          </div>

        </div>
      </section>

    </main>
  );
}

export default function AboutContent() {
  return (
    <Suspense
      fallback={
        <main className="about-page">
          <section className="about-container">
            <p>Loading About Us...</p>
          </section>
        </main>
      }
    >
      <AboutData />
    </Suspense>
  );
}
