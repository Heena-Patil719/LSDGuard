export const availableLanguages = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi" },
  { code: "mr", label: "Marathi" },
  { code: "te", label: "Telugu" },
  { code: "ta", label: "Tamil" },
];

const english = {
  language: { select: "Select Language", current: "Current language", saveHint: "Choose the language you are comfortable reading.", changed: "Language updated across the app.", names: { en: "English", hi: "Hindi", mr: "Marathi", te: "Telugu", ta: "Tamil" } },
  common: { cancel: "Cancel", close: "Close", edit: "Edit", farmerProfile: "Farmer Profile", logout: "Logout", signIn: "Sign In", getStarted: "Get Started", save: "Save", delete: "Delete", loading: "Loading...", back: "Back", optional: "Optional", ok: "OK", male: "Male", female: "Female", all: "All", total: "Total", owner: "Owner", age: "Age", village: "Village", role: "Role", month: "Month", year: "Year", report: "Report", cow: "Cow", cowInitial: "C", useMyLocation: "Use My Location", locating: "Locating...", profileImageAlt: "Profile", unknown: "Unknown", at: "at", litersPerDay: "L/day", yearsShort: "y", monthsShort: "m" },
  menu: { healthMonitoring: "Health Monitoring", vaccinationTracker: "Vaccination Tracker", diseaseInformation: "Disease Information", notifications: "Notifications", settings: "Settings", appearance: "Appearance", language: "Language", privacy: "Privacy & Data", help: "Help & Support", scannerHelp: "How to use scanner", contactSupport: "Contact Support", about: "About LSDGuard", selectTheme: "Select Theme", lightTheme: "Light Theme", darkTheme: "Dark Theme" },
  landing: {
    subtitle: "Lumpy Skin Disease early detection",
    badge: "AI cattle health companion",
    heading1: "Detect risk early.",
    heading2: "Protect every cow better.",
    text: "LSDGuard helps farmers scan cow images, track health history, review disease information, and respond faster to possible Lumpy Skin Disease signs.",
    offerTitle: "What LSDGuard offers",
    offerHeading: "One app for scan, records, and disease awareness",
    feature1Title: "AI disease detection",
    feature1Text: "Upload cow images and screen for possible Lumpy Skin Disease signs earlier.",
    feature2Title: "Health history",
    feature2Text: "View past scans, cow details, and vaccination information in one organized flow.",
    feature3Title: "Disease information",
    feature3Text: "Read symptoms, stages, and prevention guidance so farmers can act with clarity.",
    howTitle: "How to scan",
    howHeading: "Simple steps farmers can follow easily",
    step1Title: "Select a cow",
    step1Text: "Choose a cow from your records before starting a new scan.",
    step2Title: "Upload clear images",
    step2Text: "Add images from different body views so the model can check better.",
    step3Title: "Review result and history",
    step3Text: "Use the scan output together with past history and disease info for faster action.",
    whyTitle: "Why it matters",
    whyHeading: "Built for farmers who need speed and clarity",
    list1Title: "Early warning support",
    list1Text: "Symptoms are often noticed late. LSDGuard helps surface risk sooner.",
    list2Title: "Farmer and village records",
    list2Text: "Keep profile, mobile number, village, and cattle details together.",
    list3Title: "Mobile-friendly workflow",
    list3Text: "Designed so scanning and record management feel easy on phone screens.",
    readyLabel: "Ready to start?",
    readyHeading: "Create your LSDGuard account and begin scanning smarter.",
    liveScan: "Live AI Scan",
    match: "98% match",
    analyzing: "Analyzing skin pattern",
  },
  home: { brandSub: "Smart herd monitoring", welcomePill: "Healthy herd, smarter decisions", welcomeBack: "Welcome back", heroText: "Track scans, vaccination progress, and cattle health from one clean dashboard.", healthScore: "Health Score", registeredCows: "Registered Cows", femaleCows: "Female Cows", dailySpotlight: "Daily Spotlight", stableToday: "Herd wellness is stable today", vaccinationTracked: "vaccination records tracked across your herd.", addFirstCow: "Add your first cow to unlock health tracking, scan history, and alerts.", score: "score", weeklyScans: "Weekly Scans", latestActivity: "Latest activity", vaccinations: "Vaccinations", completedShots: "Completed shots", pending: "Pending", needAttention: "Need attention", healthOverview: "Health Overview", selectCowTitle: "Select a cow to inspect details", selectCow: "Select Cow", stable: "Stable", managedBy: "Managed by", milkPerDay: "Milk / day", vaccinated: "Vaccinated", careTimeline: "Care timeline", dateOfBirth: "Date of Birth", addedOn: "Added On", lastUpdated: "Last Updated", na: "N/A", noCowSelected: "No cow selected yet", noCowSelectedText: "Pick a cow from the list or add a new one to start monitoring health.", addNewCow: "Add New Cow", addNewCowHint: "Add a cow profile to start tracking health and care.", inspectCow: "Inspect Cow", inspectCowHint: "Tap the Inspect Cow button to select a cow and view health details or upload a scan.", viewAllCows: "View All Cows", viewAllCowsHint: "Open the full herd list and review every cow in one place.", weeklyActivity: "Weekly Activity", weeklyRhythm: "Care rhythm this week", outbreakTitle: "Outbreak readiness", outbreakText: "Keep image scans updated to catch possible warning signs earlier.", outbreakBtn: "Check outbreak map", quickActions: "Quick Actions", startNewScan: "Start New Scan", viewPastHistory: "View Past History", footerText: "Early detection protects every animal in your care.", bellNotifications: "Bell Notifications", pendingReminders: "Pending vaccination reminders", noPendingNow: "No pending vaccinations right now.", pendingCountSuffix: "pending", dueFor: "Vaccination due for", doctor: "Doctor", doctorNotAdded: "Doctor not added", dateNotAdded: "Date not added", timeNotAdded: "Time not added", scheduleSoon: "Schedule soon" },
  tracker: { eyebrow: "Health Monitoring", title: "Vaccination Tracker", heroText: "Track upcoming doses, manage reminders, and close completed vaccinations quickly.", pendingDoses: "Pending Doses", dueToday: "Due Today", overdue: "Overdue", completed: "Completed", all: "All", thisWeek: "This Week", loading: "Loading vaccination tracker...", emptyTitle: "No vaccination records in this view", emptyText: "Add cows or assign pending reminders to start tracking doses from the menu.", pending: "Pending", completedCount: "Completed", nextDose: "Next dose", nextDoseMissing: "Next dose date not scheduled yet", allComplete: "All current doses are complete", doctor: "Doctor", doctorMissing: "Not assigned yet", gender: "Gender", age: "Age", milk: "Milk", reminderSetup: "Reminder Setup", pendingDosesInput: "Pending Doses", doctorName: "Doctor Name", dateTime: "Date & Time", saveReminder: "Save Reminder", markComplete: "Mark 1 Dose Complete", dueTodayBadge: "Due Today", upcoming: "Upcoming", completedBadge: "Completed", completeFailed: "Failed to complete vaccination", chooseDateTime: "Please choose a vaccination date and time.", enterDoctorName: "Please enter the doctor name.", saveFailed: "Failed to save vaccination reminder", doctorPlaceholder: "e.g. Dr. Sharma" },
  helpPage: { title: "Help & Support", subtitle: "Find scanner guidance, support contact details, and app information in one place.", scannerIntro: "Follow these steps to get clearer scan results and better detection confidence.", step1Title: "Choose the right cow", step1Text: "Open the dashboard, pick a registered cow, and then start a new scan from Quick Actions.", step2Title: "Upload at least 3 images", step2Text: "Add clear views such as side, neck, back, or legs. More images usually improve scan quality.", step3Title: "Check image quality", step3Text: "Use daylight, keep the cow centered, and make sure the skin area is visible without blur.", step4Title: "Review the result", step4Text: "Compare the scan output with disease information and vaccination history before taking action.", tipTitle: "Best practice", tipText: "If the first scan is unclear, retake photos from different angles instead of reusing the same blurry image.", contactIntro: "These contact details are easy to replace later with your real project support information.", emailLabel: "Email Support", phoneLabel: "Call Support", contactNote: "Update these placeholders in HelpSupport.jsx with your actual email, phone number, or WhatsApp support channel before release.", aboutIntro: "LSDGuard is designed to help farmers organize cow records, monitor vaccinations, and support early disease awareness.", missionLabel: "Mission", missionValue: "Make cattle health tracking easier and faster for farmers using one mobile-friendly workflow.", featuresLabel: "Includes", featuresValue: "Cow records, scan uploads, vaccination tracking, disease information, and profile management.", versionLabel: "Version", backHome: "Back to Home" },
  auth: { brandSub: "AI cattle health scanner", loginVisualTitle: "Protect your herd with AI", loginVisualText: "Detect early disease signs, review scan history, and manage cow health records with a simple workflow built for farmers.", loginPoint1: "AI disease detection in seconds", loginPoint2: "Easy cow health record management", loginPoint3: "Built for mobile-friendly farm usage", welcomeBack: "Welcome back", signInTitle: "Sign in to your account", signInSubtitle: "Continue monitoring your cattle health records.", emailAddress: "Email Address", emailPlaceholder: "farmer@example.com", password: "Password", passwordPlaceholder: "Enter your password", hide: "Hide", show: "Show", continueWith: "or continue with", continueWithGoogle: "Continue with Google", noAccount: "Don't have an account?", createAccountLink: "Create account", signupVisualTitle: "Join farmers using smarter health monitoring", signupVisualText: "Build your profile, verify with OTP, and start tracking scans, village records, and cattle health in one place.", farmers: "Farmers", scans: "Scans", states: "States", accuracy: "Accuracy", createAccount: "Create your account", signupSubtitle: "Set up your farm profile to begin with AI-powered cattle care.", fullName: "Full Name", mobileNumber: "Mobile Number", email: "Email", villageArea: "Village / Area", useMyLocation: "Use My Location", selectRole: "Select Role", farmer: "Farmer", vet: "Vet", verifyWithOtp: "Verify With OTP", enterOtp: "Enter OTP", otpPlaceholder: "Enter OTP", timeRemaining: "Time remaining", resendOtp: "Resend OTP", verifyOtp: "Verify OTP", createPassword: "Create Password", confirmPassword: "Confirm Password", createPasswordPlaceholder: "Create Password", confirmPasswordPlaceholder: "Confirm Password", passwordMismatchInline: "Password does not match, re-enter password", alreadyHaveAccount: "Already have an account?", signInLink: "Sign in", serverError: "Server error", locationNotSupported: "Location not supported", unableToFetchLocation: "Unable to fetch location", locationPermissionDenied: "Location permission denied", fillRequiredCorrectly: "Please fill all required fields correctly", otpVerified: "OTP verified successfully", invalidOtp: "Invalid OTP", verifyOtpFirst: "Please verify OTP first", enterPassword: "Please enter password", passwordRuleAlert: "Password must contain:\n• Minimum 8 characters\n• One uppercase\n• One lowercase\n• One number\n• One special character", passwordRule1: "Minimum 8 characters", passwordRule2: "At least one uppercase letter", passwordRule3: "At least one lowercase letter", passwordRule4: "At least one number", passwordRule5: "At least one special character", passwordsDoNotMatch: "Passwords do not match", accountCreated: "Account created successfully" },
  addCow: { userNotLoggedIn: "User not logged in", photoRequiredTitle: "Photo Required", photoRequiredText: "Please upload a cow photo before submitting.", pendingDateRequiredTitle: "Pending Vaccination Date Required", pendingDateRequiredText: "Please select the date and time for the pending vaccination.", doctorRequiredTitle: "Doctor Name Required", doctorRequiredText: "Please enter the doctor name for the pending vaccination reminder.", cowAddedTitle: "Cow Added", cowAddedText: "Your cow has been added successfully!", somethingWentWrong: "Something went wrong", eyebrow: "Herd Setup", title: "Add Cow Details", heroText: "Register a cow with photo, vaccination data, and health records.", cowPhoto: "Cow Photo *", uploadPhoto: "Upload Photo", cowName: "Cow Name", cowNamePlaceholder: "e.g., Ganga, Laxmi", gender: "Gender *", milkProduction: "Milk Production (Liters per day) *", dateOfBirth: "Date of Birth *", dateHint: "Age will be calculated automatically from date of birth.", vaccinationsDone: "Number of Vaccinations Done *", vaccinationsPending: "Vaccinations To Be Done *", pendingReminder: "Pending Vaccination Reminder", pendingReminderHint: "Add the date, time, and doctor name so the bell reminder can notify the farmer properly.", vaccinationDateTime: "Vaccination Date & Time *", doctorName: "Doctor Name *", doctorNamePlaceholder: "e.g., Dr. Sharma", previousHealthReport: "Previous Health Report (Optional)", uploadPastReport: "Upload Past Health Report (PDF/Image)", addCow: "Add Cow", completeVaccinationDetailsTitle: "Complete vaccination details", completeVaccinationDetailsText: "Please provide both the last vaccination date and doctor name, or leave both blank.", pendingDateRequiredSlot: "Please fill date and time for LSD vaccination {{count}}.", doctorRequiredSlot: "Please fill doctor name for LSD vaccination {{count}}.", basicInfo: "Basic Information", vaccinationStatus: "Lumpy Skin Disease Vaccination Status", lastVaccinationDate: "Last Vaccination Date", lastVaccinationDoctor: "Doctor Name", lastVaccinationHint: "Enter the most recent LSD vaccination date and doctor name. The next vaccination due date will be calculated automatically one year later.", nextVaccinationDue: "Next Vaccination Due", noVaccinationRecord: "No vaccination record yet.", addLastVaccinationDate: "Add the last LSD vaccination date to get a one-year reminder.", invalidVaccinationDate: "Invalid vaccination date.", verifyDateFormat: "Please verify the date format.", notAvailableYet: "Not available yet", invalidDate: "Invalid date", vaccinationDueNow: "Vaccination due now.", nextVaccinationDueIn: "Next vaccination due in {{count}} day.", nextVaccinationDueIn_plural: "Next vaccination due in {{count}} days.", nextVaccinationDueOn: "Next vaccination due on {{date}}.", nextDoseScheduled: "Next dose scheduled after one year from last vaccination.", adding: "Adding..." },
  cowsPage: { confirmDelete: "Are you sure you want to delete this cow?", deleteFailed: "Failed to delete cow", eyebrow: "Cattle Registry", title: "My Cows", heroText: "Review herd members, filter by gender, and open full cow details.", filterTitle: "Filter Herd", filterText: "Switch between all cows, male, or female records.", allCows: "All Cows", emptyTitle: "No cows in this filter", emptyText: "Try another category or add a new cow to grow your herd.", yearsOld: "old" },
  cowDetails: { loading: "Loading cow details...", confirmDeleteScan: "Delete this scan?", eyebrow: "Cow Profile", heroText: "Review health details, documents, and previous scan history.", milkProduction: "Milk Production", healthReport: "Health Report", viewReport: "View Report", scanHistory: "Scan History", scanHistoryText: "Filter scan records by month and year.", noScans: "No scans available for the selected filters.", years: "years", months: "months" },
  diseaseInfo: { eyebrow: "Knowledge Center", title: "Disease Information", heroText: "A quick guide to understanding and responding to Lumpy Skin Disease.", alert: "Early detection helps prevent severe infection and protects your cattle.", whatIsTitle: "What is Lumpy Skin Disease?", whatIsP1: "Lumpy Skin Disease (LSD) is a contagious viral disease affecting cattle. It is caused by the Lumpy Skin Disease Virus (LSDV).", whatIsP2: "The virus commonly spreads through insects such as mosquitoes, ticks, and flies and can lead to fever, skin nodules, weakness, and milk reduction.", symptomsTitle: "Common Symptoms", symptomFever: "Fever", symptomMilkDrop: "Milk drop", symptomSkinNodules: "Skin nodules", symptomWeakness: "Weakness", symptomWateryEyes: "Watery eyes", symptomNasalDischarge: "Nasal discharge", stagesTitle: "Disease Stages", stage1Title: "Stage 1 - Incubation", stage1Text: "Virus enters the body but symptoms are not visible.", stage2Title: "Stage 2 - Early Infection", stage2Text: "Fever begins with watery eyes and nasal discharge.", stage3Title: "Stage 3 - Skin Nodules", stage3Text: "Round lumps appear on neck, legs and back.", stage4Title: "Stage 4 - Severe Stage", stage4Text: "Wounds may become infected and cattle may lose weight.", stage5Title: "Stage 5 - Recovery", stage5Text: "Nodules dry and fall off but scars may remain.", preventionTitle: "Prevention", prevention1: "Vaccinate cattle regularly", prevention2: "Control mosquitoes and flies", prevention3: "Isolate infected animals", prevention4: "Maintain clean cattle shelters", prevention5: "Consult a veterinarian immediately", awarenessTitle: "Awareness", awarenessText: "If you notice unusual skin lumps, fever, or reduced milk production, scan the cow using LSDGuard to detect possible infection early." },
  uploadScan: { uploadedSuccess: "Scan uploaded successfully", uploadFailed: "Upload failed", eyebrow: "Scan Upload", title: "Upload Cow Images", heroText: "Add at least three clear views to improve scan confidence.", sideView: "Side View", neck: "Neck", back: "Back", legs: "Legs", under: "Under", checklist: "Checklist", daylight: "Image taken in daylight", centered: "Cow is centered", clear: "Skin area is clear", uploadedCounter: "Uploaded {{count}} / 3 images required", uploadMore: "Upload {{count}} more image(s)", completeChecklist: "Complete checklist", uploadAndScan: "Upload & Scan", uploadGuide: "Upload Guide", guideText1: "You can upload any 3 images from the available views.", guideText2: "Uploading more images improves scan accuracy.", uploadOrDrag: "Upload or Drag Image" },
  scanCard: { side: "Side", neck: "Neck", back: "Back", legs: "Legs", underBelly: "Under Belly", noImages: "No images available", delete: "Delete", fullScan: "Full Scan" },
  profile: {
    fetchFailed: "Failed to fetch profile", mobileExact: "Mobile number must be exactly 10 digits", updateFailed: "Update Failed", updated: "Profile Updated", serverError: "Server Error", eyebrow: "Account", title: "Edit Profile", heroText: "Keep your farmer details accurate and up to date.", changePhoto: "Change Photo", profileTip: "Profile Tip", profileTipText: "Your email stays fixed for account safety. You can update your display info and village anytime.", saveProfile: "Save Profile",
    // ✅ NEW keys for EditProfile labels
    name: "Full Name", mobile: "Mobile Number", email: "Email Address", location: "Location / Village", saveChanges: "Save Changes", namePlaceholder: "Enter your full name", mobilePlaceholder: "Enter 10-digit mobile number", emailPlaceholder: "Enter your email", locationPlaceholder: "Enter your village or area",
  },
  viewAllCows: { title: "My Cows", empty: "No cows added yet", addCow: "Add Cow" },
  months: { january: "January", february: "February", march: "March", april: "April", may: "May", june: "June", july: "July", august: "August", september: "September", october: "October", november: "November", december: "December" },
  cowCard: { gender: "Gender", age: "Age", years: "years", months: "months", milkProduction: "Milk Production", perDay: "L/day", viewDetails: "View Details" },
  cowNames: { tresti: "Tresti", champa: "Champa", raja: "Raja", krishnaa: "Krishnaa" },
  scanResult: { title: "Scan Result", noResult: "No scan result found. Please upload and scan again.", backToScan: "Back to Scan", animalReport: "Animal Report", diagnosticSummary: "LSDGuard diagnostic summary with signs, remedies, actions, and vet references.", riskLabel: "LSD Risk", date: "Date", stage: "Stage", severity: "Severity", stageAdvanced: "Advanced", stageEarly: "Early", stageLow: "Low", detectedSigns: "Detected Signs", remediesTitle: "Suggested Remedies (Home Care)", remediesNote: "Temporary first-aid. Consult a veterinarian for treatment.", source: "Source", step: "Step", immediateActions: "Immediate Actions", action1: "Call veterinarian within 12 hours", action2: "Isolate the animal immediately from healthy cattle", action3: "Apply insect repellent spray to prevent fly transmission", action4: "Provide clean, fresh water and soft, palatable feed", actionsNote: "Immediate care can prevent spread and save this animal.", nearbyVets: "Nearby Veterinary Experts", nearbyVetsNote: "Curated large-animal vets based on your location. Call to confirm availability.", awayKm: "{{count}} km away", downloadPdf: "Download PDF", viewCow: "View Cow", mild: "Medium", none: "Low", severe: "High", severityModerate: "Moderate", signSevere1: "Multiple skin lesions likely visible", signSevere2: "Urgent isolation recommended", signModerate1: "Elevated body temperature reported", signModerate2: "Significant milk production drop", signMild1: "Early skin changes may be present", signMild2: "Continue monitoring for fever or nodules", signLow1: "No obvious lumpy skin disease pattern detected", signLow2: "Keep observing the cow over the next few days" },
};

