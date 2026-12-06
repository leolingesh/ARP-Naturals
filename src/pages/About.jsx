import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, Sparkles, Droplets, Heart } from 'lucide-react';
import { SITE_ASSETS } from '../config/images.js';
import BlurText from '../components/reactbits/BlurText';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import FadeContent from '../components/reactbits/FadeContent';
import ShinyText from '../components/reactbits/ShinyText';
import Magnet from '../components/reactbits/Magnet';

export default function About() {
  const steps = [
    {
      step: "01",
      title: "Mindful Oil Formulation",
      desc: "We balance precise fatty acid ratios using extra virgin olive, unrefined coconut, castor, and pure botanical extracts. No palm oil or animal tallow ever enters our recipes."
    },
    {
      step: "02",
      title: "Cold Saponification & Botanical Blending",
      desc: "Oils and herbal infusions meet at ambient room temperatures. Because temperatures never exceed 42°C, essential oils and heat-sensitive herbal extracts retain their biological vitality."
    },
    {
      step: "03",
      title: "Hand Poured & Wire Cut",
      desc: "Batches are insulated in wooden molds for 48 hours to complete saponification, then hand-cut with a precision wire cutter into generous 100g artisanal bars."
    },
    {
      step: "04",
      title: "The 6-Week Natural Cure",
      desc: "Our bars rest on slatted cedar racks for 42 full days. Excess water evaporates naturally, resulting in a gentle, firm bar that yields velvety, long-lasting lather."
    }
  ];

  return (
    <div className="about-page">
      {/* 1. Header Hero */}
      <section className="about-hero">
        <div className="section-container">
          <div className="about-hero-content">
            <span className="section-kicker">
              <ShinyText text="Our Heritage & Ethos" speed={4} />
            </span>
            <h1 className="about-hero-title">
              <BlurText text="Returning Skincare to Its" delay={50} animateBy="words" /> <br />
              <span className="serif-highlight">
                <BlurText text="Purest Botanical Roots" delay={70} animateBy="words" />
              </span>
            </h1>
            <FadeContent blur={true} duration={0.8} delay={180}>
              <p className="about-hero-subtitle">
                ARP NATURALS was conceived out of reverence for traditional soap-making. In a world saturated with synthetic detergents disguised as soap, we craft honest, cold-processed bars that nourish the skin while treading lightly on the earth.
              </p>
            </FadeContent>
          </div>
        </div>
      </section>

      {/* 2. Brand Story Narrative */}
      <section className="brand-story-section">
        <div className="section-container">
          <div className="story-layout">
            <AnimatedContent distance={25} duration={0.7} className="story-image-wrap">
              <img
                src={SITE_ASSETS.aboutStory}
                alt="Handcrafted ARP Natural's Double Layer Papaya and Manjistha botanical soap"
                className="story-main-img"
              />
              <div className="story-image-caption">
                Handcrafted ARP Natural&apos;s botanical bars made in small batches
              </div>
            </AnimatedContent>

            <AnimatedContent distance={25} delay={120} duration={0.7} className="story-text-column">
              <span className="section-kicker">The Journey</span>
              <h2 className="story-heading">Slow Skincare in an Impatient World</h2>
              <p className="story-p">
                Commercial industrialization transformed how soap was manufactured. To maximize profit, corporations replaced traditional plant oils with petrochemical detergents and stripped out naturally occurring vegetable glycerin.
              </p>
              <p className="story-p">
                The result? Everyday routines that stripped the skin’s protective moisture barrier, leaving behind dryness and sensitivity.
              </p>
              <p className="story-p">
                <strong>ARP NATURALS</strong> was founded with an unyielding commitment to the slow, six-week cold-process discipline. We never cut corners. We do not use commercial &quot;melt and pour&quot; pre-made detergent bases. Every single bar begins as raw botanical butters, food-grade oils, and mineral-dense herbs hand-measured in small batches.
              </p>

              <div className="founder-quote-box">
                <blockquote className="founder-quote">
                  &quot;Use naturals care your skin and health. If an ingredient doesn&apos;t benefit your skin and health, it has no place in our homemade creations.&quot;
                </blockquote>
                <div className="founder-signoff">— R. A. Aruna, Founder &amp; Artisan, ARP Natural&apos;s</div>
              </div>
            </AnimatedContent>
          </div>
        </div>
      </section>

      {/* 3. The 4-Step Cold-Process Method */}
      <section className="process-section" id="curing-process">
        <div className="section-container">
          <AnimatedContent distance={20} duration={0.6}>
            <div className="section-header-centered">
              <span className="section-kicker">The Artisan Method</span>
              <h2 className="section-heading">How Our Soaps Are Born</h2>
              <p className="section-subtext">
                Four intentional stages that turn pure botanical oils into skin-conditioning luxury bars.
              </p>
            </div>
          </AnimatedContent>

          <div className="process-steps-grid">
            {steps.map((st, idx) => (
              <AnimatedContent key={st.step} distance={20} delay={idx * 100} duration={0.6}>
                <div className="process-step-card">
                  <span className="step-number">{st.step}</span>
                  <h3 className="step-title">{st.title}</h3>
                  <p className="step-desc">{st.desc}</p>
                </div>
              </AnimatedContent>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Skincare Philosophy Pillars */}
      <section className="philosophy-section" id="ingredients">
        <div className="section-container">
          <div className="philosophy-layout">
            <AnimatedContent distance={20} duration={0.6} className="philosophy-header">
              <span className="section-kicker">Core Principles</span>
              <h2 className="section-heading">Our Skincare Philosophy</h2>
              <p className="philosophy-intro">
                Four non-negotiable promises that govern every formula created under the ARP Naturals name.
              </p>
            </AnimatedContent>

            <div className="philosophy-cards-grid">
              <AnimatedContent distance={20} delay={0} duration={0.6}>
                <div className="philo-card">
                  <Leaf className="philo-icon" size={24} />
                  <h3 className="philo-title">100% Palm-Oil Free</h3>
                  <p className="philo-desc">
                    We refuse to source palm oil, even certified varieties, to safeguard precious peatlands and natural habitats. We rely instead on rich coconut, olive, and vegetable lipids.
                  </p>
                </div>
              </AnimatedContent>

              <AnimatedContent distance={20} delay={100} duration={0.6}>
                <div className="philo-card">
                  <Droplets className="philo-icon" size={24} />
                  <h3 className="philo-title">Superfatted for Cushioning</h3>
                  <p className="philo-desc">
                    We calculate our formulations with free nourishing unrefined oils floating un-saponified in every bar to moisturize while cleansing.
                  </p>
                </div>
              </AnimatedContent>

              <AnimatedContent distance={20} delay={200} duration={0.6}>
                <div className="philo-card">
                  <Sparkles className="philo-icon" size={24} />
                  <h3 className="philo-title">Pure Herbal Aromatherapy</h3>
                  <p className="philo-desc">
                    No mystery artificial fragrances or phthalates. All aromas emerge from steam-distilled and cold-pressed botanical leaves, flowers, and roots.
                  </p>
                </div>
              </AnimatedContent>

              <AnimatedContent distance={20} delay={300} duration={0.6}>
                <div className="philo-card">
                  <Heart className="philo-icon" size={24} />
                  <h3 className="philo-title">Eco-Friendly Crafting</h3>
                  <p className="philo-desc">
                    Every bar is crafted with love and packaged in clean, eco-conscious materials that tread lightly on our earth.
                  </p>
                </div>
              </AnimatedContent>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CTA Section */}
      <section className="about-cta-section">
        <div className="section-container">
          <AnimatedContent distance={20} duration={0.6}>
            <div className="about-cta-card">
              <h2 className="cta-heading">Experience the Botanical Difference</h2>
              <p className="cta-sub">
                Explore our full rate chart of 38 handcrafted soap varieties and pure herbal hair growth oil.
              </p>
              <Magnet magnetStrength={0.22} activeRadius={60}>
                <Link to="/shop" className="btn btn-primary">
                  <span>Shop 38 Soaps &amp; Hair Oil</span>
                  <ArrowRight size={18} />
                </Link>
              </Magnet>
            </div>
          </AnimatedContent>
        </div>
      </section>
    </div>
  );
}
