import { DEFAULT_SETTINGS, useLocalStore, type Settings } from "@/lib/store";

export const LANGUAGES = [
  { code: "en", name: "English", native: "English", locale: "en-IN" },
  { code: "hi", name: "Hindi", native: "हिन्दी", locale: "hi-IN" },
  { code: "hinglish", name: "Hinglish", native: "Hinglish", locale: "hi-Latn" },
  { code: "bn", name: "Bengali", native: "বাংলা", locale: "bn-IN" },
  { code: "mr", name: "Marathi", native: "मराठी", locale: "mr-IN" },
  { code: "ta", name: "Tamil", native: "தமிழ்", locale: "ta-IN" },
  { code: "te", name: "Telugu", native: "తెలుగు", locale: "te-IN" },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", locale: "kn-IN" },
  { code: "ml", name: "Malayalam", native: "മലയാളം", locale: "ml-IN" },
  { code: "gu", name: "Gujarati", native: "ગુજરાતી", locale: "gu-IN" },
  { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", locale: "pa-IN" },
  { code: "ur", name: "Urdu", native: "اردو", locale: "ur-IN" },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]["code"];

const en = {
  navHome: "Home", navJourney: "Journey", navSOS: "SOS", navCompanion: "Companion", navHelp: "Help",
  settings: "Settings & privacy", profile: "Profile", resources: "Emergency resources",
  smartSOS: "Smart SOS", emergencyControls: "Emergency controls", openEmergency: "Open emergency controls",
  journeyGuardian: "Journey Guardian", startJourney: "Start Safe Journey", journeyActive: "Journey active",
  checkInOverdue: "Check-in overdue", readyJourney: "Ready when you are", nextCheckIn: "Next check-in",
  overdueBy: "Overdue by", lastCheckIn: "Last check-in", extendTimer: "Extend timer", endJourney: "End journey",
  imSafe: "I AM SAFE", needContact: "I NEED SOMEONE TO CONTACT ME", needEmergency: "I NEED EMERGENCY HELP",
  quickCheckIn: "Quick check-in", quickCheckInHint: "Choose the help you need. Nothing is sent automatically.",
  call112: "Call 112 now", cancelSOS: "Cancel SOS", startCountdown: "Start countdown",
  activationTitle: "Start an emergency session?", activationDescription: "A countdown begins next. You can cancel it. No contact is alerted automatically; call 112 for real emergency help.",
  countdownTitle: "SOS starts in", emergencyActive: "Emergency session active", endSession: "End session",
  copyDetails: "Copy details", shareDetails: "Share details", callTrusted: "Call trusted contact",
  noAutoAlerts: "No SMS, call or contact alert has been sent. Call 112 or share details manually.",
  online: "Online", offline: "Offline", offlineReady: "Saved emergency information is available. Nearby searches and AI need a connection.",
  trustedCircle: "Trusted Circle", nearbyHelp: "Nearby Help", communitySafety: "Community Safety",
  language: "Language", chooseLanguage: "Choose your language", languageHint: "You can change this anytime in Settings.",
  continue: "Continue", save: "Save", cancel: "Cancel", retry: "Retry", refresh: "Refresh",
  reminderTitle: "Saheli check-in reminder", reminderBody: "Your journey needs a check-in. Open Saheli to confirm you are safe.",
  overdueTitle: "Saheli check-in overdue", overdueBody: "Your check-in is overdue. Open Saheli for safety actions.",
  voiceNavigation: "Voice navigation", listen: "Listen", stopListening: "Stop listening", speakInstructions: "Read emergency instructions",
  voiceUnsupported: "Voice recognition is not supported in this browser.", voiceCommandHint: "Try saying: open SOS, journey, help, companion or home.",
  contactRequest: "Please contact me. I requested a check-in from Saheli.", shareRequest: "Share contact request",
  deliveryUnconfirmed: "Delivery is not confirmed", acknowledgementUnavailable: "Acknowledgement unavailable",
};

export type TranslationKey = keyof typeof en;
type CoreTranslations = Partial<Record<TranslationKey, string>>;

const hi: CoreTranslations = {
  navHome: "होम", navJourney: "यात्रा", navSOS: "एसओएस", navCompanion: "साथी", navHelp: "मदद",
  settings: "सेटिंग्स और निजता", profile: "प्रोफ़ाइल", resources: "आपातकालीन संसाधन",
  smartSOS: "स्मार्ट एसओएस", emergencyControls: "आपातकालीन नियंत्रण", openEmergency: "आपातकालीन नियंत्रण खोलें",
  journeyGuardian: "जर्नी गार्डियन", startJourney: "सुरक्षित यात्रा शुरू करें", journeyActive: "यात्रा चालू है",
  checkInOverdue: "चेक-इन का समय निकल गया", readyJourney: "जब आप तैयार हों", nextCheckIn: "अगला चेक-इन",
  overdueBy: "विलंबित समय", lastCheckIn: "पिछला चेक-इन", extendTimer: "समय बढ़ाएं", endJourney: "यात्रा समाप्त करें",
  imSafe: "मैं सुरक्षित हूँ", needContact: "मुझे किसी का संपर्क चाहिए", needEmergency: "मुझे आपातकालीन मदद चाहिए",
  quickCheckIn: "त्वरित चेक-इन", quickCheckInHint: "अपनी ज़रूरत चुनें। कुछ भी अपने आप नहीं भेजा जाता।",
  call112: "अभी 112 पर कॉल करें", cancelSOS: "एसओएस रद्द करें", startCountdown: "उलटी गिनती शुरू करें",
  activationTitle: "आपातकालीन सत्र शुरू करें?", activationDescription: "अब उलटी गिनती शुरू होगी। आप इसे रद्द कर सकते हैं। किसी संपर्क को अपने आप अलर्ट नहीं भेजा जाता; वास्तविक मदद के लिए 112 पर कॉल करें।",
  countdownTitle: "एसओएस शुरू होने में", emergencyActive: "आपातकालीन सत्र चालू", endSession: "सत्र समाप्त करें",
  copyDetails: "विवरण कॉपी करें", shareDetails: "विवरण साझा करें", callTrusted: "भरोसेमंद संपर्क को कॉल करें",
  noAutoAlerts: "कोई SMS, कॉल या संपर्क अलर्ट नहीं भेजा गया है। 112 पर कॉल करें या विवरण स्वयं साझा करें।",
  online: "ऑनलाइन", offline: "ऑफ़लाइन", offlineReady: "सहेजी गई आपातकालीन जानकारी उपलब्ध है। आसपास की खोज और AI के लिए इंटरनेट चाहिए।",
  trustedCircle: "भरोसेमंद लोग", nearbyHelp: "पास में मदद", communitySafety: "सामुदायिक सुरक्षा",
  language: "भाषा", chooseLanguage: "अपनी भाषा चुनें", languageHint: "आप इसे सेटिंग्स में कभी भी बदल सकते हैं।",
  continue: "जारी रखें", save: "सहेजें", cancel: "रद्द करें", retry: "फिर कोशिश करें", refresh: "रीफ्रेश",
  reminderTitle: "सहेली चेक-इन अनुस्मारक", reminderBody: "आपकी यात्रा के लिए चेक-इन ज़रूरी है। सुरक्षित होने की पुष्टि के लिए सहेली खोलें।",
  overdueTitle: "सहेली चेक-इन विलंबित", overdueBody: "आपका चेक-इन विलंबित है। सुरक्षा विकल्पों के लिए सहेली खोलें।",
  voiceNavigation: "वॉइस नेविगेशन", listen: "सुनें", stopListening: "सुनना बंद करें", speakInstructions: "आपातकालीन निर्देश सुनें",
  voiceUnsupported: "इस ब्राउज़र में वॉइस पहचान समर्थित नहीं है।", voiceCommandHint: "कहकर देखें: एसओएस खोलें, यात्रा, मदद, साथी या होम।",
  contactRequest: "कृपया मुझसे संपर्क करें। मैंने सहेली से चेक-इन का अनुरोध किया है।", shareRequest: "संपर्क अनुरोध साझा करें",
  deliveryUnconfirmed        : "डिलीवरी की पुष्टि नहीं हुई", acknowledgementUnavailable: "पावती उपलब्ध नहीं",
};

const hinglish: CoreTranslations = {
  ...hi, navHome: "Home", navJourney: "Journey", navCompanion: "Saathi", navHelp: "Madad",
  imSafe: "MAIN SAFE HOON", needContact: "MUJHE KISI KA CONTACT CHAHIYE", needEmergency: "MUJHE EMERGENCY HELP CHAHIYE",
  quickCheckIn: "Quick check-in", quickCheckInHint: "Apni zaroorat chunen. Kuch bhi automatically send nahi hota.",
  call112: "Abhi 112 call karein", cancelSOS: "SOS cancel karein", noAutoAlerts: "Koi SMS, call ya contact alert send nahi hua hai. 112 call karein ya details khud share karein.",
  online: "Online", offline: "Offline", chooseLanguage: "Apni bhasha chunen", languageHint: "Aap ise Settings mein kabhi bhi badal sakte hain.",
  reminderTitle: "Saheli check-in reminder", reminderBody: "Aapki journey ke liye check-in zaroori hai. Safe confirm karne ke liye Saheli kholen.",
  contactRequest: "Please mujhse contact karein. Maine Saheli se check-in request kiya hai.", deliveryUnconfirmed: "Delivery confirm nahi hai",
};

const bn: CoreTranslations = {
  navHome: "হোম", navJourney: "যাত্রা", navSOS: "এসওএস", navCompanion: "সঙ্গী", navHelp: "সহায়তা",
  settings: "সেটিংস ও গোপনীয়তা", profile: "প্রোফাইল", resources: "জরুরি সম্পদ", smartSOS: "স্মার্ট এসওএস",
  journeyGuardian: "জার্নি গার্ডিয়ান", startJourney: "নিরাপদ যাত্রা শুরু করুন", journeyActive: "যাত্রা চলছে", checkInOverdue        : "চেক-ইনের সময় পেরিয়েছে",
  imSafe: "আমি নিরাপদ", needContact: "কেউ যেন আমার সঙ্গে যোগাযোগ করে", needEmergency: "আমার জরুরি সাহায্য দরকার",
  quickCheckIn: "দ্রুত চেক-ইন", quickCheckInHint: "আপনার প্রয়োজন বেছে নিন। স্বয়ংক্রিয়ভাবে কিছু পাঠানো হয় না।",
  call112: "এখনই ১১২-এ কল করুন", cancelSOS: "এসওএস বাতিল করুন", emergencyActive: "জরুরি সেশন চালু", endSession: "সেশন শেষ করুন",
  noAutoAlerts: "কোনো SMS, কল বা পরিচিতি সতর্কতা পাঠানো হয়নি। ১১২-এ কল করুন বা নিজে বিবরণ শেয়ার করুন।",
  online: "অনলাইন", offline: "অফলাইন", trustedCircle: "বিশ্বস্ত পরিচিতিরা", nearbyHelp: "কাছাকাছি সহায়তা", communitySafety: "সামাজিক নিরাপত্তা",
  language: "ভাষা", chooseLanguage: "আপনার ভাষা বেছে নিন", languageHint: "সেটিংস থেকে যেকোনো সময় বদলাতে পারবেন।", continue: "চালিয়ে যান", save: "সংরক্ষণ", cancel: "বাতিল",
  reminderTitle: "সাহেলি চেক-ইন অনুস্মারক", reminderBody: "আপনার যাত্রার চেক-ইন দরকার। নিরাপদ আছেন বলে জানাতে সাহেলি খুলুন।",
  overdueTitle: "সাহেলি চেক-ইন বিলম্বিত", overdueBody: "আপনার চেক-ইন বিলম্বিত। নিরাপত্তা পদক্ষেপের জন্য সাহেলি খুলুন।",
  contactRequest: "অনুগ্রহ করে আমার সঙ্গে যোগাযোগ করুন। আমি সাহেলি থেকে চেক-ইন চেয়েছি।", deliveryUnconfirmed: "ডেলিভারি নিশ্চিত নয়", acknowledgementUnavailable: "স্বীকৃতি উপলব্ধ নেই",
};

const mr: CoreTranslations = {
  navHome: "मुख्यपृष्ठ", navJourney: "प्रवास", navSOS: "एसओएस", navCompanion: "सोबती", navHelp: "मदत",
  settings: "सेटिंग्ज आणि गोपनीयता", profile: "प्रोफाइल", resources: "आपत्कालीन संसाधने", smartSOS: "स्मार्ट एसओएस",
  journeyGuardian: "जर्नी गार्डियन", startJourney: "सुरक्षित प्रवास सुरू करा", journeyActive: "प्रवास सुरू आहे", checkInOverdue: "चेक-इनची वेळ संपली",
  imSafe: "मी सुरक्षित आहे", needContact: "कोणीतरी माझ्याशी संपर्क करावा", needEmergency: "मला आपत्कालीन मदत हवी",
  quickCheckIn: "जलद चेक-इन", quickCheckInHint: "तुमची गरज निवडा. आपोआप काहीही पाठवले जात नाही.",
  call112: "आत्ता ११२ वर कॉल करा", cancelSOS: "एसओएस रद्द करा", emergencyActive: "आपत्कालीन सत्र सुरू", endSession: "सत्र समाप्त करा",
  noAutoAlerts: "कोणताही SMS, कॉल किंवा संपर्क इशारा पाठवला नाही. ११२ वर कॉल करा किंवा तपशील स्वतः शेअर करा.",
  online: "ऑनलाइन", offline: "ऑफलाइन", trustedCircle: "विश्वासू संपर्क", nearbyHelp: "जवळची मदत", communitySafety: "सामुदायिक सुरक्षा",
  language: "भाषा", chooseLanguage: "तुमची भाषा निवडा", languageHint: "सेटिंग्जमध्ये कधीही बदलू शकता.", continue: "पुढे जा", save: "जतन करा", cancel: "रद्द करा",
  reminderTitle: "सहेली चेक-इन स्मरण", reminderBody: "तुमच्या प्रवासासाठी चेक-इन आवश्यक आहे. सुरक्षित असल्याचे कळवण्यासाठी सहेली उघडा.",
  contactRequest: "कृपया माझ्याशी संपर्क करा. मी सहेलीवरून चेक-इनची विनंती केली आहे.", deliveryUnconfirmed: "डिलिव्हरीची पुष्टी झालेली नाही", acknowledgementUnavailable: "पोचपावती उपलब्ध नाही",
};

const ta: CoreTranslations = {
  navHome: "முகப்பு", navJourney: "பயணம்", navSOS: "எஸ்ஓஎஸ்", navCompanion: "துணை", navHelp: "உதவி",
  settings: "அமைப்புகள் & தனியுரிமை", profile: "சுயவிவரம்", resources: "அவசர வளங்கள்", smartSOS: "ஸ்மார்ட் எஸ்ஓஎஸ்",
  journeyGuardian: "பயண பாதுகாவலர்", startJourney: "பாதுகாப்பான பயணத்தைத் தொடங்கு", journeyActive: "பயணம் நடைபெறுகிறது", checkInOverdue: "செக்-இன் நேரம் முடிந்தது",
  imSafe: "நான் பாதுகாப்பாக இருக்கிறேன்", needContact: "யாராவது என்னைத் தொடர்புகொள்ள வேண்டும்", needEmergency: "எனக்கு அவசர உதவி தேவை",
  quickCheckIn: "விரைவு செக்-இன்", quickCheckInHint: "உங்கள் தேவையைத் தேர்ந்தெடுக்கவும். தானாக எதுவும் அனுப்பப்படாது.",
  call112: "இப்போது 112-ஐ அழைக்கவும்", cancelSOS: "எஸ்ஓஎஸ்ஸை ரத்துசெய்", emergencyActive: "அவசர அமர்வு செயலில்", endSession: "அமர்வை முடி",
  noAutoAlerts: "எந்த SMS, அழைப்பு அல்லது தொடர்பு எச்சரிக்கையும் அனுப்பப்படவில்லை. 112-ஐ அழைக்கவும் அல்லது விவரங்களை நீங்களே பகிரவும்.",
  online: "ஆன்லைன்", offline: "ஆஃப்லைன்", trustedCircle: "நம்பகமான தொடர்புகள்", nearbyHelp: "அருகிலுள்ள உதவி", communitySafety: "சமூக பாதுகாப்பு",
  language: "மொழி", chooseLanguage: "உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்", languageHint: "அமைப்புகளில் எப்போது வேண்டுமானாலும் மாற்றலாம்.", continue: "தொடரவும்", save: "சேமி", cancel: "ரத்துசெய்",
  reminderTitle: "சஹேலி செக்-இன் நினைவூட்டல்", reminderBody: "உங்கள் பயணத்திற்கு செக்-இன் தேவை. பாதுகாப்பை உறுதிப்படுத்த சஹேலியைத் திறக்கவும்.",
  contactRequest: "தயவுசெய்து என்னைத் தொடர்புகொள்ளவும். சஹேலி மூலம் செக்-இன் கோரிக்கை அனுப்பியுள்ளேன்.", deliveryUnconfirmed: "டெலிவரி உறுதிப்படுத்தப்படவில்லை", acknowledgementUnavailable: "ஒப்புதல் கிடைக்கவில்லை",
};

const te: CoreTranslations = {
  navHome: "హోమ్", navJourney: "ప్రయాణం", navSOS: "ఎస్‌ఓఎస్", navCompanion: "సహాయకుడు", navHelp: "సహాయం",
  settings: "సెట్టింగులు & గోప్యత", profile: "ప్రొఫైల్", resources: "అత్యవసర వనరులు", smartSOS: "స్మార్ట్ ఎస్‌ఓఎస్",
  journeyGuardian: "జర్నీ గార్డియన్", startJourney: "సురక్షిత ప్రయాణం ప్రారంభించండి", journeyActive: "ప్రయాణం కొనసాగుతోంది", checkInOverdue: "చెక్-ఇన్ సమయం ముగిసింది",
  imSafe: "నేను సురక్షితంగా ఉన్నాను", needContact: "ఎవరైనా నన్ను సంప్రదించాలి", needEmergency: "నాకు అత్యవసర సహాయం కావాలి",
  quickCheckIn: "త్వరిత చెక్-ఇన్", quickCheckInHint: "మీ అవసరాన్ని ఎంచుకోండి. స్వయంచాలకంగా ఏమీ పంపబడదు.",
  call112: "ఇప్పుడే 112కి కాల్ చేయండి", cancelSOS: "ఎస్‌ఓఎస్ రద్దు చేయండి", emergencyActive: "అత్యవసర సెషన్ యాక్టివ్", endSession: "సెషన్ ముగించండి",
  noAutoAlerts: "ఏ SMS, కాల్ లేదా కాంటాక్ట్ అలర్ట్ పంపబడలేదు. 112కి కాల్ చేయండి లేదా వివరాలను మీరే పంచుకోండి.",
  online: "ఆన్‌లైన్", offline: "ఆఫ్‌లైన్", trustedCircle: "నమ్మకమైన కాంటాక్టులు", nearbyHelp: "సమీప సహాయం", communitySafety: "సామాజిక భద్రత",
  language: "భాష", chooseLanguage: "మీ భాషను ఎంచుకోండి", languageHint        : "సెట్టింగులలో ఎప్పుడైనా మార్చవచ్చు.", continue: "కొనసాగించండి", save: "సేవ్ చేయండి", cancel: "రద్దు",
  reminderTitle: "సహేలీ చెక్-ఇన్ రిమైండర్", reminderBody: "మీ ప్రయాణానికి చెక్-ఇన్ అవసరం. సురక్షితంగా ఉన్నట్లు నిర్ధారించడానికి సహేలీ తెరవండి.",
  contactRequest: "దయచేసి నన్ను సంప్రదించండి. సహేలీ ద్వారా చెక్-ఇన్ అభ్యర్థించాను.", deliveryUnconfirmed: "డెలివరీ నిర్ధారించబడలేదు", acknowledgementUnavailable: "స్పందన అందుబాటులో లేదు",
};

const kn: CoreTranslations = {
  navHome: "ಮುಖಪುಟ", navJourney: "ಪ್ರಯಾಣ", navSOS: "ಎಸ್‌ಒಎಸ್", navCompanion: "ಸಂಗಾತಿ", navHelp: "ಸಹಾಯ",
  settings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು ಮತ್ತು ಗೌಪ್ಯತೆ", profile: "ಪ್ರೊಫೈಲ್", resources: "ತುರ್ತು ಸಂಪನ್ಮೂಲಗಳು", smartSOS: "ಸ್ಮಾರ್ಟ್ ಎಸ್‌ಒಎಸ್",
  journeyGuardian: "ಜರ್ನಿ ಗಾರ್ಡಿಯನ್", startJourney: "ಸುರಕ್ಷಿತ ಪ್ರಯಾಣ ಪ್ರಾರಂಭಿಸಿ", journeyActive: "ಪ್ರಯಾಣ ಸಕ್ರಿಯವಾಗಿದೆ", checkInOverdue: "ಚೆಕ್-ಇನ್ ಸಮಯ ಮುಗಿದಿದೆ",
  imSafe: "ನಾನು ಸುರಕ್ಷಿತವಾಗಿದ್ದೇನೆ", needContact: "ಯಾರಾದರೂ ನನ್ನನ್ನು ಸಂಪರ್ಕಿಸಬೇಕು", needEmergency: "ನನಗೆ ತುರ್ತು ಸಹಾಯ ಬೇಕು",
  quickCheckIn: "ತ್ವರಿತ ಚೆಕ್-ಇನ್", quickCheckInHint: "ನಿಮ್ಮ ಅಗತ್ಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಏನೂ ಕಳುಹಿಸಲಾಗುವುದಿಲ್ಲ.",
  call112: "ಈಗಲೇ 112 ಗೆ ಕರೆ ಮಾಡಿ", cancelSOS: "ಎಸ್‌ಒಎಸ್ ರದ್ದುಗೊಳಿಸಿ", emergencyActive: "ತುರ್ತು ಸೆಷನ್ ಸಕ್ರಿಯ", endSession: "ಸೆಷನ್ ಮುಗಿಸಿ",
  noAutoAlerts: "ಯಾವುದೇ SMS, ಕರೆ ಅಥವಾ ಸಂಪರ್ಕ ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸಲಾಗಿಲ್ಲ. 112 ಗೆ ಕರೆ ಮಾಡಿ ಅಥವಾ ವಿವರಗಳನ್ನು ನೀವೇ ಹಂಚಿಕೊಳ್ಳಿ.",
  online: "ಆನ್‌ಲೈನ್", offline: "ಆಫ್‌ಲೈನ್", trustedCircle: "ವಿಶ್ವಾಸಾರ್ಹ ಸಂಪರ್ಕಗಳು", nearbyHelp: "ಹತ್ತಿರದ ಸಹಾಯ", communitySafety: "ಸಮುದಾಯ ಸುರಕ್ಷತೆ",
  language: "ಭಾಷೆ", chooseLanguage: "ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ", languageHint: "ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಯಾವಾಗ ಬೇಕಾದರೂ ಬದಲಾಯಿಸಬಹುದು.", continue: "ಮುಂದುವರಿಸಿ", save: "ಉಳಿಸಿ", cancel: "ರದ್ದುಗೊಳಿಸಿ",
  reminderTitle: "ಸಹೇಲಿ ಚೆಕ್-ಇನ್ ಜ್ಞಾಪನೆ", reminderBody: "ನಿಮ್ಮ ಪ್ರಯಾಣಕ್ಕೆ ಚೆಕ್-ಇನ್ ಅಗತ್ಯವಿದೆ. ಸುರಕ್ಷಿತ ಎಂದು ಖಚಿತಪಡಿಸಲು ಸಹೇಲಿ ತೆರೆಯಿರಿ.",
  contactRequest: "ದಯವಿಟ್ಟು ನನ್ನನ್ನು ಸಂಪರ್ಕಿಸಿ. ಸಹೇಲಿಯಿಂದ ಚೆಕ್-ಇನ್ ವಿನಂತಿಸಿದ್ದೇನೆ.", deliveryUnconfirmed: "ತಲುಪಿದ ವಿಷಯ ಖಚಿತವಿಲ್ಲ", acknowledgementUnavailable: "ಸ್ವೀಕೃತಿ ಲಭ್ಯವಿಲ್ಲ",
};

const ml: CoreTranslations = {
  navHome: "ഹോം", navJourney: "യാത്ര", navSOS: "എസ്ഒഎസ്", navCompanion: "കൂട്ടാളി", navHelp: "സഹായം",
  settings: "ക്രമീകരണങ്ങളും സ്വകാര്യതയും", profile: "പ്രൊഫൈൽ", resources: "അടിയന്തര വിഭവങ്ങൾ", smartSOS: "സ്മാർട്ട് എസ്ഒഎസ്",
  journeyGuardian: "ജേർണി ഗാർഡിയൻ", startJourney: "സുരക്ഷിത യാത്ര ആരംഭിക്കുക", journeyActive: "യാത്ര സജീവമാണ്", checkInOverdue: "ചെക്ക്-ഇൻ സമയം കഴിഞ്ഞു",
  imSafe: "ഞാൻ സുരക്ഷിതയാണ്", needContact: "ആരെങ്കിലും എന്നെ ബന്ധപ്പെടണം", needEmergency: "എനിക്ക് അടിയന്തര സഹായം വേണം",
  quickCheckIn: "ദ്രുത ചെക്ക്-ഇൻ", quickCheckInHint: "നിങ്ങളുടെ ആവശ്യം തിരഞ്ഞെടുക്കുക. സ്വയമേവ ഒന്നും അയയ്ക്കുന്നില്ല.",
  call112: "ഇപ്പോൾ 112-ൽ വിളിക്കുക", cancelSOS: "എസ്ഒഎസ് റദ്ദാക്കുക", emergencyActive: "അടിയന്തര സെഷൻ സജീവം", endSession: "സെഷൻ അവസാനിപ്പിക്കുക",
  noAutoAlerts: "SMS, കോൾ അല്ലെങ്കിൽ കോൺടാക്റ്റ് അലേർട്ട് ഒന്നും അയച്ചിട്ടില്ല. 112-ൽ വിളിക്കുക അല്ലെങ്കിൽ വിശദാംശങ്ങൾ നേരിട്ട് പങ്കിടുക.",
  online: "ഓൺലൈൻ", offline: "ഓഫ്‌ലൈൻ", trustedCircle: "വിശ്വസ്ത കോൺടാക്റ്റുകൾ", nearbyHelp: "അടുത്തുള്ള സഹായം", communitySafety        : "കമ്മ്യൂണിറ്റി സുരക്ഷ",
  language: "ഭാഷ", chooseLanguage: "നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക", languageHint: "ക്രമീകരണങ്ങളിൽ എപ്പോൾ വേണമെങ്കിലും മാറ്റാം.", continue: "തുടരുക", save: "സംരക്ഷിക്കുക", cancel: "റദ്ദാക്കുക",
  reminderTitle: "സഹേലി ചെക്ക്-ഇൻ ഓർമ്മപ്പെടുത്തൽ", reminderBody: "യാത്രയ്ക്ക് ചെക്ക്-ഇൻ ആവശ്യമാണ്. സുരക്ഷിതയാണെന്ന് ഉറപ്പാക്കാൻ സഹേലി തുറക്കുക.",
  contactRequest: "ദയവായി എന്നെ ബന്ധപ്പെടുക. സഹേലി വഴി ചെക്ക്-ഇൻ അഭ്യർത്ഥിച്ചിരിക്കുന്നു.", deliveryUnconfirmed: "ഡെലിവറി സ്ഥിരീകരിച്ചിട്ടില്ല", acknowledgementUnavailable: "സ്വീകരിക്കൽ ലഭ്യമല്ല",
};

const gu: CoreTranslations = {
  navHome: "હોમ", navJourney: "મુસાફરી", navSOS: "એસઓએસ", navCompanion: "સાથી", navHelp: "મદદ",
  settings: "સેટિંગ્સ અને ગોપનીયતા", profile: "પ્રોફાઇલ", resources: "કટોકટી સંસાધનો", smartSOS: "સ્માર્ટ એસઓએસ",
  journeyGuardian: "જર્ની ગાર્ડિયન", startJourney: "સલામત મુસાફરી શરૂ કરો", journeyActive: "મુસફરી ચાલુ છે", checkInOverdue: "ચેક-ઇનનો સમય પૂરો થયો",
  imSafe: "હું સલામત છું", needContact: "કોઈએ મારો સંપર્ક કરવો જોઈએ", needEmergency: "મને કટોકટી મદદ જોઈએ",
  quickCheckIn: "ઝડપી ચેક-ઇન", quickCheckInHint: "તમારી જરૂર પસંદ કરો. આપોઆપ કંઈ મોકલાતું નથી.",
  call112: "હમણાં 112 પર કૉલ કરો", cancelSOS: "એસઓએસ રદ કરો", emergencyActive: "કટોકટી સત્ર ચાલુ", endSession: "સત્ર પૂરું કરો",
  noAutoAlerts: "કોઈ SMS, કૉલ કે સંપર્ક ચેતવણી મોકલવામાં આવી નથી. 112 પર કૉલ કરો અથવા વિગતો જાતે શેયર કરો.",
  online: "ઓનલાઇન", offline: "ઓફલાઇન", trustedCircle: "વિશ્વસનીય સંપર્કો", nearbyHelp: "નજીકની મદદ", communitySafety: "સામુદાયિક સુરક્ષા",
  language: "ભાષા", chooseLanguage: "તમારી ભાષા પસંદ કરો", languageHint: "સેટિંગ્સમાં ગમે ત્યારે બદલી શકો છો.", continue: "આગળ વધો", save: "સાચવો", cancel: "રદ કરો",
  reminderTitle: "સહેલી ચેક-ઇન યાદ", reminderBody: "તમારી મુસાફરી માટે ચેક-ઇન જરૂરી છે. સલામત હોવાની પુષ્ટિ માટે સહેલી ખોલો.",
  contactRequest: "કૃપા કરીને મારો સંપર્ક કરો. મેં સહેલી દ્વારા ચેક-ઇન વિનંતી કરી છે.", deliveryUnconfirmed: "ડિલિવરીની પુષ્ટિ નથી", acknowledgementUnavailable: "સ્વીકૃતિ ઉપલબ્ધ નથી",
};

const pa: CoreTranslations = {
  navHome: "ਹੋਮ", navJourney: "ਸਫ਼ਰ", navSOS: "ਐਸਓਐਸ", navCompanion: "ਸਾਥੀ", navHelp: "ਮਦਦ",
  settings: "ਸੈਟਿੰਗਾਂ ਅਤੇ ਪ੍ਰਾਈਵੇਸੀ", profile: "ਪ੍ਰੋਫ਼ਾਈਲ", resources: "ਐਮਰਜੈਂਸੀ ਸਰੋਤ", smartSOS: "ਸਮਾਰਟ ਐਸਓਐਸ",
  journeyGuardian: "ਜਰਨੀ ਗਾਰਡੀਅਨ", startJourney: "ਸੁਰੱਖਿਅਤ ਸਫ਼ਰ ਸ਼ੁਰੂ ਕਰੋ", journeyActive: "ਸਫ਼ਰ ਚਾਲੂ ਹੈ", checkInOverdue: "ਚੈੱਕ-ਇਨ ਦਾ ਸਮਾਂ ਲੰਘ ਗਿਆ",
  imSafe: "ਮੈਂ ਸੁਰੱਖਿਅਤ ਹਾਂ", needContact: "ਕੋਈ ਮੇਰੇ ਨਾਲ ਸੰਪਰਕ ਕਰੇ", needEmergency: "ਮੈਨੂੰ ਐਮਰਜੈਂਸੀ ਮਦਦ ਚਾਹੀਦੀ ਹੈ",
  quickCheckIn: "ਤੁਰੰਤ ਚੈੱਕ-ਇਨ", quickCheckInHint: "ਆਪਣੀ ਲੋੜ ਚੁਣੋ। ਆਪਣੇ ਆਪ ਕੁਝ ਨਹੀਂ ਭੇਜਿਆ ਜਾਂਦਾ।",
  call112: "ਹੁਣੇ 112 ਤੇ ਕਾਲ ਕਰੋ", cancelSOS: "ਐਸਓਐਸ ਰੱਦ ਕਰੋ", emergencyActive: "ਐਮਰਜੈਂਸੀ ਸੈਸ਼ਨ ਚਾਲੂ", endSession: "ਸੈਸ਼ਨ ਖਤਮ ਕਰੋ",
  noAutoAlerts: "ਕੋਈ SMS, ਕਾਲ ਜਾਂ ਸੰਪਰਕ ਚੇਤਾਵਨੀ ਨਹੀਂ ਭੇਜੀ ਗਈ। 112 ਤੇ ਕਾਲ ਕਰੋ ਜਾਂ ਵੇਰਵੇ ਖੁਦ ਸਾਂਝੇ ਕਰੋ।",
  online: "ਆਨਲਾਈਨ", offline: "ਆਫਲਾਈਨ", trustedCircle: "ਭਰੋਸੇਮੰਦ ਸੰਪਰਕ", nearbyHelp: "ਨੇੜੇ ਮਦਦ", communitySafety: "ਭਾਈਚਾਰਕ ਸੁਰੱਖਿਆ",
  language: "ਭਾਸ਼ਾ", chooseLanguage: "ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ", languageHint: "ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਕਦੇ ਵੀ ਬਦਲ ਸਕਦੇ ਹੋ।", continue: "ਜਾਰੀ ਰੱਖੋ", save: "ਸੇਵ ਕਰੋ", cancel: "ਰੱਦ ਕਰੋ",
  reminderTitle: "ਸਹੇਲੀ ਚੈੱਕ-ਇਨ ਯਾਦ", reminderBody: "ਤੁਹਾਡੇ ਸਫ਼ਰ ਲਈ ਚੈੱਕ-ਇਨ ਲੋੜੀਂਦਾ ਹੈ। ਸੁਰੱਖਿਅਤ ਹੋਣ ਦੀ ਪੁਸ਼ਟੀ ਲਈ ਸਹੇਲੀ ਖੋਲ੍ਹੋ।",
  contactRequest: "ਕਿਰਪਾ ਕਰਕੇ ਮੇਰੇ ਨਾਲ ਸੰਪਰਕ ਕਰੋ। ਮੈਂ ਸਹੇਲੀ ਰਾਹੀਂ ਚੈੱਕ-ਇਨ ਦੀ ਬੇਨਤੀ ਕੀਤੀ ਹੈ।", deliveryUnconfirmed: "ਡਿਲਿਵਰੀ ਦੀ ਪੁਸ਼ਟੀ ਨਹੀਂ", acknowledgementUnavailable: "ਪ੍ਰਾਪਤੀ-ਪੁਸ਼ਟੀ ਉਪਲਬਧ ਨਹੀਂ",
};

const ur: CoreTranslations = {
  navHome: "ہوم", navJourney: "سفر", navSOS: "ایس او ایس", navCompanion: "ساتھی", navHelp: "مدد",
  settings: "ترتیبات اور رازداری", profile: "پروفائل", resources: "ہنگامی وسائل", smartSOS: "اسمارٹ ایس او ایس",
  journeyGuardian: "جرنی گارڈین", startJourney: "محفوظ سفر شروع کریں", journeyActive: "سفر جاری ہے", checkInOverdue: "چیک اِن کا وقت گزر گیا",
  imSafe: "میں محفوظ ہوں", needContact: "کوئی مجھ سے رابطہ کرے", needEmergency: "مجھے ہنگامی مدد چاہیے",
  quickCheckIn: "فوری چیک اِن", quickCheckInHint: "اپنی ضرورت منتخب کریں۔ خودکار طور پر کچھ نہیں بھیجا جاتا۔",
  call112: "ابھی 112 پر کال کریں",
  cancelSOS: "ایس او ایس منسوخ کریں", emergencyActive: "ہنگامی سیشن فعال", endSession: "سیشن ختم کریں",
  noAutoAlerts: "کوئی SMS، کال یا رابطہ انتباہ نہیں بھیجا گیا۔ 112 پر کال کریں یا تفصیلات خود شیئر کریں۔",
  online: "آن لائن", offline: "آف لائن", trustedCircle: "قابلِ اعتماد روابط", nearbyHelp: "قریبی مدد", communitySafety: "کمیونٹی حفاظت",
  language: "زبان", chooseLanguage: "اپنی زبان منتخب کریں", languageHint: "ترتیبات میں کبھی بھی تبدیل کر سکتے ہیں۔", continue: "جاری رکھیں", save: "محفوظ کریں", cancel: "منسوخ کریں",
  reminderTitle: "سہیلی چیک اِن یاد دہانی", reminderBody: "آپ کے سفر کے لیے چیک اِن ضروری ہے۔ حفاظت کی تصدیق کے لیے سہیلی کھولیں۔",
  contactRequest: "براہِ کرم مجھ سے رابطہ کریں۔ میں نے سہیلی سے چیک اِن کی درخواست کی ہے۔", deliveryUnconfirmed: "ترسیل کی تصدیق نہیں", acknowledgementUnavailable: "رسید کی تصدیق دستیاب نہیں",
};

const translations: Record<LanguageCode, CoreTranslations> = { en, hi, hinglish, bn, mr, ta, te, kn, ml, gu, pa, ur };

export function translate(language: LanguageCode, key: TranslationKey) {
  return translations[language]?.[key] ?? en[key];
}

export function languageInfo(language: LanguageCode) {
  return LANGUAGES.find((item) => item.code === language) ?? LANGUAGES[0];
}

export function useI18n() {
  const [settings, setSettings] = useLocalStore<Settings>("settings", DEFAULT_SETTINGS);
  const language = settings.language;
  return {
    language,
    settings,
    setLanguage: (next: LanguageCode) => setSettings((previous) => ({ ...previous, language: next })),
    t: (key: TranslationKey) => translate(language, key),
    locale: languageInfo(language).locale,
  };
}
