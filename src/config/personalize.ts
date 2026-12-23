/**
 * Easy-to-edit default content for Sravani's 20th Birthday Site.
 *
 * To bake your own files permanently into a deployed build:
 * 1. Place your audio file at: public/assets/birthday-music.mp3
 * 2. Place your 4 portrait photos at: public/assets/memory-1.jpg .. memory-4.jpg
 * 3. Edit the text, captions, and letter below (or copy generated config from Personalize).
 */

export interface MemoryItem {
  image: string
  label: string
  note: string
}

export interface LetterConfig {
  paragraphs: string[]
  signature: string
}

export type TypingSpeed = 'gentle' | 'natural' | 'brisk'

export const DEFAULT_BIRTHDAY_DATE = '23 December 2026'

export const DEFAULT_SONG_SRC = '/assets/vaa-senthaazhini.mp3'
export const DEFAULT_SONG_START_SECONDS = 105

export const DEFAULT_MEMORIES: MemoryItem[] = [
  {
    image: '/assets/memory-1.jpg',
    label: 'Pure sunshine',
    note: 'The quiet little things somehow become the brightest memories.',
  },
  {
    image: '/assets/memory-2.jpg',
    label: 'Candid laugh',
    note: 'Some conversations deserve their own comedy show.',
  },
  {
    image: '/assets/memory-3.jpg',
    label: 'Sparkler glow',
    note: 'Little sparks of joy that stay forever.',
  },
  {
    image: '/assets/memory-4.jpg',
    label: 'Brightest soul',
    note: 'A smile that makes every ordinary day feel special.',
  },
]

export const DEFAULT_LETTER: LetterConfig = {
  paragraphs: [
    'Hey Madam! ❤️',
    'Happy Birthday 🥳❤️',
    'Em cheppalo, ela start cheyyalo kuda ardham kaavatledhu. Kaani ee roju neetho konni vishayalu cheppali anipinchindhi.',
    'Nuvvu naa life loki raavadam nijanga nenu marchipoleni vishayam. Manam first matladukunnapudu, intha close avutham ani manalo evaram anukoni undamu. Kaani ala ala mana madhya friendship perigindhi. Teliyakundane naa life lo oka special place sampadinchukunnav.',
    'Life lo chala mandi vastharu, potharu. Konthamandi manatho konni rojulu untaru, inkonthamandi konni memories istharu. Kaani andharilo konthamandi matrame manaki eppatiki gurthundipoye vaallu avutharu. Nuvvu naaku alanti person vi.❤️🤗',
    'Enta mandi naa life loki vachina, nee place ni matram evaru replace cheyyaleru. Adhi eppatiki alane untundhi.',
    'Prathi sari naa feelings cheppakapovachu, ninnu entha value chesthano cheppakapovachu. Kaani andhukani nuvvu naaku important kaadhu ani kaadhu. Konni relationships ki prathisari words avasaram ledhu. Mana madhya unna bond chaalu. ❤️',
    'Mana madhya jarigina chinna chinna conversations, silly fights, random ga navvukune moments, ivanni naaku eppatiki special memories. Appudappudu neetho aadukunta, adhi maatram nee bad luck anuko 😂.',
    'Future lo em jaruguthundho naaku teliyadhu. Evari life lo vaallu busy avvochu, situations maarochu, mana daily conversations kuda taggochu. Kaani okati matram korukuntunna… manam eppatiki strangers la maarakudadhu. Nuv nannu eppatiki marchipokudadhu ani gattiga korukuntunna 🤧.',
    'Nuvvu eppudu ilage happy ga undali. Nee dreams anni nijam avvali. Nuvvu anukunnavi anni achieve cheyyali. Nee face lo aa smile eppudu undali. Life lo enni problems vachina vaatannitini dhairyanga face cheyyali. Nenu Okadini unna ani eppatiki Marchipoku 🤗',
    'Oka vishayam matram eppudu gurthupettuko…',
    'Enta mandi vachina, entha mandi vellina, nee kosam naa life lo oka special place eppatiki untundhi. Aa place ni evaru teesukoleru, evaru replace cheyyaleru.❤️',
    'Once again, Happiest Birthday Madam! 🎂🦋',
    'Eppudu navvuthu undu, happy ga undu. 😂❤️',
    'Birthday ki nenu neetho lekapovochu but nenu eppudu ne low times lo neku thodu ga unta ni marchipoku ❤️🤗 '
  ],
  signature: 'With lots of love and friendship! ❤️',
}
