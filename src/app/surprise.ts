import { Surprise } from './models';

/**
 * ✏️  Everything about Khushu's surprise lives here.
 * Change the words, add songs, swap photos (put files in public/media/) and rebuild.
 */
export const SURPRISE: Surprise = {
  id: 'khushu',
  theme: 'hero',
  name: 'Khushu',
  heroName: 'K-Strike',
  from: "Bhumu Dada",
  signature: "तुझा दादा, भुमू",

  /** Short lines: the first appears on the comic cover. */
  messages: [
    "Another year stronger, faster and cooler.",
    "The family's favourite voice: keep singing, hero.",
    "Best little brother in the whole multiverse.",
  ],

  /** The letter in the "Classified Letter" mission. */
  letter: `प्रिय खुशू,

वाढदिवसाच्या खूप खूप हार्दिक शुभेच्छा!

आपली गोष्ट त्या दोन जुन्या छायाचित्रांपासून सुरू झाली. तू इवलासा होतास आणि मी तुला मिठीत घेतलं होतं. त्या दिवसापासून आजपर्यंत मी तुझा हात कधीच सोडला नाही, आणि पुढेही कधीच सोडणार नाही.

तू माझा फक्त धाकटा भाऊ नाहीस, तर माझा जिवलग मित्र आहेस, माझा सोबती आहेस. आगगाडीतली ती रात्र, धुळवडीचे रंग, गरब्याच्या रात्री, गच्चीवरच्या संध्याकाळी... तुझ्यासोबतचा प्रत्येक क्षण माझ्यासाठी अनमोल आहे. या आठवणी मी आयुष्यभर हृदयात जपून ठेवीन.

तुझा आवाज म्हणजे आपल्या घरातली सगळ्यात गोड गोष्ट आहे. तू गात राहा, मनापासून गात राहा. एक दिवस सारं जग तुझं गाणं ऐकेल, आणि त्या दिवशी मी पहिल्या रांगेत बसून सगळ्यात जोरात टाळ्या वाजवीन.

अजून आपल्याला खूप प्रवास करायचे आहेत, खूप नवी ठिकाणं एकत्र पाहायची आहेत. भविष्याच्या अजून खूप योजना साकार करायच्या आहेत, आपलं उद्याचं जग सुरक्षित करायचं आहे. अजून खूप यश मिळवायचं आहे, आणि प्रत्येक यशाच्या क्षणी मी तुझ्या पाठीशी अभिमानाने उभा असेन.

कधी आयुष्य कठीण वाटलं, कधी वाट हरवल्यासारखी वाटली, तर एवढंच लक्षात ठेव: तुझा दादा नेहमी तुझ्यासोबत आहे. कुठेही, कधीही, काहीही झालं तरी.

माझ्या डोळ्यांत आज आनंदाश्रू आहेत, कारण तू किती मोठा झालास हे पाहून मन भरून येतं. तू माझा अभिमान आहेस, खुशू. तुझ्यावर माझं खूप खूप प्रेम आहे.

पुन्हा एकदा वाढदिवसाच्या अनंत शुभेच्छा!`,

  /** Add songs to unlock the "Mission Playlist": { title, artist, url } */
  songs: [],

  /** Photos in story order. The first `highlights` are "Chapter 0 · Where it all began". */
  photos: [
    "media/00a.jpg",
    "media/00b.jpg",
    "media/01.jpg",
    "media/02.jpg",
    "media/03.jpg",
    "media/04.jpg",
    "media/05.jpg",
    "media/06.jpg",
    "media/07.jpg",
    "media/08.jpg",
    "media/09.jpg",
    "media/10.jpg",
    "media/11.jpg",
    "media/12.jpg",
    "media/13.jpg",
    "media/14.jpg",
    "media/15.jpg",
  ],
  captions: [
    "Chapter 0: the first hug. Our story starts here.",
    "The original squad, long before the missions began.",
    "Origin story, year one. Already plotting something big.",
    "Early training: mastering the serious stare.",
    "First suit. Hero-in-training.",
    "Under the best protection in the family.",
    "Training montage: decoding ancient texts.",
    "Learned to fly. Mostly.",
    "Holi mission: colour-coded and dangerous.",
    "Partners in crime, rooftop division.",
    "Undercover in the flower district.",
    "Night ops at garba. Target: the dance floor.",
    "Haldi day. Too cool to look at the camera.",
    "Formal mode: activated.",
    "The duo. Matching energy, not outfits.",
    "Hero lands at the airport.",
    "Off duty. Recharging on a rock.",
  ],
  highlights: 2,
  /** Which photo is the comic cover (counting from 0). */
  coverIndex: 12,

  videos: [
    { src: "media/train.mp4", poster: "media/train-poster.jpg", caption: "Tape 01: Night train operation" },
    { src: "media/nap.mp4", poster: "media/nap-poster.jpg", caption: "Tape 02: Agent caught sleeping on duty" },
  ],

  /** Optional background music, e.g. 'media/song.mp3'. */
  music: "media/song.mp3",
};

/**
 * The link the QR scan card opens. Leave empty to use the address the site is opened from.
 * Set it to your GitHub Pages address once it's live, e.g. 'https://YOUR-NAME.github.io/khushu-birthday-mission/'.
 */
export const PUBLIC_URL = 'https://bhumzz1810.github.io/comic-birthday-surprise/';