const hindi = {
  language: { select: "भाषा चुनें", current: "वर्तमान भाषा", saveHint: "वह भाषा चुनें जिसमें पढ़ना आपके लिए आसान हो।", changed: "पूरे ऐप में भाषा बदल दी गई है।", names: { en: "अंग्रेज़ी", hi: "हिंदी", mr: "मराठी", te: "तेलुगु", ta: "तमिल" } },
  common: { cancel: "रद्द करें", close: "बंद करें", edit: "संपादित करें", farmerProfile: "किसान प्रोफ़ाइल", logout: "लॉग आउट", signIn: "साइन इन", getStarted: "शुरू करें", save: "सहेजें", delete: "हटाएं", loading: "लोड हो रहा है...", back: "वापस", optional: "वैकल्पिक", ok: "ठीक है", male: "नर", female: "मादा", all: "सभी", total: "कुल", owner: "मालिक", age: "उम्र", village: "गांव", role: "भूमिका", month: "महीना", year: "वर्ष", report: "रिपोर्ट", cow: "गाय", cowInitial: "ग" },
  menu: { healthMonitoring: "स्वास्थ्य निगरानी", vaccinationTracker: "टीकाकरण ट्रैकर", diseaseInformation: "रोग जानकारी", notifications: "सूचनाएं", settings: "सेटिंग्स", appearance: "रूप", language: "भाषा", privacy: "गोपनीयता और डेटा", help: "मदद और सहायता", scannerHelp: "स्कैनर कैसे उपयोग करें", contactSupport: "सहायता से संपर्क करें", about: "LSDGuard के बारे में", selectTheme: "थीम चुनें", lightTheme: "लाइट थीम", darkTheme: "डार्क थीम" },
  landing: {
    subtitle: "लम्पी स्किन डिजीज की शुरुआती पहचान",
    badge: "एआई पशु स्वास्थ्य साथी",
    heading1: "जोखिम जल्दी पहचानें।",
    heading2: "हर गाय की बेहतर सुरक्षा करें।",
    text: "LSDGuard किसानों को गायों की तस्वीर स्कैन करने, स्वास्थ्य इतिहास देखने, रोग जानकारी पढ़ने और लम्पी स्किन डिजीज के संकेतों पर जल्दी प्रतिक्रिया देने में मदद करता है।",
    offerTitle: "LSDGuard क्या पेश करता है",
    offerHeading: "स्कैन, रिकॉर्ड और रोग जागरूकता के लिए एक ही ऐप",
    feature1Title: "एआई रोग पहचान",
    feature1Text: "गाय की तस्वीरें अपलोड करें और लम्पी स्किन डिजीज के संभावित संकेत जल्दी जांचें।",
    feature2Title: "स्वास्थ्य इतिहास",
    feature2Text: "पिछले स्कैन, गाय विवरण और टीकाकरण जानकारी एक संगठित प्रवाह में देखें।",
    feature3Title: "रोग जानकारी",
    feature3Text: "लक्षण, चरण और रोकथाम मार्गदर्शन पढ़ें ताकि किसान स्पष्टता से कदम उठा सकें।",
    howTitle: "कैसे स्कैन करें",
    howHeading: "सरल कदम जो किसान आसानी से अपना सकें",
    step1Title: "गाय चुनें",
    step1Text: "नया स्कैन शुरू करने से पहले अपने रिकॉर्ड से एक गाय चुनें।",
    step2Title: "साफ तस्वीरें अपलोड करें",
    step2Text: "विभिन्न शरीर दृश्यों की तस्वीरें जोड़ें ताकि मॉडल बेहतर जांच सके।",
    step3Title: "परिणाम और इतिहास देखें",
    step3Text: "तेज़ कार्रवाई के लिए स्कैन परिणाम को पिछले इतिहास और रोग जानकारी के साथ उपयोग करें।",
    whyTitle: "यह क्यों महत्वपूर्ण है",
    whyHeading: "उन किसानों के लिए बना जो गति और स्पष्टता चाहते हैं",
    list1Title: "शुरुआती चेतावनी सहायता",
    list1Text: "लक्षण अक्सर देर से दिखते हैं। LSDGuard जोखिम जल्दी सतह पर लाने में मदद करता है।",
    list2Title: "किसान और गांव रिकॉर्ड",
    list2Text: "प्रोफ़ाइल, मोबाइल नंबर, गांव और पशु विवरण साथ रखें।",
    list3Title: "मोबाइल-फ्रेंडली वर्कफ़्लो",
    list3Text: "ऐसे डिज़ाइन किया गया कि स्कैनिंग और रिकॉर्ड प्रबंधन फोन पर आसान लगे।",
    readyLabel: "शुरू करने के लिए तैयार?",
    readyHeading: "अपना LSDGuard खाता बनाएं और स्मार्ट तरीके से स्कैनिंग शुरू करें।",
    liveScan: "लाइव एआई स्कैन",
    match: "98% मेल",
    analyzing: "त्वचा पैटर्न का विश्लेषण",
  },
  home: { brandSub: "स्मार्ट झुंड निगरानी", welcomePill: "स्वस्थ झुंड, बेहतर फैसले", welcomeBack: "फिर से स्वागत है", heroText: "एक साफ डैशबोर्ड से स्कैन, टीकाकरण प्रगति और पशु स्वास्थ्य ट्रैक करें।", healthScore: "हेल्थ स्कोर", registeredCows: "पंजीकृत गायें", femaleCows: "मादा गायें", dailySpotlight: "आज की झलक", stableToday: "आज झुंड की स्थिति स्थिर है", vaccinationTracked: "टीकाकरण रिकॉर्ड आपके झुंड में ट्रैक किए गए।", addFirstCow: "स्वास्थ्य ट्रैकिंग, स्कैन इतिहास और अलर्ट शुरू करने के लिए अपनी पहली गाय जोड़ें।", score: "स्कोर", weeklyScans: "साप्ताहिक स्कैन", latestActivity: "नवीनतम गतिविधि", vaccinations: "टीकाकरण", completedShots: "पूरे हुए डोज", pending: "बाकी", needAttention: "ध्यान चाहिए", healthOverview: "स्वास्थ्य अवलोकन", selectCowTitle: "विवरण देखने के लिए गाय चुनें", selectCow: "गाय चुनें", stable: "स्थिर", managedBy: "द्वारा प्रबंधित", milkPerDay: "दूध / दिन", vaccinated: "टीका लगा", careTimeline: "देखभाल समयरेखा", dateOfBirth: "जन्म तिथि", addedOn: "जोड़ा गया", lastUpdated: "आखिरी अपडेट", na: "उपलब्ध नहीं", noCowSelected: "अभी कोई गाय चयनित नहीं है", noCowSelectedText: "सूची से गाय चुनें या नई गाय जोड़कर स्वास्थ्य निगरानी शुरू करें।", addNewCow: "नई गाय जोड़ें", addNewCowHint: "स्वास्थ्य और देखभाल की निगरानी शुरू करने के लिए नई गाय की प्रोफाइल जोड़ें।", inspectCow: "गाय देखें", inspectCowHint: "गाय चुनने, उसकी स्वास्थ्य जानकारी देखने या स्कैन अपलोड करने के लिए Inspect Cow बटन दबाएं।", viewAllCows: "सभी गायें देखें", viewAllCowsHint: "पूरी सूची खोलें और सभी गायों की जानकारी एक ही जगह देखें।", weeklyActivity: "साप्ताहिक गतिविधि", weeklyRhythm: "इस सप्ताह देखभाल की लय", outbreakTitle: "प्रकोप तैयारी", outbreakText: "संभावित चेतावनी संकेत जल्दी पकड़ने के लिए इमेज स्कैन अपडेट रखें।", outbreakBtn: "प्रकोप मानचित्र देखें", quickActions: "त्वरित क्रियाएं", startNewScan: "नया स्कैन शुरू करें", viewPastHistory: "पुराना इतिहास देखें", footerText: "शुरुआती पहचान आपकी देखभाल में हर पशु की रक्षा करती है।", bellNotifications: "बेल सूचनाएं", pendingReminders: "लंबित टीकाकरण रिमाइंडर", noPendingNow: "अभी कोई लंबित टीकाकरण नहीं है।", pendingCountSuffix: "बाकी", dueFor: "टीकाकरण देय है", doctor: "डॉक्टर", doctorNotAdded: "डॉक्टर जोड़ा नहीं गया", dateNotAdded: "तारीख नहीं जोड़ी गई", timeNotAdded: "समय नहीं जोड़ा गया", scheduleSoon: "जल्दी शेड्यूल करें" },
  tracker: { eyebrow: "स्वास्थ्य निगरानी", title: "टीकाकरण ट्रैकर", heroText: "आने वाले डोज ट्रैक करें, रिमाइंडर संभालें और पूरे टीकाकरण जल्दी बंद करें।", pendingDoses: "लंबित डोज", dueToday: "आज देय", overdue: "अतिदेय", completed: "पूर्ण", all: "सभी", thisWeek: "इस सप्ताह", loading: "टीकाकरण ट्रैकर लोड हो रहा है...", emptyTitle: "इस दृश्य में कोई टीकाकरण रिकॉर्ड नहीं है", emptyText: "मेनू से ट्रैकिंग शुरू करने के लिए गाय जोड़ें या लंबित रिमाइंडर सेट करें।", pending: "लंबित", completedCount: "पूर्ण", nextDose: "अगला डोज", nextDoseMissing: "अगली डोज की तारीख अभी तय नहीं है", allComplete: "अभी के सभी डोज पूरे हो चुके हैं", doctor: "डॉक्टर", doctorMissing: "अभी निर्धारित नहीं", gender: "लिंग", age: "उम्र", milk: "दूध", reminderSetup: "रिमाइंडर सेटअप", pendingDosesInput: "लंबित डोज", doctorName: "डॉक्टर का नाम", dateTime: "तारीख और समय", saveReminder: "रिमाइंडर सहेजें", markComplete: "1 डोज पूर्ण करें", dueTodayBadge: "आज देय", upcoming: "आने वाला", completedBadge: "पूर्ण" },
  helpPage: { title: "मदद और सहायता", subtitle: "स्कैनर मार्गदर्शन, सहायता संपर्क और ऐप जानकारी एक ही जगह पर पाएं।", scannerIntro: "बेहतर स्कैन परिणाम और अधिक भरोसेमंद पहचान के लिए इन चरणों का पालन करें।", step1Title: "सही गाय चुनें", step1Text: "डैशबोर्ड खोलें, पंजीकृत गाय चुनें और फिर क्विक एक्शन्स से नया स्कैन शुरू करें।", step2Title: "कम से कम 3 तस्वीरें अपलोड करें", step2Text: "साइड, गर्दन, पीठ या पैर जैसी साफ तस्वीरें जोड़ें। अधिक तस्वीरें सामान्यतः स्कैन गुणवत्ता बढ़ाती हैं।", step3Title: "तस्वीर की गुणवत्ता जांचें", step3Text: "दिन के उजाले का उपयोग करें, गाय को बीच में रखें और त्वचा वाला हिस्सा बिना धुंधलेपन के साफ दिखे।", step4Title: "परिणाम देखें", step4Text: "किसी भी कार्रवाई से पहले स्कैन परिणाम को रोग जानकारी और टीकाकरण इतिहास के साथ मिलाकर देखें।", tipTitle: "बेहतर तरीका", tipText: "यदि पहला स्कैन स्पष्ट न हो तो वही धुंधली तस्वीर दोबारा उपयोग करने के बजाय अलग कोणों से नई तस्वीरें लें।", contactIntro: "इन संपर्क विवरणों को बाद में आपके वास्तविक प्रोजेक्ट समर्थन विवरण से आसानी से बदला जा सकता है।", emailLabel: "ईमेल सहायता", phoneLabel: "कॉल सहायता", contactNote: "रिलीज से पहले HelpSupport.jsx में इन प्लेसहोल्डरों को अपने वास्तविक ईमेल, फोन नंबर या व्हाट्सऐप सहायता चैनल से बदलें।", aboutIntro: "LSDGuard किसानों को गायों के रिकॉर्ड व्यवस्थित करने, टीकाकरण की निगरानी करने और रोग जागरूकता बढ़ाने में मदद करने के लिए बनाया गया है।", missionLabel: "मिशन", missionValue: "एक मोबाइल-फ्रेंडली वर्कफ़्लो के साथ किसानों के लिए पशु स्वास्थ्य ट्रैकिंग को आसान और तेज बनाना।", featuresLabel: "शामिल है", featuresValue: "गाय रिकॉर्ड, स्कैन अपलोड, टीकाकरण ट्रैकिंग, रोग जानकारी और प्रोफ़ाइल प्रबंधन।", versionLabel: "संस्करण", backHome: "होम पर वापस जाएं" },
  auth: { brandSub: "एआई पशु स्वास्थ्य स्कैनर", loginVisualTitle: "एआई के साथ अपने झुंड की रक्षा करें", loginVisualText: "रोग के शुरुआती संकेत पहचानें, स्कैन इतिहास देखें और किसानों के लिए बने आसान वर्कफ़्लो में गायों के स्वास्थ्य रिकॉर्ड संभालें।", loginPoint1: "कुछ सेकंड में एआई रोग पहचान", loginPoint2: "आसान गाय स्वास्थ्य रिकॉर्ड प्रबंधन", loginPoint3: "मोबाइल-फ्रेंडली खेती उपयोग के लिए बनाया गया", welcomeBack: "फिर से स्वागत है", signInTitle: "अपने खाते में साइन इन करें", signInSubtitle: "अपने पशु स्वास्थ्य रिकॉर्ड की निगरानी जारी रखें।", emailAddress: "ईमेल पता", emailPlaceholder: "farmer@example.com", password: "पासवर्ड", passwordPlaceholder: "अपना पासवर्ड दर्ज करें", hide: "छुपाएं", show: "दिखाएं", continueWith: "या इसके साथ जारी रखें", continueWithGoogle: "Google के साथ जारी रखें", noAccount: "क्या आपका खाता नहीं है?", createAccountLink: "खाता बनाएं", signupVisualTitle: "स्मार्ट स्वास्थ्य निगरानी का उपयोग करने वाले किसानों से जुड़ें", signupVisualText: "अपनी प्रोफ़ाइल बनाएं, OTP से सत्यापन करें और स्कैन, गांव रिकॉर्ड और पशु स्वास्थ्य को एक ही जगह ट्रैक करना शुरू करें।", farmers: "किसान", scans: "स्कैन", states: "राज्य", accuracy: "सटीकता", createAccount: "अपना खाता बनाएं", signupSubtitle: "एआई-संचालित पशु देखभाल शुरू करने के लिए अपनी फार्म प्रोफ़ाइल सेट करें।", fullName: "पूरा नाम", mobileNumber: "मोबाइल नंबर", email: "ईमेल", villageArea: "गांव / क्षेत्र", useMyLocation: "मेरा स्थान उपयोग करें", selectRole: "भूमिका चुनें", farmer: "किसान", vet: "पशु चिकित्सक", verifyWithOtp: "OTP से सत्यापित करें", enterOtp: "OTP दर्ज करें", otpPlaceholder: "OTP दर्ज करें", timeRemaining: "शेष समय", resendOtp: "OTP दोबारा भेजें", verifyOtp: "OTP सत्यापित करें", createPassword: "पासवर्ड बनाएं", confirmPassword: "पासवर्ड पुष्टि करें", createPasswordPlaceholder: "पासवर्ड बनाएं", confirmPasswordPlaceholder: "पासवर्ड पुष्टि करें", passwordMismatchInline: "पासवर्ड मेल नहीं खाता, दोबारा दर्ज करें", alreadyHaveAccount: "क्या आपका पहले से खाता है?", signInLink: "साइन इन", serverError: "सर्वर त्रुटि", locationNotSupported: "लोकेशन समर्थित नहीं है", unableToFetchLocation: "लोकेशन प्राप्त नहीं की जा सकी", locationPermissionDenied: "लोकेशन अनुमति अस्वीकृत", fillRequiredCorrectly: "कृपया सभी आवश्यक फ़ील्ड सही भरें", otpVerified: "OTP सफलतापूर्वक सत्यापित हुआ", invalidOtp: "अमान्य OTP", verifyOtpFirst: "कृपया पहले OTP सत्यापित करें", enterPassword: "कृपया पासवर्ड दर्ज करें", passwordRuleAlert: "पासवर्ड में यह होना चाहिए:\n• कम से कम 8 अक्षर\n• एक बड़ा अक्षर\n• एक छोटा अक्षर\n• एक संख्या\n• एक विशेष चिन्ह", passwordRule1: "कम से कम 8 अक्षर", passwordRule2: "कम से कम एक बड़ा अक्षर", passwordRule3: "कम से कम एक छोटा अक्षर", passwordRule4: "कम से कम एक संख्या", passwordRule5: "कम से कम एक विशेष चिन्ह", passwordsDoNotMatch: "पासवर्ड मेल नहीं खाते", accountCreated: "खाता सफलतापूर्वक बना" },
  addCow: { userNotLoggedIn: "उपयोगकर्ता लॉग इन नहीं है", photoRequiredTitle: "फोटो आवश्यक है", photoRequiredText: "जमा करने से पहले कृपया गाय की फोटो अपलोड करें।", pendingDateRequiredTitle: "लंबित टीकाकरण तिथि आवश्यक है", pendingDateRequiredText: "कृपया लंबित टीकाकरण की तारीख और समय चुनें।", doctorRequiredTitle: "डॉक्टर का नाम आवश्यक है", doctorRequiredText: "कृपया लंबित टीकाकरण रिमाइंडर के लिए डॉक्टर का नाम दर्ज करें।", cowAddedTitle: "गाय जोड़ दी गई", cowAddedText: "आपकी गाय सफलतापूर्वक जोड़ दी गई है।", somethingWentWrong: "कुछ गलत हो गया", eyebrow: "झुंड सेटअप", title: "गाय का विवरण जोड़ें", heroText: "फोटो, टीकाकरण डेटा और स्वास्थ्य रिकॉर्ड के साथ गाय पंजीकृत करें।", cowPhoto: "गाय की फोटो *", uploadPhoto: "फोटो अपलोड करें", cowName: "गाय का नाम", cowNamePlaceholder: "जैसे, गंगा, लक्ष्मी", gender: "लिंग *", milkProduction: "दूध उत्पादन (लीटर प्रति दिन) *", dateOfBirth: "जन्म तिथि *", dateHint: "जन्म तिथि से उम्र अपने आप निकाली जाएगी।", vaccinationsDone: "किए गए टीकाकरण की संख्या *", vaccinationsPending: "बाकी टीकाकरण *", pendingReminder: "लंबित टीकाकरण रिमाइंडर", pendingReminderHint: "तारीख, समय और डॉक्टर का नाम जोड़ें ताकि बेल रिमाइंडर किसान को सही से सूचना दे सके।", vaccinationDateTime: "टीकाकरण तिथि और समय *", doctorName: "डॉक्टर का नाम *", doctorNamePlaceholder: "जैसे, डॉ. शर्मा", previousHealthReport: "पिछली स्वास्थ्य रिपोर्ट (वैकल्पिक)", uploadPastReport: "पुरानी स्वास्थ्य रिपोर्ट अपलोड करें (PDF/Image)", addCow: "गाय जोड़ें" },
  cowsPage: { confirmDelete: "क्या आप वाकई इस गाय को हटाना चाहते हैं?", deleteFailed: "गाय हटाई नहीं जा सकी", eyebrow: "पशु रजिस्ट्री", title: "मेरी गायें", heroText: "झुंड के सदस्यों को देखें, लिंग के अनुसार फ़िल्टर करें और पूरी गाय की जानकारी खोलें।", filterTitle: "झुंड फ़िल्टर करें", filterText: "सभी, नर या मादा रिकॉर्ड के बीच बदलें।", allCows: "सभी गायें", emptyTitle: "इस फ़िल्टर में कोई गाय नहीं है", emptyText: "दूसरी श्रेणी चुनें या अपने झुंड को बढ़ाने के लिए नई गाय जोड़ें।", yearsOld: "की उम्र" },
  cowDetails: { loading: "गाय का विवरण लोड हो रहा है...", confirmDeleteScan: "क्या यह स्कैन हटाना है?", eyebrow: "गाय प्रोफ़ाइल", heroText: "स्वास्थ्य विवरण, दस्तावेज़ और पिछला स्कैन इतिहास देखें।", milkProduction: "दूध उत्पादन", healthReport: "स्वास्थ्य रिपोर्ट", viewReport: "रिपोर्ट देखें", scanHistory: "स्कैन इतिहास", scanHistoryText: "महीने और वर्ष के अनुसार स्कैन रिकॉर्ड फ़िल्टर करें।", noScans: "चयनित फ़िल्टर के लिए कोई स्कैन उपलब्ध नहीं है।", years: "वर्ष", months: "महीने" },
  diseaseInfo: { eyebrow: "जानकारी केंद्र", title: "रोग जानकारी", heroText: "लम्पी स्किन डिजीज को समझने और उस पर प्रतिक्रिया देने के लिए एक त्वरित मार्गदर्शिका।", alert: "शुरुआती पहचान गंभीर संक्रमण को रोकने और आपके पशुओं की रक्षा करने में मदद करती है।", whatIsTitle: "लम्पी स्किन डिजीज क्या है?", whatIsP1: "लम्पी स्किन डिजीज (LSD) गायों को प्रभावित करने वाला एक संक्रामक वायरल रोग है। यह लम्पी स्किन डिजीज वायरस (LSDV) से होता है।", whatIsP2: "यह वायरस सामान्यतः मच्छर, टिक और मक्खी जैसे कीटों से फैलता है और बुखार, त्वचा पर गांठें, कमजोरी और दूध में कमी का कारण बन सकता है।", symptomsTitle: "सामान्य लक्षण", symptomFever: "बुखार", symptomMilkDrop: "दूध में कमी", symptomSkinNodules: "त्वचा पर गांठें", symptomWeakness: "कमजोरी", symptomWateryEyes: "आँखों से पानी", symptomNasalDischarge: "नाक से स्राव", stagesTitle: "रोग के चरण", stage1Title: "चरण 1 - ऊष्मायन", stage1Text: "वायरस शरीर में प्रवेश करता है लेकिन लक्षण दिखाई नहीं देते।", stage2Title: "चरण 2 - प्रारंभिक संक्रमण", stage2Text: "बुखार शुरू होता है और आँखों से पानी तथा नाक से स्राव होता है।", stage3Title: "चरण 3 - त्वचा की गांठें", stage3Text: "गर्दन, पैरों और पीठ पर गोल गांठें दिखाई देती हैं।", stage4Title: "चरण 4 - गंभीर अवस्था", stage4Text: "घाव संक्रमित हो सकते हैं और पशु का वजन घट सकता है।", stage5Title: "चरण 5 - रिकवरी", stage5Text: "गांठें सूखकर गिर जाती हैं लेकिन निशान रह सकते हैं।", preventionTitle: "बचाव", prevention1: "पशुओं का नियमित टीकाकरण करें", prevention2: "मच्छरों और मक्खियों को नियंत्रित करें", prevention3: "संक्रमित पशुओं को अलग रखें", prevention4: "पशु शेड साफ रखें", prevention5: "तुरंत पशु चिकित्सक से सलाह लें", awarenessTitle: "जागरूकता", awarenessText: "यदि आप त्वचा पर असामान्य गांठें, बुखार या दूध में कमी देखें, तो संभावित संक्रमण की जल्दी पहचान के लिए LSDGuard से गाय स्कैन करें।" },
  uploadScan: { uploadedSuccess: "स्कैन सफलतापूर्वक अपलोड हुआ", uploadFailed: "अपलोड विफल हुआ", eyebrow: "स्कैन अपलोड", title: "गाय की तस्वीरें अपलोड करें", heroText: "स्कैन भरोसा बढ़ाने के लिए कम से कम तीन साफ दृश्य जोड़ें।", sideView: "साइड व्यू", neck: "गर्दन", back: "पीठ", legs: "पैर", under: "नीचे", checklist: "चेकलिस्ट", daylight: "तस्वीर दिन के उजाले में ली गई है", centered: "गाय बीच में है", clear: "त्वचा का हिस्सा साफ दिख रहा है", uploadedCounter: "{{count}} / 3 तस्वीरें अपलोड की गईं", uploadMore: "और {{count}} तस्वीरें अपलोड करें", completeChecklist: "चेकलिस्ट पूरी करें", uploadAndScan: "अपलोड और स्कैन", uploadGuide: "अपलोड गाइड", guideText1: "उपलब्ध व्यू में से कोई भी 3 तस्वीरें अपलोड कर सकते हैं।", guideText2: "अधिक तस्वीरें अपलोड करने से स्कैन की सटीकता बढ़ती है।", uploadOrDrag: "तस्वीर अपलोड करें या खींचें" },
  scanCard: { side: "साइड", neck: "गर्दन", back: "पीठ", legs: "पैर", underBelly: "पेट के नीचे", noImages: "कोई तस्वीर उपलब्ध नहीं है", delete: "हटाएं", fullScan: "पूरा स्कैन" },
  profile: {
    fetchFailed: "प्रोफ़ाइल प्राप्त नहीं हो सकी", mobileExact: "मोबाइल नंबर ठीक 10 अंकों का होना चाहिए", updateFailed: "अपडेट विफल", updated: "प्रोफ़ाइल अपडेट हो गई", serverError: "सर्वर त्रुटि", eyebrow: "खाता", title: "प्रोफ़ाइल संपादित करें", heroText: "अपने किसान विवरण सही और अद्यतन रखें।", changePhoto: "फोटो बदलें", profileTip: "प्रोफ़ाइल टिप", profileTipText: "खाते की सुरक्षा के लिए आपका ईमेल स्थिर रहता है। आप अपना प्रदर्शन विवरण और गांव कभी भी बदल सकते हैं।", saveProfile: "प्रोफ़ाइल सहेजें",
    // ✅ NEW
    name: "पूरा नाम", mobile: "मोबाइल नंबर", email: "ईमेल पता", location: "स्थान / गांव", saveChanges: "बदलाव सहेजें", namePlaceholder: "अपना पूरा नाम दर्ज करें", mobilePlaceholder: "10 अंकों का मोबाइल नंबर दर्ज करें", emailPlaceholder: "अपना ईमेल दर्ज करें", locationPlaceholder: "अपना गांव या क्षेत्र दर्ज करें",
  },
  viewAllCows: { title: "मेरी गायें", empty: "अभी तक कोई गाय नहीं जोड़ी गई", addCow: "गाय जोड़ें" },
  months: { january: "जनवरी", february: "फ़रवरी", march: "मार्च", april: "अप्रैल", may: "मई", june: "जून", july: "जुलाई", august: "अगस्त", september: "सितंबर", october: "अक्टूबर", november: "नवंबर", december: "दिसंबर" },
  cowCard: { gender: "लिंग", age: "उम्र", years: "वर्ष", months: "महीने", milkProduction: "दूध उत्पादन", perDay: "ली/दिन", viewDetails: "विवरण देखें" },
  cowNames: { tresti: "त्रेस्टी", champa: "चंपा", raja: "राजा", krishnaa: "कृष्णा" },
};

