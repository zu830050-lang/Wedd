export type Language = 'en' | 'ur';

export interface WeddingCopy {
  langLabel: string;
  loadingText: string;
  notFoundTitle: string;
  notFoundBody: string;
  notFoundButton: string;
  welcomeSubheading: string;
  coupleNames: string;
  mishal: string;
  ampersand: string;
  hassan: string;
  tapToOpen: string;
  bismillah: string;
  bismillahTranslation: string;
  mainBlessing: string;
  mainInvitationLine: string;
  mainHonoredLine: string;
  scrollHint: string;
  mehndiKicker: string;
  mehndiTitle: string;
  mehndiSubtitle: string;
  mehndiDate: string;
  mehndiTime: string;
  mehndiVenueLabel: string;
  mehndiVenueTitle: string;
  mehndiAddressLines: string[];
  baratKicker: string;
  baratTitle: string;
  baratSubtitle: string;
  baratDate: string;
  baratTime: string;
  baratVenueLabel: string;
  baratVenueTitle: string;
  baratAddressLines: string[];
  directionsCta: string;
  countdownSectionTitle: string;
  countdownSectionSubtitle: string;
  countdownMehndiLabel: string;
  countdownBaratLabel: string;
  countdownTimezoneNote: string;
  countdownCompletedMehndi: string;
  countdownCompletedBarat: string;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  closingMessage: string;
  closingRegards: string;
  closingCouple: string;
  closingFamilies: string;
  contactHeading: string;
  contactSubheading: string;
  replayButton: string;
  generalGuestGreeting: string;
  demoPreviewNotice: string;
  adminLinkLabel: string;
}

