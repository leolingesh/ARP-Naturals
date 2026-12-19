import {usePreferences} from '../context/preferences';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, Sparkles, Droplets, Heart } from 'lucide-react';
import { SITE_ASSETS } from '../config/images.js';
import BlurText from '../components/reactbits/BlurText';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import FadeContent from '../components/reactbits/FadeContent';
import ShinyText from '../components/reactbits/ShinyText';
import Magnet from '../components/reactbits/Magnet';

export default function About() {
  const {t}=usePreferences();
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
              <ShinyText text={t("Our Heritage & Ethos","எங்கள் மரபும் நோக்கமும்")} speed={4} />
            </span>
            <h1 className="about-hero-title">
              <BlurText text={t("Returning Skincare to Its","சருமப் பராமரிப்பில்")} delay={50} animateBy="words" /> <br />
              <span className="serif-highlight">
                <BlurText text={t("Purest Botanical Roots","இயற்கையின் பக்கம் திரும்புவோம்")} delay={70} animateBy="words" />
              </span>
            </h1>
            <FadeContent blur={true} duration={0.8} delay={180}>
              <p className="about-hero-subtitle">
                {t("ARP NATURALS was conceived out of reverence for traditional soap-making. In a world saturated with synthetic detergents disguised as soap, we craft honest, cold-processed bars that nourish the skin while treading lightly on the earth.","மூலிகைகளுக்கும் பாரம்பரியக் கைவினைக்கும் உள்ள மதிப்பிலிருந்து உருவானது எங்கள் நிறுவனம்.")}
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
                alt={t("Layered soaps with neem leaves and aavaram flowers on a wooden workbench","மர மேசையில் வேப்பிலையும் ஆவாரம்பூவும் சூழ்ந்த அடுக்குச் சோப்புகள்")}
                width={1080} height={1080} decoding="async"
                className="story-main-img"
              />
              <div className="story-image-caption">
                {t("Small-batch soapmaking · Artist’s illustration","கைவினைச் சோப்புகள் · விளக்கப்படம்")}
              </div>
            </AnimatedContent>

            <AnimatedContent distance={25} delay={120} duration={0.7} className="story-text-column">
              <span className="section-kicker">{t("The Journey","எங்கள் பயணம்")}</span>
              <h2 className="story-heading">{t("Slow Skincare in an Impatient World","அவசர உலகில் நிதானமான சருமப் பராமரிப்பு")}</h2>
              <p className="story-p">
                {t("Commercial industrialization transformed how soap was manufactured. To maximize profit, corporations replaced traditional plant oils with petrochemical detergents and stripped out naturally occurring vegetable glycerin.","தொழிற்சாலை உற்பத்தி அதிகரித்ததால் பாரம்பரிய சோப்பு தயாரிப்பு முறைகள் மாறின.")}
              </p>
              <p className="story-p">
                {t("The result? Everyday routines that stripped the skin’s protective moisture barrier, leaving behind dryness and sensitivity.","சில சுத்திகரிப்புப் பொருட்கள் சருமத்தின் இயல்பான ஈரப்பதத்தைக் குறைக்கலாம்.")}
              </p>
              <p className="story-p">
                <strong>{t("ARP NATURALS","ARP NATURALS")}</strong> {t("was founded with an unyielding commitment to the slow, six-week cold-process discipline. We never cut corners. We do not use commercial \"melt and pour\" pre-made detergent bases. Every single bar begins as raw botanical butters, food-grade oils, and mineral-dense herbs hand-measured in small batches.","பாரம்பரிய முறையிலும் தாவர எண்ணெய்களைக் கொண்டும் சோப்புகளைத் தயாரிக்கத் தொடங்கியது.")}
              </p>

              <div className="founder-quote-box">
                <blockquote className="founder-quote">
                  {t("\"Use naturals care your skin and health. If an ingredient doesn't benefit your skin and health, it has no place in our homemade creations.\"","“இயற்கைப் பொருட்களால் சருமத்தையும் நலத்தையும் பேணுவோம்”")}
                </blockquote>
                <div className="founder-signoff">{t("— R. A. Aruna, Founder & Artisan, ARP Natural's","— ஆர். ஏ. அருணா, நிறுவனர் மற்றும் கைவினைஞர்")}</div>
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
              <span className="section-kicker">{t("The Artisan Method","கைவினை முறை")}</span>
              <h2 className="section-heading">{t("How Our Soaps Are Born","எங்கள் சோப்புகள் உருவாகும் விதம்")}</h2>
              <p className="section-subtext">
                {t("Four intentional stages that turn pure botanical oils into skin-conditioning luxury bars.","மூலப்பொருட்களிலிருந்து சோப்பு வரை நான்கு படிகள்")}
              </p>
            </div>
          </AnimatedContent>

          <div className="process-steps-grid">
            {steps.map((st, idx) => (
              <AnimatedContent key={st.step} distance={20} delay={idx * 100} duration={0.6}>
                <div className="process-step-card">
                  <span className="step-number">{st.step}</span>
                  <h3 className="step-title">{t(st.title,['எண்ணெய்க் கலவை', 'குளிர் முறையில் மூலிகைக் கலவை', 'அச்சில் ஊற்றி வெட்டுதல்', 'ஆறு வார உலர்த்தல்'][idx])}</h3>
                  <p className="step-desc">{t(st.desc,['ஆலிவ், தேங்காய், ஆமணக்கு எண்ணெய்களுடன் தாவரச் சாறுகள் கலக்கப்படுகின்றன. பாமாயில் அல்லது விலங்குக் கொழுப்பு சேர்ப்பதில்லை.', 'அறை வெப்பநிலையில் மூலிகைகளும் எண்ணெய்களும் கலக்கப்படுகின்றன. வெப்பநிலை 42°C ஐத் தாண்டாது.', 'மர அச்சுகளில் 48 மணி நேரம் வைத்த பிறகு கம்பியால் 100 கிராம் துண்டுகளாக வெட்டுகிறோம்.', '42 நாட்கள் மர அடுக்குகளில் உலர்த்துவதால் அதிகப்படியான நீர் ஆவியாகி சோப்பு உறுதியாகிறது.'][idx])}</p>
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
              <span className="section-kicker">{t("Core Principles","அடிப்படைக் கொள்கைகள்")}</span>
              <h2 className="section-heading">{t("Our Skincare Philosophy","எங்கள் சருமப் பராமரிப்பு முறை")}</h2>
              <p className="philosophy-intro">
                {t("Four non-negotiable promises that govern every formula created under the ARP Naturals name.","ஒவ்வொரு தயாரிப்பிலும் பின்பற்றும் நான்கு கொள்கைகள்")}
              </p>
            </AnimatedContent>

            <div className="philosophy-cards-grid">
              <AnimatedContent distance={20} delay={0} duration={0.6}>
                <div className="philo-card">
                  <Leaf className="philo-icon" size={24} />
                  <h3 className="philo-title">{t("100% Palm-Oil Free","பாமாயில் சேர்ப்பதில்லை")}</h3>
                  <p className="philo-desc">
                    {t("We refuse to source palm oil, even certified varieties, to safeguard precious peatlands and natural habitats. We rely instead on rich coconut, olive, and vegetable lipids.","சான்றளிக்கப்பட்ட பாமாயிலையும் நாங்கள் பயன்படுத்துவதில்லை.")}
                  </p>
                </div>
              </AnimatedContent>

              <AnimatedContent distance={20} delay={100} duration={0.6}>
                <div className="philo-card">
                  <Droplets className="philo-icon" size={24} />
                  <h3 className="philo-title">{t("Superfatted for Cushioning","மென்மைக்காகக் கூடுதல் எண்ணெய்")}</h3>
                  <p className="philo-desc">
                    {t("We calculate our formulations with free nourishing unrefined oils floating un-saponified in every bar to moisturize while cleansing.","சரும ஈரப்பதத்தைப் பேண உதவும் வகையில் எண்ணெய்களின் அளவைக் கணக்கிடுகிறோம்.")}
                  </p>
                </div>
              </AnimatedContent>

              <AnimatedContent distance={20} delay={200} duration={0.6}>
                <div className="philo-card">
                  <Sparkles className="philo-icon" size={24} />
                  <h3 className="philo-title">{t("Pure Herbal Aromatherapy","இயற்கை மூலிகை மணம்")}</h3>
                  <p className="philo-desc">
                    {t("No mystery artificial fragrances or phthalates. All aromas emerge from steam-distilled and cold-pressed botanical leaves, flowers, and roots.","செயற்கை வாசனைத் திரவியங்களையும் தாலேட்டுகளையும் சேர்ப்பதில்லை.")}
                  </p>
                </div>
              </AnimatedContent>

              <AnimatedContent distance={20} delay={300} duration={0.6}>
                <div className="philo-card">
                  <Heart className="philo-icon" size={24} />
                  <h3 className="philo-title">{t("Eco-Friendly Crafting","சுற்றுச்சூழல் அக்கறை")}</h3>
                  <p className="philo-desc">
                    {t("Every bar is crafted with love and packaged in clean, eco-conscious materials that tread lightly on our earth.","ஒவ்வொரு சோப்பும் கையால் தயாரிக்கப்பட்டு இயற்கைக்கு ஏற்ற முறையில் பொதியிடப்படுகிறது.")}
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
              <h2 className="cta-heading">{t("Experience the Botanical Difference","இயற்கைத் தயாரிப்புகளைப் பாருங்கள்")}</h2>
              <p className="cta-sub">
                {t("Explore our full rate chart of 38 handcrafted soap varieties and pure herbal hair growth oil.","சோப்புகள் மற்றும் மூலிகைத் தலை எண்ணெயின் விலைப்பட்டியலைப் பாருங்கள்.")}
              </p>
              <Magnet magnetStrength={0.22} activeRadius={60}>
                <Link to="/shop" className="btn btn-primary">
                  <span>{t("Shop 38 Soaps & Hair Oil","சோப்புகள் மற்றும் தலை எண்ணெய்")}</span>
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