const marathi = {
  language: { select: "भाषा निवडा", current: "सध्याची भाषा", saveHint: "ज्या भाषेत वाचणे सोपे आहे ती निवडा.", changed: "अ‍ॅपची भाषा अद्ययावत केली.", names: { en: "इंग्रजी", hi: "हिंदी", mr: "मराठी", te: "तेलुगू", ta: "तमिळ" } },
  common: { cancel: "रद्द करा", close: "बंद करा", edit: "संपादित करा", farmerProfile: "शेतकरी प्रोफाइल", logout: "लॉग आउट", signIn: "साइन इन", getStarted: "सुरू करा", save: "जतन करा", delete: "हटवा", loading: "लोड होत आहे...", back: "मागे", optional: "ऐच्छिक", ok: "ठीक आहे", male: "नर", female: "मादी", all: "सर्व", total: "एकूण", owner: "मालक", age: "वय", village: "गाव", role: "भूमिका", month: "महिना", year: "वर्ष", report: "अहवाल", cow: "गाय", cowInitial: "ग" },
  menu: { healthMonitoring: "आरोग्य निरीक्षण", vaccinationTracker: "लसीकरण ट्रॅकर", diseaseInformation: "रोग माहिती", notifications: "सूचना", settings: "सेटिंग्स", appearance: "दृश्य", language: "भाषा", privacy: "गोपनीयता व डेटा", help: "मदत व समर्थन", scannerHelp: "स्कॅनर कसा वापरायचा", contactSupport: "सपोर्टशी संपर्क", about: "LSDGuard बद्दल", selectTheme: "थीम निवडा", lightTheme: "लाइट थीम", darkTheme: "डार्क थीम" },
  home: { brandSub: "स्मार्ट कळप निरीक्षण", welcomePill: "निरोगी कळप, स्मार्ट निर्णय", welcomeBack: "परत स्वागत आहे", heroText: "एकाच डॅशबोर्डवरून स्कॅन, लसीकरण प्रगती आणि पशू आरोग्य ट्रॅक करा.", healthScore: "आरोग्य गुण", registeredCows: "नोंदणीकृत गायी", femaleCows: "मादी गायी", dailySpotlight: "दैनिक ठळक बाब", stableToday: "आज कळप स्थिर आहे", vaccinationTracked: "लसीकरण नोंदी तुमच्या कळपात ट्रॅक केल्या.", addFirstCow: "आरोग्य ट्रॅकिंग आणि अलर्ट सुरू करण्यासाठी तुमची पहिली गाय जोडा.", score: "गुण", weeklyScans: "साप्ताहिक स्कॅन", latestActivity: "नवीनतम क्रिया", vaccinations: "लसीकरण", completedShots: "पूर्ण झाले", pending: "प्रलंबित", needAttention: "लक्ष्य हवे", healthOverview: "आरोग्य आढावा", selectCowTitle: "तपशील पाहण्यासाठी गाय निवडा", selectCow: "गाय निवडा", stable: "स्थिर", managedBy: "प्रभारी", milkPerDay: "दूध / दिवस", vaccinated: "लस दिली", careTimeline: "काळजी टाइमलाइन", dateOfBirth: "जन्मतारीख", addedOn: "जोडले", lastUpdated: "शेवटचे अद्यतन", na: "उपलब्ध नाही", noCowSelected: "अजून गाय निवडली नाही", noCowSelectedText: "सूचीतील गाय निवडा किंवा नवीन जोडा आणि निरीक्षण सुरू करा.", addNewCow: "नवी गाय जोडा", addNewCowHint: "आरोग्य आणि काळजी ट्रॅक करण्यासाठी नव्या गायीची प्रोफाइल जोडा.", inspectCow: "गाय तपासा", inspectCowHint: "गाय निवडण्यासाठी, आरोग्य तपशील पाहण्यासाठी किंवा स्कॅन अपलोड करण्यासाठी Inspect Cow बटण वापरा.", viewAllCows: "सर्व गायी पहा", viewAllCowsHint: "संपूर्ण कळपाची यादी उघडा आणि सर्व गायींची माहिती एकाच ठिकाणी पाहा.", weeklyActivity: "साप्ताहिक क्रिया", weeklyRhythm: "या आठवड्यातील काळजी लय", outbreakTitle: "उद्रेक तयारी", outbreakText: "इशारे लवकर दिसण्यासाठी स्कॅन अद्ययावत ठेवा.", outbreakBtn: "उद्रेक नकाशा पाहा", quickActions: "त्वरित कृती", startNewScan: "नवा स्कॅन सुरू करा", viewPastHistory: "भूतकाळातील इतिहास पाहा", footerText: "लवकर ओळख प्रत्येक प्राण्याचे संरक्षण करते.", bellNotifications: "घंटा सूचना", pendingReminders: "प्रलंबित लसीकरण स्मरणपत्रे", noPendingNow: "आता कोणतेही प्रलंबित नाही", pendingCountSuffix: "प्रलंबित", dueFor: "लसीकरण देय", doctor: "डॉक्टर", doctorNotAdded: "डॉक्टर जोडलेला नाही", dateNotAdded: "तारीख नाही", timeNotAdded: "वेळ नाही", scheduleSoon: "लवकर शेड्यूल करा" },
  profile: {
    fetchFailed: "प्रोफाइल मिळवता आली नाही", mobileExact: "मोबाइल नंबर बरोबर 10 अंकांचा असणे आवश्यक आहे", updateFailed: "अपडेट अयशस्वी", updated: "प्रोफाइल अपडेट झाली", serverError: "सर्व्हर त्रुटी", eyebrow: "खाते", title: "प्रोफाइल संपादित करा", heroText: "तुमचे शेतकरी तपशील अचूक आणि अद्ययावत ठेवा.", changePhoto: "फोटो बदला", profileTip: "प्रोफाइल टिप", profileTipText: "खात्याच्या सुरक्षिततेसाठी तुमचा ईमेल कायम राहतो. तुम्ही तुमची माहिती कधीही बदलू शकता.", saveProfile: "प्रोफाइल जतन करा",
    // ✅ NEW
    name: "पूर्ण नाव", mobile: "मोबाइल नंबर", email: "ईमेल पत्ता", location: "स्थान / गाव", saveChanges: "बदल जतन करा", namePlaceholder: "तुमचे पूर्ण नाव प्रविष्ट करा", mobilePlaceholder: "10 अंकी मोबाइल नंबर प्रविष्ट करा", emailPlaceholder: "तुमचा ईमेल प्रविष्ट करा", locationPlaceholder: "तुमचे गाव किंवा क्षेत्र प्रविष्ट करा",
  },
  cowCard: { gender: "लिंग", age: "वय", years: "वर्ष", months: "महिने", milkProduction: "दूध उत्पादन", perDay: "लि/दिवस", viewDetails: "तपशील पाहा" },
  cowNames: { tresti: "त्रेस्टी", champa: "चंपा", raja: "राजा", krishnaa: "कृष्णा" },
};

