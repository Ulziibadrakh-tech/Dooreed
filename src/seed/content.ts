/** Hand-written copy for the new pages, in English and Mongolian. Everything here is editable in the admin panel afterwards. */

export const MN_TITLES: Record<string, string> = {
  'new-music-licensing-tariffs-approved': 'Хөгжмийн бүтээл ашиглуулах шинэ тариф батлагдлаа',
  'patent-specification-translation-and-drafting-why-professional-review-matters': 'Патентын тодорхойлолтын орчуулга, боловсруулалт: мэргэжлийн хяналт яагаад чухал вэ',
  'bear-y-patents-innovative-ideas-for-human-wildlife-coexistence': 'BEAR-Y PATENTS: Хүн ба зэрлэг амьтны зэрэгцэн оршихуйд чиглэсэн шинэлэг санаанууд',
  'wipo-ipom-ip-meister-training-program': 'ДОӨБ ба ОӨГ-ын IP Meister сургалтын хөтөлбөр',
  'using-music-in-business-copyright-and-tariff-considerations': 'Бизнест хөгжим ашиглах нь: зохиогчийн эрх ба тарифын асуудал',
  'should-you-register-your-trademark-yourself-or-hire-an-agent': 'Барааны тэмдгээ өөрөө мэдүүлэх үү, эсвэл мэргэжлийн туслалцаа авах уу?',
  'wipo-mentorship-program-launched-in-mongolia': 'ДОӨБ-ын менторын хөтөлбөр Монголд эхэллээ',
  'notice-on-the-naadam-holiday-period': 'Наадмын баярын амралтын үеийн мэдэгдэл',
  'a-century-a-hundred-designs-one-from-mongolia': 'Нэг зуун жил. Зуун загвар. Нэг нь Монголоос.',
  'china-bad-faith-trademarks': 'Хятад: Муу санаатай барааны тэмдэг – тодорхойлолт, шалтгаан, хамгаалах арга',
  'mongolia-approves-certification-mark-for-geographical-indications': 'Газар зүйн заалтын баталгаат тэмдгийг баталлаа',
  'inta-annual-meeting-2026-inspiring-days-uniting-the-intellectual-property-community': 'INTA-гийн 2026 оны ээлжит хурал: оюуны өмчийн хамт олныг нэгтгэсэн өдрүүд',
  'ip-meister-program-bridging-innovation-and-commercialization': 'IP Meister хөтөлбөр – инноваци ба арилжаалалтыг холбох нь',
  'ip-talk-with-duurenjargal': 'Дүүрэнжаргалтай оюуны өмчийн тухай ярилцлага',
  'trademark-registration-guideline': 'Барааны тэмдэг бүртгүүлэх заавар',
  'advanced-international-certificate-course-on-intellectual-property-asset-management': 'Оюуны өмчийн хөрөнгийн менежментийн олон улсын ахисан түвшний сертификат сургалт',
  'tsagaan-sar-holiday-notice': 'Цагаан сарын баярын амралтын мэдэгдэл',
  'japan-to-revise-its-copyright-act-to-grant-royalties-to-singers-and-record-companies-for-music-use':
    'Япон Улс дуучид болон дуу бичлэгийн компаниудад нөхөн төлбөр олгох зохиогчийн эрхийн хуулийн өөрчлөлт хийнэ',
  'important-notice-temporary-delay-in-issuance-of-filing-receipts': 'Мэдүүлгийн баримт олгоход түр саатал гарсан тухай',
  'choosing-a-brand-name-why-geographical-names-carry-risks': 'Газар нутгийн нэрээр брэнд нэр сонгох нь яагаад эрсдэлтэй вэ',
  'new-edition-of-the-nice-class-2026': 'Ниццийн ангиллын 2026 оны шинэ хэвлэл',
  'mongolian-artists-can-generate-income-from-international-streaming-platforms': 'Монголын уран бүтээлчид олон улсын стриминг платформоос орлого олох боломж',
  'mongolia-implements-wipo-ipas-and-wipo-publish-systems': 'Монгол Улсад WIPO IPAS, WIPO Publish системийг нэвтрүүллээ',
  'drawing-logos-from-memory': 'Логог санах ойгоороо зурах туршилт',
}

