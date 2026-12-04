import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { assetUrl } from '../utils/assetUrl';
import ProductImageGallery from '../components/ProductImageGallery';
import PageSkeleton from '../components/PageSkeleton';

// Helper to parse Mechanism into 3 steps for the dark flow section
function parseMechanismSteps(mechanismText) {
  if (!mechanismText) return [];

  const parts = mechanismText
    .split(/(?:;|\.\s+)/)
    .map(p => p.trim())
    .filter(p => p.length > 0);

  if (parts.length >= 3) {
    return [
      {
        num: "01",
        title: "Primary Action",
        desc: parts[0].endsWith('.') ? parts[0] : parts[0] + '.'
      },
      {
        num: "02",
        title: "Target Pathway",
        desc: parts[1].endsWith('.') ? parts[1] : parts[1] + '.'
      },
      {
        num: "03",
        title: "Clinical Response",
        desc: parts.slice(2).join(' ').trim()
      }
    ];
  } else if (parts.length === 2) {
    return [
      {
        num: "01",
        title: "Mechanism of Action",
        desc: parts[0].endsWith('.') ? parts[0] : parts[0] + '.'
      },
      {
        num: "02",
        title: "Cellular Pathway",
        desc: parts[1].endsWith('.') ? parts[1] : parts[1] + '.'
      },
      {
        num: "03",
        title: "Therapeutic Outcome",
        desc: "Produces sustained symptomatic relief and clinical response across targeted organ systems."
      }
    ];
  } else {
    return [
      {
        num: "01",
        title: "Mechanism of Action",
        desc: mechanismText
      },
      {
        num: "02",
        title: "Target Pathway",
        desc: "Acts on specific receptors, enzymes, and systemic pathways to modulate physiological function."
      },
      {
        num: "03",
        title: "Therapeutic Effect",
        desc: "Delivers targeted therapeutic benefit under appropriate clinical supervision."
      }
    ];
  }
}

// Helper to parse UsedFor into 2-4 items for the horizontal grid
function parseUsedForItems(usedForText) {
  if (!usedForText) return [];

  const items = usedForText
    .replace(/^Used (?:for|when|in|as|sometimes prescribed for|most commonly used as) /i, '')
    .split(/(?:;|,|\band\b|\bor\b|—)/)
    .map(i => i.trim())
    .filter(i => i.length > 3 && !i.match(/^(?:for|or|and|not for viral|not a substitute for|not to be used as)$/i));

  const finalItems = items.slice(0, 4);

  if (finalItems.length === 0) {
    return [{ num: "01", title: usedForText }];
  }

  return finalItems.map((item, idx) => ({
    num: String(idx + 1).padStart(2, '0'),
    title: item.charAt(0).toUpperCase() + item.slice(1)
  }));
}

// Helper to parse Direction into numbered steps (01 and 02)
function parseDirectionSteps(directionText) {
  if (!directionText) return [];

  const text = directionText.trim();
  const parts = text.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);

  if (parts.length >= 2) {
    return parts.slice(0, 2).map((part, idx) => {
      let lines = part.split('\n').map(l => l.trim()).filter(Boolean);
      let heading = idx === 0 ? "Dosing & Schedule" : "Administration Advice";
      let body = part;

      if (lines.length > 1 && /^(dosing\s*(and|&)\s*schedule|administration\s*advice)/i.test(lines[0])) {
        body = lines.slice(1).join(' ');
      } else {
        body = body.replace(/^(dosing\s*(and|&)\s*schedule|administration\s*advice)[:\s-]*/i, '').trim();
      }

      const cleanSentence = body.endsWith('.') ? body : body + '.';
      return {
        num: String(idx + 1).padStart(2, '0'),
        title: heading,
        desc: cleanSentence
      };
    });
  }

  const sentences = text
    .split(/\.\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.toLowerCase().startsWith('use as prescribed'));

  return sentences.slice(0, 2).map((sentence, idx) => {
    let title = idx === 0 ? "Dosing & Schedule" : "Administration Advice";
    let body = sentence.replace(/^(dosing\s*(and|&)\s*schedule|administration\s*advice)[:\s-]*/i, '').trim();
    const cleanSentence = body.endsWith('.') ? body : body + '.';

    return {
      num: String(idx + 1).padStart(2, '0'),
      title,
      desc: cleanSentence
    };
  });
}