// Merge Hindi as a base to avoid English fallback, then override with Marathi where provided
const marathiFull = { ...hindi, ...marathi, language: marathi.language };

const baseLanguageNames = {
  en: { en: "English", hi: "Hindi", mr: "Marathi", te: "Telugu", ta: "Tamil" },
  mr: { en: "इंग्रजी", hi: "हिंदी", mr: "मराठी", te: "तेलुगू", ta: "तमिळ" },
  te: { en: "ఆంగ్లం", hi: "హిందీ", mr: "మరాఠీ", te: "తెలుగు", ta: "తమిళం" },
  ta: { en: "ஆங்கிலம்", hi: "இந்தி", mr: "மராத்தி", te: "தெலுங்கு", ta: "தமிழ்" },
};

const localizedLanguageLabels = {
  mr: {
    select: "भाषा निवडा",
    current: "सध्याची भाषा",
    saveHint: "ज्या भाषेत वाचणे सोयीचे आहे ती निवडा.",
    changed: "अॅपची भाषा अपडेट केली आहे.",
  },
  te: {
    select: "భాషను ఎంచుకోండి",
    current: "ప్రస్తుత భాష",
    saveHint: "మీకు సులభంగా చదవగలిగే భాషను ఎంచుకోండి.",
    changed: "యాప్ భాష నవీకరించబడింది.",
  },
  ta: {
    select: "மொழியைத் தேர்வுசெய்க",
    current: "தற்போதைய மொழி",
    saveHint: "உங்களுக்கு வாசிக்க வசதியான மொழியைத் தேர்வுசெய்க.",
    changed: "ஆப்பின் மொழி புதுப்பிக்கப்பட்டது.",
  },
};