export const WEDDING_COPY: Record<Language, WeddingCopy> = {
  en: {
    langLabel: 'اردو',
    loadingText: 'Unfolding your wedding invitation...',
    notFoundTitle: 'Invitation Not Found',
    notFoundBody:
      'We could not locate an invitation matching this link. Please verify the personalized link sent to you via WhatsApp or contact our family.',
    notFoundButton: 'View General Invitation',
    welcomeSubheading: 'You are cordially invited to celebrate the wedding of',
    coupleNames: 'Mishal & Hassan',
    mishal: 'MISHAL',
    ampersand: '&',
    hassan: 'HASSAN',
    tapToOpen: 'Tap to Open Your Invitation',
    bismillah: 'بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْم',
    bismillahTranslation: 'BISMILLAH-IR-RAHMAN-IR-RAHEEM',
    mainBlessing: 'With the blessings of Allah and the love of our families,',
    mainInvitationLine: 'We joyfully invite you to celebrate the wedding of',
    mainHonoredLine:
      'Your presence and blessings will make our celebrations even more special.',
    scrollHint: 'Scroll to view celebration details',
    mehndiKicker: 'WITH THE BLESSINGS OF ALLAH WE JOYFULLY INVITE YOU TO',
    mehndiTitle: 'Mehndi',
    mehndiSubtitle: 'An Evening of Henna, Dholki & Marigold Lights',
    mehndiDate: 'Thursday, 21 January 2027',
    mehndiTime: '8:00 PM',
    mehndiVenueLabel: 'Venue',
    mehndiVenueTitle: 'At Home',
    mehndiAddressLines: ['Mohallah Shamas Abad, Street 6', 'Gujranwala, Pakistan'],
    baratKicker: 'TOGETHER WITH THEIR FAMILIES WE JOYFULLY INVITE YOU TO THE',
    baratTitle: 'Barat',
    baratSubtitle: 'The Royal Wedding Ceremony & Banquet',
    baratDate: 'Friday, 22 January 2027',
    baratTime: '7:00 PM',
    baratVenueLabel: 'Venue',
    baratVenueTitle: 'The Thistle Hotel & Banquet Hall',
    baratAddressLines: ['Gujranwala, Pakistan'],
    directionsCta: 'Get Directions',
    countdownSectionTitle: 'Counting the Moments',
    countdownSectionSubtitle: 'Until our celebrations commence in Gujranwala',
    countdownMehndiLabel: 'Mehndi Evening',
    countdownBaratLabel: 'Barat Celebration',
    countdownTimezoneNote: 'Pakistan Standard Time (Asia/Karachi)',
    countdownCompletedMehndi: 'The Mehndi celebrations have joyfully commenced.',
    countdownCompletedBarat: 'Alhamdulillah, the Barat ceremony has arrived.',
    days: 'Days',
    hours: 'Hours',
    minutes: 'Minutes',
    seconds: 'Seconds',
    closingMessage: 'Your presence will make our celebrations even more special.',
    closingRegards: 'With love and warm regards,',
    closingCouple: 'Mishal & Hassan',
    closingFamilies: 'and their families',
    contactHeading: 'Contact Details',
    contactSubheading: 'For assistance or directions, please reach out to our family',
    replayButton: 'Replay Invitation',
    generalGuestGreeting: 'Honored Guest',
    demoPreviewNotice: 'Sample Invitation Preview',
    adminLinkLabel: 'Host Portal',
  },
  ur: {
    langLabel: 'English',
    loadingText: 'آپ کا دعوت نامہ تیار کیا جا رہا ہے...',
    notFoundTitle: 'دعوت نامہ دستیاب نہیں',
    notFoundBody:
      'اس لنک سے متعلق کوئی دعوت نامہ نہیں مل سکا۔ براہِ کرم واٹس ایپ پر بھیجا گیا لنک دوبارہ چیک کریں یا ہمارے اہلِ خانہ سے رابطہ کریں۔',
    notFoundButton: 'عمومی دعوت نامہ دیکھیں',
    welcomeSubheading: 'آپ کو پُرخلوص دعوت دی جاتی ہے کہ آپ شادی کی تقریب میں شریک ہوں',
    coupleNames: 'مشعل اور حسن',
    mishal: 'مشعل',
    ampersand: 'اور',
    hassan: 'حسن',
    tapToOpen: 'دعوت نامہ کھولنے کے لیے یہاں چھوئیں',
    bismillah: 'بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْم',
    bismillahTranslation: 'اللہ کے نام سے جو بڑا مہربان نہایت رحم والا ہے',
    mainBlessing: 'اللہ تعالیٰ کی رحمتوں اور ہمارے خاندانوں کی محبتوں کے ساتھ،',
    mainInvitationLine: 'ہم آپ کو شادی کی پرمسرت تقریب میں شرکت کی پُرخلوص دعوت دیتے ہیں',
    mainHonoredLine: 'آپ کی آمد اور دعائیں ہماری خوشیوں کو مزید خاص بنا دیں گی۔',
    scrollHint: 'تقریبات کی تفصیلات دیکھنے کے لیے نیچے جائیں',
    mehndiKicker: 'اللہ تعالیٰ کے فضل و کرم سے آپ کو پُرخلوص دعوت دی جاتی ہے',
    mehndiTitle: 'تقریبِ مہندی',
    mehndiSubtitle: 'رنگِ حنا، ڈھولکی اور گیندے کے پھولوں کی شام',
    mehndiDate: 'جمعرات، 21 جنوری 2027',
    mehndiTime: 'رات 8:00 بجے',
    mehndiVenueLabel: 'مقام',
    mehndiVenueTitle: 'رہائش گاہ',
    mehndiAddressLines: ['محلہ شمس آباد، گلی نمبر 6', 'گوجرانوالہ، پاکستان'],
    baratKicker: 'دونوں خاندانوں کی جانب سے پُرخلوص دعوت نامہ',
    baratTitle: 'تقریبِ بارات',
    baratSubtitle: 'شاہانہ تقریبِ رخصتی و ضیافتِ طعام',
    baratDate: 'جمعہ، 22 جنوری 2027',
    baratTime: 'شام 7:00 بجے',
    baratVenueLabel: 'مقام',
    baratVenueTitle: 'دی تھسل ہوٹل اینڈ بینکوئٹ ہال',
    baratAddressLines: ['گوجرانوالہ، پاکستان'],
    directionsCta: 'راستہ دیکھیں',
    countdownSectionTitle: 'خوشیوں کے منتظر لمحات',
    countdownSectionSubtitle: 'گوجرانوالہ میں ہماری تقریبات کے آغاز تک',
    countdownMehndiLabel: 'تقریبِ مہندی',
    countdownBaratLabel: 'تقریبِ بارات',
    countdownTimezoneNote: 'پاکستان کے معیاری وقت کے مطابق',
    countdownCompletedMehndi: 'الحمد للہ، مہندی کی خوشیوں کا آغاز ہو چکا ہے۔',
    countdownCompletedBarat: 'الحمد للہ، بارات کی مبارک گھڑی آ پہنچی ہے۔',
    days: 'دن',
    hours: 'گھنٹے',
    minutes: 'منٹ',
    seconds: 'سیکنڈ',
    closingMessage: 'آپ کی شرکت ہماری خوشیوں کو دوبالا کر دے گی۔',
    closingRegards: 'محبتوں اور دعاؤں کے ساتھ،',
    closingCouple: 'مشعل اور حسن',
    closingFamilies: 'اور دونوں خاندان',
    contactHeading: 'رابطے کی تفصیلات',
    contactSubheading: 'کسی بھی رہنمائی یا معلومات کے لیے ہمارے اہلِ خانہ سے رابطہ کریں',
    replayButton: 'دعوت نامہ دوبارہ دیکھیں',
    generalGuestGreeting: 'معزز مہمان',
    demoPreviewNotice: 'نمونہ دعوت نامہ',
    adminLinkLabel: 'میزبان پورٹل',
  },
};
