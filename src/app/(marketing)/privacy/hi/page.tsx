import type { Metadata } from "next";
import Link from "next/link";
import { Band, Card, GlassPanel, SectionHeading } from "@/components/ui";
import { DATA_CONTACT, RETENTION } from "@/components/ConsentNotice";

const title = "गोपनीयता नीति | PineBrook Technologies";
const description =
  "डिजिटल पर्सनल डेटा प्रोटेक्शन अधिनियम, 2023 के अंतर्गत PineBrook Technologies व्यक्तिगत डेटा कैसे एकत्र करती है, उपयोग करती है, रखती है और सुरक्षित रखती है।";
const url = "https://pinebrooktechnologies.com/privacy/hi";
const english = "https://pinebrooktechnologies.com/privacy";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: true, follow: true },
  alternates: { canonical: url, languages: { en: english, hi: url, "x-default": english } },
  openGraph: {
    type: "website",
    url,
    title,
    description,
    locale: "hi_IN",
    images: [{ url: "https://pinebrooktechnologies.com/og-image.jpg", width: 1200, height: 630, alt: "PineBrook गोपनीयता नीति" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://pinebrooktechnologies.com/og-image.jpg"],
  },
};

const h2 = "m-0 font-display text-2xl font-normal tracking-tight text-ink md:text-3xl";
const mail = "font-normal text-link underline underline-offset-2 hover:text-ink";
const retention = RETENTION.replace(" days", " दिन");

export default function PrivacyHindiPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://pinebrooktechnologies.com/" },
        { "@type": "ListItem", position: 2, name: "गोपनीयता नीति", item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: title,
      url,
      description,
      inLanguage: "hi",
    },
  ];

  return (
    <div lang="hi">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Band className="pb-8 pt-36 md:pb-12 md:pt-44">
        <div className="mx-auto max-w-[1000px]">
          <SectionHeading
            as="h1"
            title="गोपनीयता"
            accent="नीति"
            lead={
              <>
                दिसंबर 2026 में अद्यतन ·{" "}
                <Link href="/privacy" hrefLang="en" lang="en" className={mail}>
                  Read in English
                </Link>
              </>
            }
          />
        </div>
      </Band>

      <Band tone="alt" className="py-12 md:py-16">
        <div className="mx-auto max-w-[1000px] space-y-12 text-base text-text md:text-lg">

            <GlassPanel className="md:p-8">
              <div className="mb-3 flex items-center gap-3">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true"></span>
                <h2 className="m-0 font-display text-xl font-bold text-ink md:text-2xl">
                  पूछताछ फ़ॉर्म पर व्यक्तिगत डेटा संग्रह की सूचना
                </h2>
              </div>
              <p className="mb-4 text-xs font-bold tracking-wider text-text-muted">
                डिजिटल पर्सनल डेटा प्रोटेक्शन अधिनियम, 2023 की धारा 5 के अनुसार
              </p>
              <div className="space-y-3 rounded-xl border border-rule bg-field p-5 text-sm leading-relaxed text-ink md:text-base">
                <p className="m-0 font-normal text-ink">
                  इस वेबसाइट पर किसी भी पूछताछ फ़ॉर्म के माध्यम से अपनी जानकारी जमा करने पर:
                </p>
                <p className="m-0 text-text-muted">
                  हम आपका नाम, कंपनी, फ़ोन, ईमेल और स्थान केवल इस पूछताछ का उत्तर देने और कॉल तय करने के लिए एकत्र करते हैं। हम इन्हें {retention} तक रखते हैं, मार्केटिंग के लिए साझा नहीं करते, और आप किसी भी समय सहमति वापस ले सकते हैं। आप अपना डेटा देखने, सुधारने या मिटाने के लिए कह सकते हैं, शिकायत दर्ज कर सकते हैं, या अपनी ओर से कार्य करने के लिए किसी को नामित कर सकते हैं; इसके लिए हमें इस पते पर लिखें:{" "}
                  <a href={`mailto:${DATA_CONTACT}`} className={mail}>
                    {DATA_CONTACT}
                  </a>
                  । आप डेटा संरक्षण बोर्ड ऑफ़ इंडिया में भी शिकायत कर सकते हैं।
                </p>
              </div>
            </GlassPanel>

            <section className="space-y-4">
              <h2 className={h2}>अवलोकन और डेटा फिड्यूशियरी</h2>
              <p className="text-text-muted leading-relaxed">
                पाइनब्रुक टेक्नोलॉजीज़ प्राइवेट लिमिटेड (&quot;पाइनब्रुक&quot; या &quot;हम&quot;) डिजिटल पर्सनल डेटा प्रोटेक्शन अधिनियम, 2023 के अंतर्गत एक डेटा फिड्यूशियरी है। हम व्यक्तिगत डेटा का प्रसंस्करण वैध और पारदर्शी तरीके से तथा केवल इस नीति में बताए गए उद्देश्यों के लिए करते हैं।
              </p>
              <p className="text-text-muted leading-relaxed">
                हमारा पंजीकृत पता: <br />
                <strong className="font-bold text-ink">PineBrook Technologies Pvt. Ltd.</strong><br />
                518, 519 CPL-1 Tower, 43-A, IT Park, Dehradun, Uttarakhand, India, 248001<br />
                ईमेल:{" "}
                <a href={`mailto:${DATA_CONTACT}`} className={mail}>
                  {DATA_CONTACT}
                </a>
              </p>
            </section>

            <section className="space-y-4">
              <h2 className={h2}>हम कौन सा डेटा एकत्र करते हैं</h2>
              <p className="text-text-muted leading-relaxed">
                हम केवल वही व्यक्तिगत डेटा एकत्र करते हैं जो आप पूछताछ भेजते समय, डिस्कवरी कॉल बुक करते समय या हमारी टीम को लिखते समय हमें देते हैं। इसमें शामिल हैं:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-text-muted">
                <li>संपर्क विवरण: पूरा नाम, कार्य ईमेल पता और टेलीफ़ोन नंबर।</li>
                <li>व्यावसायिक विवरण: कंपनी का नाम, पद और शहर या स्थान।</li>
                <li>पूछताछ की सामग्री: परियोजना की आवश्यकताएँ, परिचालन संबंधी समस्याएँ, टीम के आकार की ज़रूरतें और संदेश वाले खाने में आपके द्वारा लिखी गई कोई भी बात।</li>
                <li>DPDPA तत्परता के उत्तर और स्कोर। जब आप तत्परता जाँच पूरी करते हैं, तो आपके उत्तर और संगठन का विवरण साइन इन करने तक आपके ब्राउज़र में रखे जाते हैं, और सात दिन के भीतर साइन इन न करने पर हटा दिए जाते हैं। साइन इन करने के बाद हम इन्हें पाइनब्रुक वर्कस्पेस में आपके खाते में सहेजते हैं और ब्राउज़र से इनकी प्रति हटा देते हैं। साइन इन करने से पहले कुछ भी नहीं भेजा जाता।</li>
                <li>तकनीकी डेटा: हमारे होस्टिंग प्रदाता के सर्वर लॉग में ब्राउज़र का विवरण और IP पता, जिनका उपयोग केवल सुरक्षा निगरानी और साइट की स्थिरता के लिए होता है। यह वेबसाइट पेज व्यू गिनने के लिए Vercel Web Analytics का उपयोग करती है। यह कोई कुकी नहीं लगाता, आपको अन्य वेबसाइटों पर ट्रैक नहीं करता और आपकी कोई प्रोफ़ाइल नहीं बनाता; यह केवल देखा गया पेज, रेफ़रर, देश, डिवाइस और ब्राउज़र दर्ज करता है। यह वेबसाइट कोई विज्ञापन टूल उपयोग नहीं करती।</li>
                <li>मानचित्र: हर पेज के फ़ुटर में हमारा कार्यालय एम्बेडेड Google Maps मानचित्र पर दिखाया गया है। जब यह दिखाई देने लगता है, तो आपका ब्राउज़र इसे Google से लोड करता है; Google को आपका IP पता और ब्राउज़र का विवरण मिलता है और वह Google की गोपनीयता नीति के अंतर्गत अपनी कुकी भी लगा सकता है। हमें इससे कुछ प्राप्त नहीं होता। &quot;Get directions&quot; लिंक भी Google Maps खोलता है।</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className={h2}>प्रसंस्करण का उद्देश्य</h2>
              <p className="text-text-muted leading-relaxed">
                हम आपके व्यक्तिगत डेटा का प्रसंस्करण केवल इन कार्यों के लिए करते हैं:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-text-muted">
                <li>आपकी व्यावसायिक पूछताछ और सलाह संबंधी अनुरोधों का उत्तर देना।</li>
                <li>परिचयात्मक कॉल और डिस्कवरी मूल्यांकन तय करना और आयोजित करना।</li>
                <li>संभावित तकनीकी, GCC और इंजीनियरिंग साझेदारी के दायरे का आकलन करना।</li>
              </ul>
              <p className="text-text-muted leading-relaxed">
                हम आपकी व्यक्तिगत जानकारी बेचते, किराये पर देते या उसका व्यापार नहीं करते, और आपके संपर्क विवरण का उपयोग अनचाहे तृतीय-पक्ष मार्केटिंग के लिए नहीं करते। पूछताछ सीधे पाइनब्रुक की अपनी प्रणालियों में जाती हैं; कोई स्प्रेडशीट, CRM या अन्य तृतीय-पक्ष सेवा उन्हें प्राप्त नहीं करती।
              </p>
            </section>

            <section className="space-y-4">
              <h2 className={h2}>वैध आधार और सहमति</h2>
              <p className="text-text-muted leading-relaxed">
                हम आपकी पूछताछ के डेटा का प्रसंस्करण आपकी सहमति के आधार पर करते हैं, जो आप इस वेबसाइट पर फ़ॉर्म जमा करके देते हैं, जैसा कि DPDPA, 2023 की धारा 6 में प्रावधान है।
              </p>
              <p className="text-text-muted leading-relaxed">
                आप किसी भी समय अपनी सहमति वापस ले सकते हैं। सहमति वापस लेने से उससे पहले किए गए प्रसंस्करण की वैधता प्रभावित नहीं होती। सहमति वापस लेने के लिए हमें इस पते पर ईमेल करें:{" "}
                <a href={`mailto:${DATA_CONTACT}`} className={mail}>
                  {DATA_CONTACT}
                </a>
                ।
              </p>
            </section>

            <section className="space-y-4">
              <h2 className={h2}>डेटा प्रतिधारण</h2>
              <p className="text-text-muted leading-relaxed">
                हम पूछताछ का विवरण जमा करने की तारीख से अधिकतम {retention} तक रखते हैं, जब तक कि कोई व्यावसायिक संबंध, वाणिज्यिक समझौता या कानूनी बाध्यता हमें इसे अधिक समय तक रखने के लिए बाध्य न करे। प्रतिधारण अवधि समाप्त होने या उद्देश्य पूरा होने पर हम डेटा को हटा देते हैं या अनाम बना देते हैं।
              </p>
            </section>

            <section className="space-y-4">
              <h2 className={h2}>सुरक्षा उपाय</h2>
              <p className="text-text-muted leading-relaxed">
                हम व्यक्तिगत डेटा को अनधिकृत पहुँच, परिवर्तन, प्रकटीकरण और आकस्मिक विनाश से सुरक्षित रखते हैं। हमारे नियंत्रणों में ट्रांज़िट में TLS एन्क्रिप्शन, भूमिका-आधारित पहुँच सीमाएँ और सुरक्षित होस्टिंग शामिल हैं।
              </p>
            </section>

            <section className="space-y-4">
              <h2 className={h2}>DPDPA के अंतर्गत आपके अधिकार</h2>
              <p className="text-text-muted leading-relaxed">
                DPDPA, 2023 के अंतर्गत डेटा प्रिंसिपल के रूप में आपके ये अधिकार हैं:
              </p>
              <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 pt-2 md:grid-cols-2">
                <Card as="li">
                  <h3 className="m-0 mb-1 font-bold text-ink">जानकारी प्राप्त करने का अधिकार</h3>
                  <p className="m-0 text-sm text-text-muted">
                    हमारे पास आपके बारे में मौजूद व्यक्तिगत डेटा का सारांश और हम उसका प्रसंस्करण कैसे करते हैं, यह पूछें।
                  </p>
                </Card>
                <Card as="li">
                  <h3 className="m-0 mb-1 font-bold text-ink">सुधार और मिटाने का अधिकार</h3>
                  <p className="m-0 text-sm text-text-muted">
                    गलत या पुराने डेटा को सुधारने, अधूरे डेटा को पूरा करने, या जिस डेटा की हमें अब आवश्यकता नहीं है उसे हटाने के लिए कहें।
                  </p>
                </Card>
                <Card as="li">
                  <h3 className="m-0 mb-1 font-bold text-ink">शिकायत निवारण का अधिकार</h3>
                  <p className="m-0 text-sm text-text-muted">
                    आपके डेटा के संचालन के बारे में कोई प्रश्न या शिकायत हमारे डेटा संरक्षण एवं शिकायत अधिकारी के पास दर्ज करें, या डेटा संरक्षण बोर्ड ऑफ़ इंडिया में शिकायत करें।
                  </p>
                </Card>
                <Card as="li">
                  <h3 className="m-0 mb-1 font-bold text-ink">नामित करने का अधिकार</h3>
                  <p className="m-0 text-sm text-text-muted">
                    यदि आप अक्षम हो जाएँ, तो अपने अधिकारों का प्रयोग करने के लिए किसी व्यक्ति को नामित करें।
                  </p>
                </Card>
              </ul>
            </section>

            <section className="space-y-4 border-t border-rule pt-4">
              <h2 className={h2}>संपर्क और शिकायत निवारण</h2>
              <p className="text-text-muted leading-relaxed">
                प्रश्नों, अधिकार संबंधी अनुरोधों या डेटा संरक्षण शिकायतों के लिए हमारी टीम से संपर्क करें:
              </p>
              <Card>
                <p className="m-0 text-sm md:text-base text-ink leading-relaxed">
                  <strong className="font-bold">डेटा संरक्षण एवं शिकायत अधिकारी</strong><br />
                  PineBrook Technologies Pvt. Ltd.<br />
                  518, 519 CPL-1 Tower, 43-A, IT Park, Dehradun, India, 248001<br />
                  ईमेल:{" "}
                  <a href={`mailto:${DATA_CONTACT}`} className={mail}>
                    {DATA_CONTACT}
                  </a>
                </p>
              </Card>
              <p className="text-text-muted leading-relaxed">
                हम प्रत्येक शिकायत का समाधान उसे प्राप्त होने के 30 दिनों के भीतर करते हैं। यदि आप हमारे उत्तर से संतुष्ट नहीं हैं, या हम समय पर उत्तर नहीं देते, तो आप डेटा संरक्षण बोर्ड ऑफ़ इंडिया में शिकायत कर सकते हैं।
              </p>
            </section>

        </div>
      </Band>
    </div>
  );
}