function cloneWithLanguage(base, code) {
  return {
    ...base,
    language: {
      ...base.language,
      ...localizedLanguageLabels[code],
      names: baseLanguageNames[code] || baseLanguageNames.en,
    },
  };
}

export const translations = {
  en: english,
  hi: hindi,
  mr: marathiFull,
  te: cloneWithLanguage(english, "te"),
  ta: cloneWithLanguage(english, "ta"),
};

Object.assign(english.auth, {
  forgotPassword: "Forgot password?",
  forgotPasswordTitle: "Reset your password",
  forgotPasswordSubtitle: "Enter your registered email address to receive a verification code.",
  verifyResetCodeTitle: "Enter verification code",
  verifyResetCodeSubtitle: "Type the verification code sent to your email to continue.",
  createNewPasswordTitle: "Create new password",
  createNewPasswordSubtitle: "After verification, set and confirm your new password below.",
  enterValidResetEmail: "Please enter a valid registered email address",
  resetCodeSent: "Verification code sent to your email",
  resetCodeSendFailed: "Failed to send verification code",
  enterVerificationCode: "Please enter the verification code",
  invalidResetCode: "Invalid or expired verification code",
  resetCodeVerified: "Verification code verified successfully",
  resetPasswordFailed: "Failed to reset password",
  passwordResetSuccess: "Password updated successfully. You can now sign in with your new password.",
  sendVerificationCode: "Send Verification Code",
  submitVerificationCode: "Submit Verification Code",
  updatePassword: "Update Password",
  backToSignIn: "Back to Sign In",
  resetCodeSentHint: "Check your inbox, copy the verification code, and enter it here.",
  enterVerificationCodeLabel: "Verification Code",
  verificationCodePlaceholder: "Enter 6-digit code",
  newPasswordReadyHint: "Verification completed. Enter your new password and confirm it below.",
  captchaLabel: "Captcha Verification",
  solveCaptcha: "Enter the code shown below",
  refreshCaptcha: "Refresh",
  captchaPlaceholder: "Enter captcha code",
  invalidCaptcha: "Captcha verification failed. Please try again.",
});