// Helper to parse Precautions into Accordion items
function parsePrecautionsAccordions(precautionsArray) {
  if (!precautionsArray || precautionsArray.length === 0) return [];

  const defaultTitles = [
    "General Tolerability & Precautions",
    "Clinical Warnings & Considerations",
    "Interactions & Administration Warnings",
    "Special Patient Population Guidance",
    "Monitoring & Safety Protocols"
  ];

  return precautionsArray.map((text, idx) => {
    let title = defaultTitles[idx] || `Safety Consideration ${idx + 1}`;
    const lower = text.toLowerCase();
    if (lower.includes("ppi") || lower.includes("magnesium") || lower.includes("fracture") || lower.includes("alarm")) {
      title = "Proton-Pump Inhibitor Safety & Long-Term Considerations";
    } else if (lower.includes("domperidone") || lower.includes("qt") || lower.includes("levosulpiride") || lower.includes("prolactin")) {
      title = "Prokinetic Safety, Cardiac QT & Neurological Warnings";
    } else if (lower.includes("antibiotic") || lower.includes("difficile") || lower.includes("cephalosporin") || lower.includes("allergy")) {
      title = "Antibiotic Stewardship & Hypersensitivity Precautions";
    } else if (lower.includes("paracetamol") || lower.includes("nsaid") || lower.includes("ulcer") || lower.includes("bleeding") || lower.includes("liver")) {
      title = "NSAID & Analgesic Gastrointestinal & Hepatic Safety";
    } else if (lower.includes("thiocolchicoside") || lower.includes("pregnancy") || lower.includes("seizure")) {
      title = "Muscle Relaxant Pregnancy & Neurological Precautions";
    } else if (lower.includes("pregabalin") || lower.includes("nortriptyline") || lower.includes("dizziness") || lower.includes("anticholinergic")) {
      title = "Neuropathic Agent Dosing & Anticholinergic Warnings";
    } else if (lower.includes("lactulose") || lower.includes("electrolyte") || lower.includes("dehydration")) {
      title = "Osmotic Laxative Fluid & Electrolyte Balance";
    } else if (lower.includes("sucralfate") || lower.includes("aluminium") || lower.includes("separate")) {
      title = "Mucosal Barrier Drug Separation & Renal Precautions";
    } else if (lower.includes("ondansetron") || lower.includes("serotonergic")) {
      title = "Antiemetic QT Prolongation & Drug Interactions";
    } else if (lower.includes("probiotic") || lower.includes("immunosuppression")) {
      title = "Synbiotic Administration & Immunocompromised Guidance";
    }

    return {
      title,
      content: text
    };
  });
}

import { useProduct } from '../hooks/useProduct';
import { getAreaListingRoute } from '../utils/areaNavigation';
import { formatProductName } from '../utils/formatProductName';
import ProductEndLink from '../components/ProductEndLink';
import { resolveProductSafetyAccordions } from '../utils/productSafety';