/** Clean page headings (H1) for the service pages; the old ones were in mixed capitals. */
export const PAGE_HEADINGS: Record<string, { heading: string; eyebrow: string }> = {
  'trademark-mongolia': { eyebrow: 'Trademarks', heading: 'Trademark registration, protection and enforcement in Mongolia' },
  'trademark-services-mongolia': { eyebrow: 'Trademarks', heading: 'Trademark search and clearance in Mongolia' },
  'patent-utility-model-mongolia': { eyebrow: 'Patents', heading: 'Patent and utility model services in Mongolia' },
  'invention-patent-mongolia': { eyebrow: 'Patents', heading: 'Invention patent protection in Mongolia' },
  'utility-model-mongolia': { eyebrow: 'Patents', heading: 'Utility model registration in Mongolia' },
  'industrial-design-mongolia': { eyebrow: 'Industrial designs', heading: 'Industrial design protection in Mongolia' },
  'ip-strategy-mongolia': { eyebrow: 'Advisory', heading: 'IP strategy, advisory and training' },
  'ip-services-mongolia': { eyebrow: 'Services', heading: 'Intellectual property services in Mongolia' },
  'about-dooreed': { eyebrow: 'About the firm', heading: 'A specialised intellectual property firm in Mongolia' },
}

export const CATEGORIES = [
  { slug: 'ip-insights-guides', en: 'Insights & guides', mn: 'Зөвлөмж, гарын авлага' },
  { slug: 'ip-news-events', en: 'News & events', mn: 'Мэдээ, арга хэмжээ' },
  { slug: 'ip-updates-regulations', en: 'Laws & regulations', mn: 'Хууль, эрх зүйн шинэчлэл' },
  { slug: 'ip-cases-developments', en: 'Cases & developments', mn: 'Хэрэг, маргаан' },
]

export const PRACTICE = [
  { href: '/trademark-mongolia/', en: ['Trademarks', 'Clearance, filing, prosecution, oppositions, renewals and enforcement, nationally and under the Madrid System.'], mn: ['Барааны тэмдэг', 'Урьдчилсан хайлт, мэдүүлэг, бүртгэл, татгалзлын хариу, сунгалт болон эрх хамгаалал.'] },
  { href: '/trademark-services-mongolia/', en: ['Trademark search', 'Registrability and conflict searches with a clear written opinion before you file.'], mn: ['Барааны тэмдгийн хайлт', 'Мэдүүлэхээс өмнө бүртгэх боломж, давхцлын хайлт ба бичгээр дүгнэлт.'] },
  { href: '/invention-patent-mongolia/', en: ['Patents', 'Drafting, translation, PCT national phase entry and prosecution before the IP Office of Mongolia.'], mn: ['Патент', 'Тодорхойлолт боловсруулах, орчуулах, PCT үндэсний үе шат, шинжээчийн шатны ажиллагаа.'] },
  { href: '/utility-model-mongolia/', en: ['Utility models', 'Faster protection for technical improvements, from assessment to registration.'], mn: ['Ашигтай загвар', 'Техникийн шийдлийг хурдан хугацаанд хамгаалах үнэлгээ, мэдүүлэг, бүртгэл.'] },
  { href: '/industrial-design-mongolia/', en: ['Industrial designs', 'Protection of the appearance of products, including filings under the Hague System.'], mn: ['Бүтээгдэхүүний загвар', 'Бүтээгдэхүүний гадаад төрх, хэлбэрийг хамгаалах, Гаагийн системээр мэдүүлэх.'] },
  { href: '/ip-strategy-mongolia/', en: ['Strategy & training', 'Portfolio strategy, audits, due diligence and tailored training for teams and creators.'], mn: ['Стратеги, сургалт', 'Оюуны өмчийн стратеги, аудит, хууль зүйн шалгалт ба байгууллагад зориулсан сургалт.'] },
]

export const NAV = {
  en: [
    ['Services', '/ip-services-mongolia/'],
    ['Trademarks', '/trademark-mongolia/'],
    ['Patents', '/patent-utility-model-mongolia/'],
    ['Designs', '/industrial-design-mongolia/'],
    ['Insights', '/ip-news-insights/'],
    ['About', '/about-dooreed/'],
    ['Contact', '/contact/'],
  ],
  mn: [
    ['Үйлчилгээ', '/ip-services-mongolia/'],
    ['Барааны тэмдэг', '/trademark-mongolia/'],
    ['Патент', '/patent-utility-model-mongolia/'],
    ['Загвар', '/industrial-design-mongolia/'],
    ['Нийтлэл', '/ip-news-insights/'],
    ['Бидний тухай', '/about-dooreed/'],
    ['Холбоо барих', '/contact/'],
  ],
}