Object.assign(english.common, {
  showLess: "Show less",
  viewAll: "View all",
  loadMore: "Load more",
});

Object.assign(english.home, {
  weeklySummary:
    "Daily care score based on milk, scan symptoms, vaccination status, feeding signals, and movement trends.",
  weeklySummaryToday:
    "Daily care score based on milk, scan symptoms, vaccination status, feeding signals, and movement trends. Today: {{score}}%.",
  dayOverview: "{{day}} overview",
  careScore: "Care score {{score}}%",
  pastHistoryTitle: "All Scan History",
  pastHistorySub: "Filter and open previous scan reports",
});

english.cowReports = {
  loadFailed: "Failed to load reports",
  confirmDeleteReport: "Delete this report?",
  noCowFound: "No cow found",
  reportPageSub: "View doctor and AI-generated reports",
  doctorReport: "Reports examined by doctor",
  noDoctorReport: "No doctor report uploaded",
  aiReports: "Reports generated by app",
  noScans: "No scans yet",
  avgScore: "Avg Score",
};

english.pastHistory = {
  loadFailed: "Failed to load history",
  searchCow: "Search cow",
  noPastScans: "No past scans yet. Upload your first scan to see history here.",
  uploadFirstScan: "Upload Scan",
  viewPdf: "View PDF",
  noPdfFound: "PDF not available",
  openResult: "Open result",
};

