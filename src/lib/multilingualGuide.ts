import {
  formatMoney,
  type CurrencyCode,
  type ProtectionCalculation,
} from "./insuranceData";

export type GuideLanguageCode =
  | "en"
  | "hi"
  | "hinglish"
  | "mr"
  | "ta"
  | "bn"
  | "es"
  | "fr";

export interface LanguageOption {
  code: GuideLanguageCode;
  label: string;
  nativeLabel: string;
  speechLang: string;
  badge: string;
}

export const GUIDE_LANGUAGES: LanguageOption[] = [
  {
    code: "en",
    label: "English",
    nativeLabel: "English",
    speechLang: "en-US",
    badge: "Global",
  },
  {
    code: "hi",
    label: "Hindi",
    nativeLabel: "हिन्दी",
    speechLang: "hi-IN",
    badge: "India",
  },
  {
    code: "hinglish",
    label: "Hinglish",
    nativeLabel: "Hinglish (Gen-Z)",
    speechLang: "en-IN",
    badge: "Conversational",
  },
  {
    code: "mr",
    label: "Marathi",
    nativeLabel: "मराठी",
    speechLang: "mr-IN",
    badge: "India",
  },
  {
    code: "ta",
    label: "Tamil",
    nativeLabel: "தமிழ்",
    speechLang: "ta-IN",
    badge: "India",
  },
  {
    code: "bn",
    label: "Bengali",
    nativeLabel: "বাংলা",
    speechLang: "bn-IN",
    badge: "India",
  },
  {
    code: "es",
    label: "Spanish",
    nativeLabel: "Español",
    speechLang: "es-ES",
    badge: "Global",
  },
  {
    code: "fr",
    label: "French",
    nativeLabel: "Français",
    speechLang: "fr-FR",
    badge: "Global",
  },
];

export interface GuideSection {
  id: string;
  stepLabel: string;
  title: string;
  persuasiveHook: string;
  explanation: string;
  keyNumberLabel: string;
  keyNumberValue: string;
}

export interface LocalizedGuideContent {
  headline: string;
  subheadline: string;
  listenAllLabel: string;
  stopSpeakingLabel: string;
  speakCardLabel: string;
  ctaTitle: string;
  ctaButton: string;
  sections: GuideSection[];
}