export default function GeneralMedicineProductDetail() {
  const { productSlug } = useParams();
  const { product, loading } = useProduct(productSlug);
  const listingRoute = getAreaListingRoute(product, 'omnara');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (product) {
      document.title = `${product.name} — Omnara | Onecore Pharma`;
    } else {
      document.title = "Product Not Found | Onecore Pharma";
    }
  }, [product]);

  useEffect(() => {
    const handleScroll = () => {
      const navOffset = window.innerWidth < 640 ? 120 : 140;
      const sections = ['precautions', 'directions', 'used', 'indications', 'mechanism'];
      
      if (window.scrollY < 300) {
        setActiveTab('overview');
        return;
      }

      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= navOffset) {
            setActiveTab(id === 'indications' ? 'used' : id);
            return;
          }
        }
      }
      setActiveTab('overview');
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (loading) {
    return <PageSkeleton />;
  }

  if (!product) {
    return (
      <div className="w-full bg-[#f7f5f1] text-[#232126] min-h-screen">
        <div className="border-b border-[#d9d4cf] py-3 px-6 text-xs text-[#777078]">
          <Link to="/areas-of-care/omnara" className="hover:text-[#232126]">Areas of Care › General Medicine</Link>
        </div>
        <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
          <h1 className="font-serif text-4xl text-[#232126]">Product Not Found</h1>
          <p className="text-base text-[#625d64]">
            The requested General Medicine product "<span className="font-mono">{productSlug}</span>" could not be found.
          </p>
          <div className="pt-4">
            <Link
              to="/areas-of-care/omnara"
              className="inline-block border border-[#232126] px-6 py-3 text-xs uppercase tracking-wider font-semibold hover:bg-[#232126] hover:text-white transition-colors"
            >
              ← Back to General Medicine Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const mechanismSteps = (product.mechanisms && product.mechanisms.length > 0)
    ? product.mechanisms.map((m, idx) => ({
        num: String(idx + 1).padStart(2, '0'),
        title: (m.title || `Action Step ${idx + 1}`).replace(/^(?:0?[1-9]\s*[-—:.]\s*)+/, '').trim(),
        desc: (m.description || '').replace(/^(?:0?[1-9]\s*[-—:.]\s*)+/, '').trim(),
      }))
    : parseMechanismSteps(product.mechanism);
  const directionSteps = parseDirectionSteps(product.direction);
  const precautionsAccordions = resolveProductSafetyAccordions(product, parsePrecautionsAccordions);
  const hasPrecautions = precautionsAccordions && precautionsAccordions.length > 0;

  const scrollToSection = (id) => {
    setActiveTab(id);
    if (id === 'overview') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id) || document.getElementById(id === 'used' ? 'indications' : (id === 'indications' ? 'used' : id));
    if (el) {
      const navOffset = window.innerWidth < 640 ? 114 : 126;
      const y = el.getBoundingClientRect().top + window.pageYOffset - navOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full bg-transparent text-[#232126] font-sans antialiased">

      {/* 3. PRODUCT HERO (SPLIT SCREEN 43% / 57%) */}
      <div id="overview" className="w-full bg-transparent grid grid-cols-1 lg:grid-cols-12 min-h-[640px] scroll-mt-24">
        {/* LEFT 43% - Packshot Presentation */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#e9e5df] to-[#f1eee9] p-8 sm:p-14 lg:p-16 flex flex-col items-center justify-center relative min-h-[420px]">
          {(product.images && product.images.length > 0) ? (
            <ProductImageGallery
              images={product.images}
              fallbackImage={product.image || product.packshot_url}
              brandName={product.name}
              className="max-w-[340px]"
            />
          ) : ((product.image || product.packshot_url) && !(product.image || product.packshot_url).includes('therapeutic-') && !(product.image || product.packshot_url).includes('pediaplus')) ? (
            <div className="absolute inset-0 w-full h-full overflow-hidden flex items-center justify-center">
              <img
                src={assetUrl(product.image || product.packshot_url)}
                alt={product.name}
                className="w-full h-full object-contain p-6 lg:p-12 mix-blend-multiply drop-shadow-2xl"
              />
            </div>
          ) : (
            <div className="w-[220px] sm:w-[260px] bg-white border border-[#d4cfc9] rounded-[16px] shadow-lg p-6 flex flex-col items-center relative min-h-[340px]">
              <div className="w-full text-center pb-4 border-b border-[#eeeae6]">
                <span className="text-[10px] tracking-[0.2em] font-bold text-[#5b2a70] uppercase">ONECORE</span>
              </div>
              <div className="my-auto py-8 text-center space-y-2">
                <h3 className="font-serif text-3xl text-[#232126] font-normal tracking-tight">{formatProductName(product.name)}</h3>
                <p className="text-[11px] text-[#5f5862] leading-relaxed max-w-[200px] mx-auto">
                  {product.composition}
                </p>
              </div>
              <div className="w-full pt-3 border-t border-[#eeeae6] text-center">
                <span className="text-[9px] font-mono uppercase tracking-widest text-[#887e8c]">
                  <Link to={listingRoute} className="hover:underline transition-colors">
                    OMNARA
                  </Link>
                  <span> · </span>
                  <Link to={listingRoute} className="hover:underline transition-colors">
                    GENERAL MEDICINE
                  </Link>
                </span>
              </div>
            </div>
          )}
          <div className="absolute bottom-4 left-6 bg-white/90 backdrop-blur-xs px-3 py-1.5 rounded-xs text-[11px] text-[#736d74] border border-[#e5e1dc]">
            General Medicine Formulation
          </div>
        </div>

        {/* RIGHT 57% - Product Information */}
        <div className="lg:col-span-7 p-8 sm:p-14 lg:p-20 flex flex-col justify-center">
          <div className="text-[11px] tracking-[0.2em] uppercase font-bold text-[#5b2a70]">
            <Link to={listingRoute} className="hover:underline transition-colors">
              OMNARA
            </Link>
            <span> · </span>
            <Link to={listingRoute} className="hover:underline transition-colors">
              GENERAL MEDICINE
            </Link>
          </div>
          <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl tracking-tight text-[#232126] font-normal my-4 leading-[0.98]">
            {formatProductName(product.name)}
          </h1>
          <div className="text-base text-[#736c74] mb-6 font-sans">
            {product.composition}
          </div>
          <p className="text-lg sm:text-xl text-[#575159] leading-relaxed max-w-2xl font-sans">
            {product.full_description || product.description}
          </p>
        </div>
      </div>

      {/* 5. STICKY ANCHOR NAVIGATION */}
      <div className="sticky top-[64px] sm:top-[76px] z-30 bg-white/95 backdrop-blur-md border-t border-[#eeeae6] border-b border-[#d9d4cf] px-6 sm:px-12 shadow-2xs">
        <div className="max-w-6xl mx-auto flex gap-6 sm:gap-8 overflow-x-auto py-3 scrollbar-none no-scrollbar">
          <button
            type="button"
            onClick={() => scrollToSection('overview')}
            className={`text-xs uppercase tracking-wider font-semibold py-2 px-1 transition-all whitespace-nowrap cursor-pointer border-b-2 ${
              activeTab === 'overview'
                ? 'border-[#D52B1E] text-[#121212] font-bold'
                : 'border-transparent text-[#514b53] hover:text-[#121212]'
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('mechanism')}
            className={`text-xs uppercase tracking-wider font-semibold py-2 px-1 transition-all whitespace-nowrap cursor-pointer border-b-2 ${
              activeTab === 'mechanism'
                ? 'border-[#D52B1E] text-[#121212] font-bold'
                : 'border-transparent text-[#514b53] hover:text-[#121212]'
            }`}
          >
            Mechanism of Action
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('used')}
            className={`text-xs uppercase tracking-wider font-semibold py-2 px-1 transition-all whitespace-nowrap cursor-pointer border-b-2 ${
              activeTab === 'used'
                ? 'border-[#D52B1E] text-[#121212] font-bold'
                : 'border-transparent text-[#514b53] hover:text-[#121212]'
            }`}
          >
            Therapeutic Role
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('directions')}
            className={`text-xs uppercase tracking-wider font-semibold py-2 px-1 transition-all whitespace-nowrap cursor-pointer border-b-2 ${
              activeTab === 'directions'
                ? 'border-[#D52B1E] text-[#121212] font-bold'
                : 'border-transparent text-[#514b53] hover:text-[#121212]'
            }`}
          >
            Administration & Dosage
          </button>
          {hasPrecautions && (
            <button
              type="button"
              onClick={() => scrollToSection('precautions')}
              className={`text-xs uppercase tracking-wider font-semibold py-2 px-1 transition-all whitespace-nowrap cursor-pointer border-b-2 ${
                activeTab === 'precautions'
                  ? 'border-[#D52B1E] text-[#121212] font-bold'
                  : 'border-transparent text-[#514b53] hover:text-[#121212]'
              }`}
            >
              Safety Profile
            </button>
          )}
        </div>
      </div>

      {/* 6. MECHANISM OF WORK (DARK SECTION) */}
      <section id="mechanism" className="bg-[#232126] text-white py-20 px-6 sm:px-16 scroll-mt-24">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-12 space-y-8">
            <h2 className="font-serif text-4xl sm:text-5xl font-normal leading-tight max-w-3xl">
              How the formula operates in the body.
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] items-start gap-6 max-w-4xl pt-2">
              {mechanismSteps.map((step, idx) => (
                <React.Fragment key={idx}>
                  <div className="border-t border-[#5c5760] pt-6 min-h-[180px]">
                    <div className="font-serif text-3xl text-[#D52B1E]">{step.num}</div>
                    <h3 className="font-serif text-2xl font-normal text-white my-3">{step.title}</h3>
                    <p className="text-sm text-[#cbc6ce] leading-relaxed">{step.desc}</p>
                  </div>
                  {idx < mechanismSteps.length - 1 && (
                    <div className="hidden md:flex items-center justify-center pt-10 text-2xl text-[#7f7683]">
                      →
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. WHEN IS IT USED? (STONE/NEUTRAL SECTION) */}
      <section id="used" className="bg-[#ebe7e1] text-[#232126] py-16 sm:py-20 px-6 sm:px-16 scroll-mt-24">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-3">
            <span className="text-xs uppercase tracking-[0.2em] font-mono text-[#5b2a70] font-bold block">
              Therapeutic Indications
            </span>
          </div>
          <div className="lg:col-span-9 space-y-8">
            <h2 className="font-serif text-4xl sm:text-5xl font-normal leading-tight max-w-3xl">
              When is it used?
            </h2>
            {product.benefits && product.benefits.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                {product.benefits.map((b, idx) => (
                  <div key={idx} className="bg-white/80 backdrop-blur-xs border border-[#d8d3cb] p-6 rounded-2xl shadow-2xs space-y-2">
                    <h3 className="font-serif text-xl font-medium text-[#232126]">{b.title}</h3>
                    <p className="text-sm text-[#4a454d] leading-relaxed">{b.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-base sm:text-lg text-[#333333] leading-relaxed max-w-3xl font-normal">
                {product.usedFor}
              </p>
            )}

          </div>
        </div>
      </section>

      {/* 8. ADMINISTRATION & DOSAGE */}
      <section id="directions" className="bg-white text-[#232126] py-16 sm:py-20 px-6 sm:px-16 scroll-mt-24">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-3" />
          <div className="lg:col-span-9 space-y-8">
            <h2 className="font-serif text-4xl sm:text-5xl font-normal leading-tight max-w-3xl">
              Administration and dosage guidance.
            </h2>

            <div className="max-w-3xl space-y-0">
              {directionSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-[56px_1fr] sm:grid-cols-[72px_1fr] gap-6 py-6 border-t border-[#d9d4cf] last:border-b"
                >
                  <div className="font-serif text-3xl text-[#a58fad]">{step.num}</div>
                  <div>
                    <h3 className="font-serif text-2xl font-normal text-[#232126] mb-2">{step.title}</h3>
                    <p className="text-base text-[#625d64] leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 bg-[#efe9f2] border-l-4 border-[#5b2a70] p-5 text-sm leading-relaxed text-[#514b53] max-w-3xl">
              <strong className="text-[#5b2a70] font-semibold">Important:</strong> Use only as directed by a registered medical practitioner and according to the locally approved product label. Follow prescribing instructions carefully.
            </div>
          </div>
        </div>
      </section>

      {/* 9. PRECAUTIONS */}
      {hasPrecautions && (
        <section id="precautions" className="bg-white text-[#232126] py-20 px-6 sm:px-16 border-t border-[#eeeae6] scroll-mt-24">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
            <div className="lg:col-span-3" />
            <div className="lg:col-span-9 space-y-6">
              <h2 className="font-serif text-4xl sm:text-5xl font-normal leading-tight max-w-3xl">
                Important safety information.
              </h2>
              <p className="text-base text-[#625d64] max-w-3xl mb-8">
                Key safety instructions, clinical precautions, and contraindications.
              </p>

              <div className="max-w-3xl">
                {precautionsAccordions.map((item, idx) => (
                  <details
                    key={idx}
                    className="border-t border-[#d9d4cf] last:border-b group"
                    open={idx === 0}
                  >
                    <summary className="cursor-pointer py-6 flex justify-between items-center font-serif text-xl sm:text-2xl text-[#232126] list-none select-none">
                      <span>{item.title}</span>
                      <span className="font-sans text-2xl text-[#756d77] group-open:hidden">+</span>
                      <span className="font-sans text-2xl text-[#756d77] hidden group-open:block">×</span>
                    </summary>
                    <p className="pb-6 text-base text-[#625d64] leading-relaxed max-w-2xl">
                      {item.content}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Direct Product Action Link */}
      <ProductEndLink product={product} />
    </div>
  );
}