Object.assign(hindi.common, {
  showLess: "कम दिखाएं",
  viewAll: "सभी देखें",
  loadMore: "और दिखाएं",
});

Object.assign(hindi.home, {
  weeklySummary:
    "दैनिक देखभाल स्कोर दूध, स्कैन लक्षण, टीकाकरण स्थिति, खाने के संकेत और गतिविधि के आधार पर है।",
  weeklySummaryToday:
    "दैनिक देखभाल स्कोर दूध, स्कैन लक्षण, टीकाकरण स्थिति, खाने के संकेत और गतिविधि के आधार पर है। आज: {{score}}%.",
  dayOverview: "{{day}} का अवलोकन",
  careScore: "देखभाल स्कोर {{score}}%",
  pastHistoryTitle: "सभी स्कैन इतिहास",
  pastHistorySub: "पुरानी स्कैन रिपोर्ट फ़िल्टर करें और खोलें",
});

hindi.cowReports = {
  loadFailed: "रिपोर्ट लोड नहीं हो सकीं",
  confirmDeleteReport: "क्या आप यह रिपोर्ट हटाना चाहते हैं?",
  noCowFound: "कोई गाय नहीं मिली",
  reportPageSub: "डॉक्टर और AI द्वारा बनाई गई रिपोर्ट देखें",
  doctorReport: "डॉक्टर द्वारा जांची गई रिपोर्ट",
  noDoctorReport: "कोई डॉक्टर रिपोर्ट अपलोड नहीं है",
  aiReports: "ऐप द्वारा बनाई गई रिपोर्ट",
  noScans: "अभी कोई स्कैन नहीं है",
  avgScore: "औसत स्कोर",
};