export function buildMultilingualGuide(params: {
  lang: GuideLanguageCode;
  currency: CurrencyCode;
  age: number;
  monthlyIncome: number;
  dependentsSupport: number;
  totalDebt: number;
  calculation: ProtectionCalculation;
}): LocalizedGuideContent {
  const {
    lang,
    currency,
    age,
    dependentsSupport,
    totalDebt,
    calculation,
  } = params;

  const monthly = formatMoney(calculation.finalMonthlyTotal, currency);
  const cover = formatMoney(calculation.recommendedCover, currency);
  const baseNow = formatMoney(calculation.baseMonthlyPremium, currency);
  const costLater = formatMoney(calculation.rateLock10YrCost, currency);
  const debtStr = formatMoney(totalDebt, currency);
  const supportStr = formatMoney(dependentsSupport, currency);
  const savingsPct = `${calculation.lifetimeSavingsPercent}%`;

  switch (lang) {
    case "hi":
      return {
        headline: "आपकी अपनी भाषा में पूरी समझ — बिना किसी दबाव के",
        subheadline:
          "जानिए कि सिर्फ़ कॉफ़ी के खर्च में लाइफ प्रोटेक्शन और स्मार्ट इन्वेस्टमेंट साथ कैसे काम करते हैं।",
        listenAllLabel: "पूरा गाइड सुनें",
        stopSpeakingLabel: "रोकें",
        speakCardLabel: "सुनें",
        ctaTitle: "तैयार हैं? अपनी भाषा में देखा गया प्लान सेव करें",
        ctaButton: "Google Vault में सेव करें",
        sections: [
          {
            id: "why-20s",
            stepLabel: "1. अभी क्यों ज़रूरी है?",
            title: `${age} की उम्र में रेट लॉक करने का जादू`,
            persuasiveHook: `आज शुरू करने पर आप लगभग ${savingsPct} पैसे बचाते हैं।`,
            explanation: `अभी आपकी उम्र ${age} साल है, इसलिए ${cover} की सुरक्षा सिर्फ़ ${baseNow} प्रति माह में मिल जाती है। अगर आप ${age + 10} साल की उम्र तक इंतज़ार करेंगे, तो यही सुरक्षा ${costLater} प्रति माह की पड़ेगी। एक बार लॉक करने पर आपकी कीमत पूरी अवधि के लिए नहीं बढ़ती।`,
            keyNumberLabel: "आजीवन बचत",
            keyNumberValue: savingsPct,
          },
          {
            id: "family-debt",
            stepLabel: "2. परिवार और लोन की सुरक्षा",
            title: "आपकी मेहनत पर कोई बोझ न आए",
            persuasiveHook: "माता-पिता और को-साइनर को कर्ज से आज़ाद रखें।",
            explanation: `अगर आपके पास ${debtStr} का लोन है या आप परिवार को हर महीने ${supportStr} की मदद भेजते हैं, तो आपकी कमाई रुकने पर यह पूरा बोझ परिवार पर आ सकता है। यह शील्ड तुरंत कर्ज चुकाती है और परिवार की हर महीने की ज़रूरत सुरक्षित रखती है।`,
            keyNumberLabel: "सुरक्षा कवर",
            keyNumberValue: cover,
          },
          {
            id: "invest-vs-insure",
            stepLabel: "3. इन्वेस्टमेंट बनाम इंश्योरेंस",
            title: "इंश्योरेंस और इन्वेस्टमेंट को अलग रखें",
            persuasiveHook: "सस्ता टर्म कवर + अपना म्यूचुअल फंड या इंडेक्स फंड हमेशा जीतता है।",
            explanation: `मनी-बैक पॉलिसियों में 8 से 10 गुना ज़्यादा पैसा फँसता है और रिटर्न कम मिलता है। इसके बजाय, सिर्फ़ ${monthly} प्रति माह में प्योर प्रोटेक्शन लें और बाकी बचा पैसा SIP, ETF या अपने लक्ष्यों में इन्वेस्ट करें। इससे सुरक्षा भी पूरी और वेल्थ भी तेज़ बढ़ती है।`,
            keyNumberLabel: "मासिक खर्च",
            keyNumberValue: `${monthly}/माह`,
          },
          {
            id: "living-trust",
            stepLabel: "4. जीते-जी फ़ायदा और भरोसा",
            title: "सिर्फ़ मृत्यु के बाद नहीं, ज़िंदा रहते भी काम आए",
            persuasiveHook: "बीमारी में इनकम बैकअप और 48 घंटे में पारदर्शी क्लेम।",
            explanation: `अगर चोट या बीमारी से काम रुक जाए, तो Income Pause Shield आपकी 75% इनकम देता है। और क्लेम के समय 2 साल के ईमानदारी नियम व डिजिटल नॉमिनी वॉल्ट की वजह से परिवार को 48 घंटे में तुरंत सहायता मिल जाती है।`,
            keyNumberLabel: "क्लेम स्पीड",
            keyNumberValue: "48 घंटे",
          },
        ],
      };

    case "hinglish":
      return {
        headline: "Simple Hinglish mein samjho — zero boring jargon",
        subheadline:
          "Kyun smart young log pure protection + investing ko alag rakhte hain, aur yeh aapke liye kaise kaam karta hai.",
        listenAllLabel: "Full Story Suno",
        stopSpeakingLabel: "Stop Karo",
        speakCardLabel: "Suno",
        ctaTitle: "Clear lag raha hai? Apna plan Google Vault mein lock karo",
        ctaButton: "Google Vault Mein Save Karo",
        sections: [
          {
            id: "why-20s",
            stepLabel: "1. Abhi Kyun?",
            title: `Age ${age} pe rate lock karna ek cheat code hai`,
            persuasiveHook: `Aaj lock karne se aap ~${savingsPct} lifetime cost bachate ho.`,
            explanation: `Age ${age} pe ${cover} ka cover sirf ${baseNow}/month mein mil jata hai. Agar aap 10 saal wait karke age ${age + 10} pe loge, toh same cover ${costLater}/month ka padega. Ek baar lock ho gaya, toh price kabhi nahi badhega—chahe future mein health change ho jaye.`,
            keyNumberLabel: "Lifetime Bachat",
            keyNumberValue: savingsPct,
          },
          {
            id: "family-debt",
            stepLabel: "2. Family & Loans",
            title: "Aapke loans ya parents pe kabhi tension na aaye",
            persuasiveHook: "Education loan, car loan aur ghar ka kharch 100% safe.",
            explanation: `Agar aapka ${debtStr} loan hai ya aap ghar pe ${supportStr}/month bhejte ho, toh income rukne par family ko struggle nahi karna padega. Yeh cover seedha loans clear karta hai aur parents ke liye 5 saal ka cushion banata hai.`,
            keyNumberLabel: "Total Shield",
            keyNumberValue: cover,
          },
          {
            id: "invest-vs-insure",
            stepLabel: "3. Invest vs Insure",
            title: "Insurance ko investment ke saath kabhi mix mat karo",
            persuasiveHook: "Coffee-price term shield + apni SIP/ETF strategy best combo hai.",
            explanation: `Traditional money-back plans 8–10x mehenge hote hain aur sirf 4–5% return dete hain. Smart rule simple hai: sirf ${monthly}/month mein massive ${cover} cover lo, aur baaki saara paisa high-growth mutual funds ya index funds mein invest karo!`,
            keyNumberLabel: "Monthly Cost",
            keyNumberValue: `${monthly}/mo`,
          },
          {
            id: "living-trust",
            stepLabel: "4. Zinda Rehte Value",
            title: "Sirf death ke baad nahi, aaj ki life ke liye bhi backup",
            persuasiveHook: "Freelance/salary rukne pe Income Pause Shield + 48-hr claim.",
            explanation: `Agar injury ya burnout se 2–6 mahine kaam ruk jaye, toh Income Pause Shield aapka rent aur EMI sambhalta hai. Plus Google Vault mein Trusted Circle add karne se family ko 48 hours mein fast claim support milta hai—zero hidden fine print.`,
            keyNumberLabel: "Claim Track",
            keyNumberValue: "48 Hours",
          },
        ],
      };

    case "mr":
      return {
        headline: "तुमच्या स्वतःच्या मराठी भाषेत सोपी आणि स्पष्ट माहिती",
        subheadline:
          "तरुण वयात संरक्षण आणि गुंतवणूक वेगळी ठेवल्याने तुमचे भविष्य आणि कुटुंब कसे सुरक्षित राहते ते पहा.",
        listenAllLabel: "संपूर्ण माहिती ऐका",
        stopSpeakingLabel: "थांबवा",
        speakCardLabel: "ऐका",
        ctaTitle: "सर्व काही स्पष्ट झाले? तुमचा प्लॅन सेव्ह करा",
        ctaButton: "Google Vault मध्ये सेव्ह करा",
        sections: [
          {
            id: "why-20s",
            stepLabel: "1. आताच का?",
            title: `वयाच्या ${age} व्या वर्षी कमी दर लॉक करा`,
            persuasiveHook: `आज सुरू केल्यास तुम्ही सुमारे ${savingsPct} खर्च वाचवता.`,
            explanation: `आज वय ${age} असताना ${cover} चे संरक्षण फक्त ${baseNow} प्रति महिना मिळते. जर तुम्ही वय ${age + 10} पर्यंत थांबलात तर तेच संरक्षण ${costLater} प्रति महिना होईल.`,
            keyNumberLabel: "एकूण बचत",
            keyNumberValue: savingsPct,
          },
          {
            id: "family-debt",
            stepLabel: "2. कुटुंब आणि कर्ज",
            title: "आई-वडिलांवर कर्जाचा बोजा येऊ देऊ नका",
            persuasiveHook: "तुमचे कर्ज आणि घरखर्च पूर्णपणे सुरक्षित राहतो.",
            explanation: `जर तुमच्यावर ${debtStr} कर्ज असेल किंवा तुम्ही घरी ${supportStr} प्रति महिना देत असाल, तर हे संरक्षण कुटुंबाला तात्काळ आर्थिक आधार देते.`,
            keyNumberLabel: "संरक्षण कवच",
            keyNumberValue: cover,
          },
          {
            id: "invest-vs-insure",
            stepLabel: "3. गुंतवणूक नियम",
            title: "विमा आणि गुंतवणूक नेहमी वेगळी ठेवा",
            persuasiveHook: "स्वस्त टर्म प्लॅन + स्वतःची SIP गुंतवणूक सर्वात फायदेशीर ठरते.",
            explanation: `मनी-बॅक प्लॅनमध्ये मोठी रक्कम अडकते. त्यापेक्षा फक्त ${monthly} प्रति महिना मध्ये विमा घ्या आणि उरलेले पैसे म्युच्युअल फंड किंवा तुमच्या ध्येयांमध्ये गुंतवा.`,
            keyNumberLabel: "मासिक खर्च",
            keyNumberValue: `${monthly}/महिना`,
          },
          {
            id: "living-trust",
            stepLabel: "4. जिवंतपणी लाभ",
            title: "फक्त मृत्यूनंतर नाही, आजच्या आयुष्यासाठीही मदत",
            persuasiveHook: "आजारीपणात पगार सुरक्षा आणि 48 तासांत पारदर्शक क्लेम.",
            explanation: `आजारीपणामुळे काम थांबल्यास Income Pause Shield तुमचा मासिक खर्च सांभाळतो आणि डिजिटल नॉमिनीमुळे कुटुंबाला 48 तासांत मदत मिळते.`,
            keyNumberLabel: "क्लेम गती",
            keyNumberValue: "48 तास",
          },
        ],
      };

    case "ta":
      return {
        headline: "உங்கள் தமிழ் மொழியில் தெளிவான விளக்கம்",
        subheadline:
          "இளம் வயதில் காப்பீடும் முதலீடும் எப்படி உங்கள் குடும்பத்தையும் கனவுகளையும் பாதுகாக்கும் என்பதைப் பாருங்கள்.",
        listenAllLabel: "முழு விளக்கத்தைக் கேளுங்கள்",
        stopSpeakingLabel: "நிறுத்து",
        speakCardLabel: "கேளுங்கள்",
        ctaTitle: "தயாரா? உங்கள் திட்டத்தை Google Vault-ல் சேமிக்கவும்",
        ctaButton: "Google Vault-ல் சேமி",
        sections: [
          {
            id: "why-20s",
            stepLabel: "1. இப்போது ஏன்?",
            title: `${age} வயதில் குறைந்த கட்டணத்தை உறுதி செய்யுங்கள்`,
            persuasiveHook: `இன்று தொடங்கினால் சுமார் ${savingsPct} செலவை மிச்சப்படுத்தலாம்.`,
            explanation: `உங்கள் ${age} வயதில் ${cover} பாதுகாப்பு மாதம் ${baseNow} மட்டுமே. 10 ஆண்டுகள் கழித்து ${age + 10} வயதில் எடுத்தால் மாதம் ${costLater} ஆகும்.`,
            keyNumberLabel: "ஆயுள் சேமிப்பு",
            keyNumberValue: savingsPct,
          },
          {
            id: "family-debt",
            stepLabel: "2. குடும்ப பாதுகாப்பு",
            title: "பெற்றோர் மீது கடன் சுமை விழாமல் தடுங்கள்",
            persuasiveHook: "கல்விக் கடன் மற்றும் குடும்ப ஆதரவு 100% பாதுகாக்கப்படும்.",
            explanation: `${debtStr} கடன் அல்லது மாதம் ${supportStr} குடும்ப உதவி இருந்தால், உங்கள் வருமானம் நின்றாலும் குடும்பத்திற்கு எந்த சிரமமும் வராது.`,
            keyNumberLabel: "மொத்த கவர்",
            keyNumberValue: cover,
          },
          {
            id: "invest-vs-insure",
            stepLabel: "3. முதலீடு vs காப்பீடு",
            title: "காப்பீட்டையும் முதலீட்டையும் தனித்தனியாக வையுங்கள்",
            persuasiveHook: "குறைந்த கட்டண பாதுகாப்பு + உங்கள் சொந்த முதலீடே சிறந்தது.",
            explanation: `மணி-பேக் பாலிசிகள் 8–10 மடங்கு அதிக கட்டணம் வசூலிக்கும். மாதம் ${monthly} மட்டும் செலுத்தி பாதுகாப்பு பெற்று, மீதிப் பணத்தை முதலீடு செய்யுங்கள்.`,
            keyNumberLabel: "மாத கட்டணம்",
            keyNumberValue: `${monthly}/மாதம்`,
          },
          {
            id: "living-trust",
            stepLabel: "4. வாழும் போதே பயன்",
            title: "உயிருடன் இருக்கும் போதே பயன்படும் பாதுகாப்பு",
            persuasiveHook: "உடல்நலக் குறைவில் வருமான பாதுகாப்பு மற்றும் 48 மணி நேர க்ளெய்ம்.",
            explanation: `வேலை செய்ய முடியாத நிலையில் Income Pause Shield உங்கள் வாடகை மற்றும் EMI-ஐ கவனிக்கும். டிஜிட்டல் நாமினி வசதியால் 48 மணி நேரத்தில் உதவி கிடைக்கும்.`,
            keyNumberLabel: "க்ளெய்ம் வேகம்",
            keyNumberValue: "48 மணி",
          },
        ],
      };

    case "bn":
      return {
        headline: "আপনার নিজের বাংলা ভাষায় সহজ ও পরিষ্কার ব্যাখ্যা",
        subheadline:
          "কম বয়সে স্মার্ট সুরক্ষা এবং বিনিয়োগ আলাদা রাখলে কীভাবে আপনার ভবিষ্যৎ সুরক্ষিত হয় তা জানুন।",
        listenAllLabel: "পুরো গাইড শুনুন",
        stopSpeakingLabel: "থামান",
        speakCardLabel: "শুনুন",
        ctaTitle: "সব বুঝতে পেরেছেন? আপনার প্ল্যান সেভ করুন",
        ctaButton: "Google Vault-এ সেভ করুন",
        sections: [
          {
            id: "why-20s",
            stepLabel: "1. এখনই কেন?",
            title: `${age} বছর বয়সে কম প্রিমিয়াম লক করুন`,
            persuasiveHook: `আজ শুরু করলে প্রায় ${savingsPct} খরচ বাঁচাতে পারবেন।`,
            explanation: `আপনার বয়স ${age} হওয়ায় ${cover} কভারের খরচ মাত্র ${baseNow}/মাস। ১০ বছর পর ${age + 10} বয়সে নিলে খরচ হবে ${costLater}/মাস।`,
            keyNumberLabel: "মোট সাশ্রয়",
            keyNumberValue: savingsPct,
          },
          {
            id: "family-debt",
            stepLabel: "2. পরিবার ও ঋণ সুরক্ষা",
            title: "পরিবারের ওপর কোনো ঋণের চাপ আসতে দেবেন না",
            persuasiveHook: "আপনার ঋণ এবং পরিবারের মাসিক সহায়তা সুরক্ষিত থাকবে।",
            explanation: `যদি ${debtStr} ঋণ থাকে বা পরিবারকে মাসে ${supportStr} সাহায্য করেন, এই সুরক্ষা পরিবারকে সম্পূর্ণ নিশ্চিন্ত রাখে।`,
            keyNumberLabel: "সুরক্ষা কভার",
            keyNumberValue: cover,
          },
          {
            id: "invest-vs-insure",
            stepLabel: "3. বিনিয়োগ বনাম বীমা",
            title: "বীমা এবং বিনিয়োগ সবসময় আলাদা রাখুন",
            persuasiveHook: "সাশ্রয়ী টার্ম কভার + আপনার নিজের SIP বা ফান্ড সবচেয়ে ভালো কাজ করে।",
            explanation: `মানি-ব্যাক পলিসিতে টাকা আটকে থাকে। মাত্র ${monthly}/মাসে বড় সুরক্ষা নিন এবং বাকি টাকা নিজের লক্ষ্যে বিনিয়োগ করুন।`,
            keyNumberLabel: "মাসিক খরচ",
            keyNumberValue: `${monthly}/মাস`,
          },
          {
            id: "living-trust",
            stepLabel: "4. জীবিত অবস্থায় সুবিধা",
            title: "শুধু মৃত্যুর পর নয়, বেঁচে থাকতেও কাজে আসে",
            persuasiveHook: "অসুস্থতায় ইনকাম ব্যাকআপ এবং ৪৮ ঘণ্টায় স্বচ্ছ ক্লেইম।",
            explanation: `অসুস্থতার কারণে কাজ বন্ধ থাকলে Income Pause Shield আপনার খরচ সামলাবে, আর ডিজিটাল নমিনি ভল্ট ৪৮ ঘণ্টায় ক্লেইম সহজ করবে।`,
            keyNumberLabel: "ক্লেইম সময়",
            keyNumberValue: "48 ঘণ্টা",
          },
        ],
      };

    case "es":
      return {
        headline: "Explicado en español claro — sin letra pequeña ni presión",
        subheadline:
          "Descubre por qué separar protección pura e inversión inteligente es la jugada financiera más lista en tus 20s.",
        listenAllLabel: "Escuchar guía completa",
        stopSpeakingLabel: "Detener",
        speakCardLabel: "Escuchar",
        ctaTitle: "¿Todo claro? Guarda tu plan personalizado",
        ctaButton: "Guardar en Google Vault",
        sections: [
          {
            id: "why-20s",
            stepLabel: "1. ¿Por qué ahora?",
            title: `Fija tu tarifa joven a los ${age} años`,
            persuasiveHook: `Empezar hoy te ahorra aproximadamente un ${savingsPct}.`,
            explanation: `A los ${age} años, una cobertura de ${cover} cuesta solo ${baseNow}/mes. Esperar hasta los ${age + 10} años sube el costo a ${costLater}/mes. Al fijarlo hoy, el precio base queda congelado.`,
            keyNumberLabel: "Ahorro estimado",
            keyNumberValue: savingsPct,
          },
          {
            id: "family-debt",
            stepLabel: "2. Familia y Deudas",
            title: "Protege a tus padres y avales de tus préstamos",
            persuasiveHook: "Que tus deudas estudiantiles o auto nunca pasen a otros.",
            explanation: `Si tienes ${debtStr} en préstamos o envías ${supportStr}/mes a tu familia, este escudo liquida deudas y crea un colchón de 5 años para quienes confían en ti.`,
            keyNumberLabel: "Escudo Total",
            keyNumberValue: cover,
          },
          {
            id: "invest-vs-insure",
            stepLabel: "3. Invertir vs Asegurar",
            title: "Nunca mezcles seguro con inversión cara",
            persuasiveHook: "Protección económica + fondos indexados propios siempre gana.",
            explanation: `Los seguros con ahorro cuestan 8–10x más. Paga solo ${monthly}/mes por ${cover} de protección pura e invierte el resto directamente en tus metas o ETFs.`,
            keyNumberLabel: "Costo mensual",
            keyNumberValue: `${monthly}/mes`,
          },
          {
            id: "living-trust",
            stepLabel: "4. Valor en Vida",
            title: "Útil mientras estás vivo y trabajando",
            persuasiveHook: "Respaldo de ingresos por lesión y liquidez en 48 horas.",
            explanation: `Si una lesión frena tu trabajo freelance o salario, Income Pause Shield cubre hasta el 75% de tu ingreso mensual, con proceso digital transparente en 48 horas.`,
            keyNumberLabel: "Velocidad",
            keyNumberValue: "48 horas",
          },
        ],
      };

    case "fr":
      return {
        headline: "Expliqué simplement en français — zéro jargon",
        subheadline:
          "Comprenez comment protéger vos revenus dès la vingtaine tout en investissant librement votre épargne.",
        listenAllLabel: "Écouter le guide complet",
        stopSpeakingLabel: "Arrêter",
        speakCardLabel: "Écouter",
        ctaTitle: "Prêt ? Sauvegardez votre plan dans Google Vault",
        ctaButton: "Enregistrer dans Vault",
        sections: [
          {
            id: "why-20s",
            stepLabel: "1. Pourquoi maintenant ?",
            title: `Bloquez votre tarif jeune à ${age} ans`,
            persuasiveHook: `Vous économisez environ ${savingsPct} sur la durée totale.`,
            explanation: `À ${age} ans, une protection de ${cover} coûte seulement ${baseNow}/mois. Attendre ${age + 10} ans fait grimper le tarif à ${costLater}/mois.`,
            keyNumberLabel: "Économie",
            keyNumberValue: savingsPct,
          },
          {
            id: "family-debt",
            stepLabel: "2. Proches & Prêts",
            title: "Protégez vos parents et vos co-emprunteurs",
            persuasiveHook: "Zéro dette transférée à votre entourage.",
            explanation: `Avec ${debtStr} d'emprunts ou ${supportStr}/mois d'aide familiale, cette couverture efface vos dettes et sécurise vos proches.`,
            keyNumberLabel: "Couverture",
            keyNumberValue: cover,
          },
          {
            id: "invest-vs-insure",
            stepLabel: "3. Investir vs Assurer",
            title: "Séparez protection et investissement",
            persuasiveHook: "Une protection légère + vos propres ETF battent les contrats mixtes.",
            explanation: `Ne bloquez pas votre argent dans des contrats coûteux. Payez ${monthly}/mois pour ${cover} de protection et investissez le reste librement.`,
            keyNumberLabel: "Tarif mensuel",
            keyNumberValue: `${monthly}/mois`,
          },
          {
            id: "living-trust",
            stepLabel: "4. Utile de votre vivant",
            title: "Une aide réelle pendant votre vie active",
            persuasiveHook: "Maintien de revenu et versement d'urgence en 48 heures.",
            explanation: `En cas d'arrêt médical, Income Pause Shield protège vos loyers, et vos bénéficiaires accèdent à un suivi transparent sous 48 heures.`,
            keyNumberLabel: "Délai",
            keyNumberValue: "48 heures",
          },
        ],
      };

    case "en":
    default:
      return {
        headline: "Every step explained simply—in plain, honest English",
        subheadline:
          "See why smart young adults separate lean protection from investing, and how this works for your life right now.",
        listenAllLabel: "Listen to Full Guide",
        stopSpeakingLabel: "Stop Audio",
        speakCardLabel: "Listen",
        ctaTitle: "Makes sense? Lock your personalized plan in Google Vault",
        ctaButton: "Save to Google Vault",
        sections: [
          {
            id: "why-20s",
            stepLabel: "1. Why Lock In Now?",
            title: `Locking your health rate at age ${age} saves big`,
            persuasiveHook: `Starting today saves you ~${savingsPct} compared to waiting 10 years.`,
            explanation: `At age ${age}, locking ${cover} in protection costs about ${baseNow}/month. If you wait until age ${age + 10}, the exact same shield jumps to ${costLater}/month. Once locked, your base price stays frozen even if your health changes later.`,
            keyNumberLabel: "Rate-Lock Savings",
            keyNumberValue: savingsPct,
          },
          {
            id: "family-debt",
            stepLabel: "2. Family & Loans",
            title: "Never leave co-signers or parents holding your debt",
            persuasiveHook: "Your student loans, car loans, and family support stay 100% shielded.",
            explanation: `If you carry ${debtStr} in debt or send ${supportStr}/month home, losing your paycheck would hit the people you love hardest. This plan ring-fences debt payoff first and builds a 5-year cushion for family support.`,
            keyNumberLabel: "Total Protection",
            keyNumberValue: cover,
          },
          {
            id: "invest-vs-insure",
            stepLabel: "3. Invest vs. Insure",
            title: "Why you should NEVER mix insurance and investing",
            persuasiveHook: "Lean term protection + your own index funds beats 'money-back' plans every time.",
            explanation: `Bundled money-back policies charge 8–10x more and trap your cash in ~4–5% returns. Instead, pay just ${monthly}/month for ${cover} of pure protection, and invest all your leftover savings into mutual funds, ETFs, or your own career goals.`,
            keyNumberLabel: "Monthly Price",
            keyNumberValue: `${monthly}/mo`,
          },
          {
            id: "living-trust",
            stepLabel: "4. Value While Alive",
            title: "Protection you can actually use while you're alive",
            persuasiveHook: "Paycheck backup during recovery + 48-hour transparent claims.",
            explanation: `If an injury or illness pauses your freelance or salaried income, Income Pause Shield covers up to 75% of your take-home pay. And with digital nominees stored in your Google Vault, your family gets 48-hour emergency payout speed with zero hidden fine print.`,
            keyNumberLabel: "Claim Track",
            keyNumberValue: "48 Hours",
          },
        ],
      };
  }
}
