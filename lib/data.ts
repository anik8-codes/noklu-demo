// All placeholder content lives here. Swap names, numbers and prices in this file only.
export const PRICE = 420;
export const MAX_DARE = 80;

export type Milestone = { n: number; reward: string };
export type City = { name: string; lon: number; lat: number; date: string; side: 'l' | 'r'; line: string };
export type FlavourId = 'pulp' | 'currant' | 'lychee';
export type Flavour = { id: FlavourId; name: string; flavour: string; kind: string; hook: string; taste: string; ing: string; sweet: number; tangy: number };
export type Dare = { text: string; by: string; city: string; tag?: 'event' | 'milestone'; note?: string; mine?: boolean };
export type Order = { no: string; name: string; phone: string; qty: number; rank: number };

export const MILESTONES: Milestone[] = [
  { n: 100, reward: 'Free stickers' },
  { n: 250, reward: 'Antakshari livestream' },
  { n: 500, reward: 'Horn gets remixed' },
  { n: 1000, reward: 'Gulaabo goes disco' },
  { n: 2500, reward: 'Roadside boyband gig' },
  { n: 5000, reward: 'Free jelly mela' },
];

// side: which side of the pin its label sits on
export const CITIES: City[] = [
  { name: 'Jammu', lon: 74.86, lat: 32.73, date: '2 Jan', side: 'l', line: 'Flag-off. Gulaabo gets her first nimbu-mirchi.' },
  { name: 'Dharamshala', lon: 76.32, lat: 32.22, date: '3 Jan', side: 'r', line: 'Momos versus jelly, at altitude.' },
  { name: 'Amritsar', lon: 74.87, lat: 31.63, date: '5 Jan', side: 'l', line: 'Kulcha first, jelly for dessert.' },
  { name: 'Delhi', lon: 77.21, lat: 28.61, date: '7 Jan', side: 'r', line: 'Campus crawl. Honk if you see us.' },
  { name: 'Jaipur', lon: 75.79, lat: 26.91, date: '9 Jan', side: 'l', line: "A truck artist paints Gulaabo's back." },
  { name: 'Kota', lon: 75.86, lat: 25.18, date: '10 Jan', side: 'r', line: 'Study break, sponsored by jelly.' },
  { name: 'Ahmedabad', lon: 72.57, lat: 23.02, date: '12 Jan', side: 'l', line: 'Kites up, pouches out.' },
  { name: 'Vadodara', lon: 73.18, lat: 22.31, date: '13 Jan', side: 'r', line: 'Open-air concert. Bring your worst voice.' },
  { name: 'Mumbai', lon: 72.88, lat: 19.08, date: '15 Jan', side: 'l', line: 'Free pouches at Marine Drive, at sunrise.' },
  { name: 'Pune', lon: 73.86, lat: 18.52, date: '17 Jan', side: 'r', line: 'Gulaabo takes on a Pune parking spot.' },
  { name: 'Goa', lon: 74.0, lat: 15.4, date: '18 Jan', side: 'l', line: 'Beach day. Jelly on jelly.' },
  { name: 'Bangalore', lon: 77.59, lat: 12.97, date: '21 Jan', side: 'l', line: 'Homecoming, stuck at Silk Board.' },
  { name: 'Pondicherry', lon: 79.81, lat: 11.94, date: '23 Jan', side: 'r', line: 'Bonjour, auto-anna.' },
  { name: 'Kochi', lon: 76.27, lat: 9.93, date: '25 Jan', side: 'l', line: 'Gulaabo tries to board a ferry.' },
  { name: 'Thiruvananthapuram', lon: 76.94, lat: 8.52, date: '27 Jan', side: 'l', line: 'One last wash before the finish.' },
  { name: 'Kanyakumari', lon: 77.54, lat: 8.09, date: '28 Jan', side: 'r', line: 'End of the road. Start of the party.' },
];
export const LAST = CITIES.length - 1;

export const FLAVOURS: Flavour[] = [
  { id: 'pulp', name: 'Pulp Fiction', flavour: 'Orange', kind: 'Hydration jelly', hook: 'Orange, with a plot twist.', taste: 'Loud, sunny orange. Sweet at first, tangy by the end.', ing: 'Water, konjac, orange flavour, sweetener', sweet: 4, tangy: 4 },
  { id: 'currant', name: 'Electric Currant', flavour: 'Black Currant', kind: 'Energy jelly', hook: 'For the 4 pm version of you.', taste: 'Dark, jammy black currant with a sharp little spark.', ing: 'Water, konjac, black currant flavour, sweetener', sweet: 3, tangy: 5 },
  { id: 'lychee', name: 'Cheeky Lychee', flavour: 'Lychee', kind: 'Vitamin jelly', hook: 'Soft, floral, a bit of a flirt.', taste: 'Juicy lychee, like the fruit was already peeled for you.', ing: 'Water, konjac, lychee flavour, sweetener', sweet: 5, tangy: 2 },
];

export const DARES: Dare[] = [
  { text: 'Hand out pouches at Marine Drive at sunrise', by: 'Riya', city: 'Mumbai', tag: 'event', note: 'Mumbai, 15 Jan' },
  { text: 'Name the auto after the 1,000th buyer', by: 'Kabir', city: 'Pune', tag: 'milestone', note: 'Joined the 1,000 goal' },
  { text: 'Get a truck artist to paint the back of the auto', by: 'Zoya', city: 'Jaipur', tag: 'event', note: 'Jaipur, 9 Jan' },
  { text: 'Ask a chaiwala to rate all three flavours', by: 'Dev', city: 'Delhi' },
  { text: 'Speak only in film dialogues for a whole day', by: 'Meher', city: 'Kochi' },
];
export const DARE_IDEAS = [
  'Race a cycle-rickshaw and lose on purpose',
  'Get an entire wedding baraat to try the jelly',
  'Let a traffic cop pick the next song',
  'Teach one uncle the jelly dance',
];
export const DEMO_ORDER = { no: 'GLB-0999', phone: '9876543210' };