hindi.pastHistory = {
  loadFailed: "इतिहास लोड नहीं हो सका",
  searchCow: "गाय खोजें",
  noPastScans: "अभी तक कोई पुराना स्कैन नहीं है। इतिहास देखने के लिए पहला स्कैन अपलोड करें।",
  uploadFirstScan: "स्कैन अपलोड करें",
  viewPdf: "पीडीएफ देखें",
  noPdfFound: "पीडीएफ उपलब्ध नहीं है",
  openResult: "परिणाम खोलें",
};

Object.assign(marathi.common, {
  showLess: "कमी दाखवा",
  viewAll: "सर्व पहा",
  loadMore: "आणखी दाखवा",
});

Object.assign(marathi.home, {
  weeklySummary:
    "दैनिक काळजी गुण दूध, स्कॅन लक्षणे, लसीकरण स्थिती, खाण्याचे संकेत आणि हालचाल यावर आधारित आहे.",
  weeklySummaryToday:
    "दैनिक काळजी गुण दूध, स्कॅन लक्षणे, लसीकरण स्थिती, खाण्याचे संकेत आणि हालचाल यावर आधारित आहे. आज: {{score}}%.",
  dayOverview: "{{day}} आढावा",
  careScore: "काळजी गुण {{score}}%",
  pastHistoryTitle: "सर्व स्कॅन इतिहास",
  pastHistorySub: "मागील स्कॅन अहवाल फिल्टर करा आणि उघडा",
});

marathi.cowReports = {
  loadFailed: "अहवाल लोड झाले नाहीत",
  confirmDeleteReport: "हा अहवाल हटवायचा का?",
  noCowFound: "गाय आढळली नाही",
  reportPageSub: "डॉक्टर आणि AI तयार केलेले अहवाल पाहा",
  doctorReport: "डॉक्टरांनी तपासलेले अहवाल",
  noDoctorReport: "डॉक्टरांचा अहवाल अपलोड केलेला नाही",
  aiReports: "अॅपने तयार केलेले अहवाल",
  noScans: "अजून स्कॅन नाहीत",
  avgScore: "सरासरी गुण",
};

marathi.pastHistory = {
  loadFailed: "इतिहास लोड झाला नाही",
  searchCow: "गाय शोधा",
  noPastScans: "अजून मागील स्कॅन नाहीत. इतिहास पाहण्यासाठी पहिला स्कॅन अपलोड करा.",
  uploadFirstScan: "स्कॅन अपलोड करा",
  viewPdf: "पीडीएफ पहा",
  noPdfFound: "पीडीएफ उपलब्ध नाही",
  openResult: "निकाल उघडा",
};

marathiFull.cowReports = marathi.cowReports;
marathiFull.pastHistory = marathi.pastHistory;
