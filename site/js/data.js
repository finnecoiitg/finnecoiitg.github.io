// ALL CONTENT LIVES IN THIS FILE. Edit it on GitHub and the site updates; there is no build step.
//
// Every event, course and book has  v: [...]  naming its verticals: quant, capital, defi, trading.
//
// Events
//   opens / closes : registration window with timezone, e.g. '2027-07-26T00:00:00+05:30', or null
//   url            : Unstop listing, Google Form or microsite, or null
//   past           : true if it is over and has no closing date
//   rounds         : [['17 Aug', 'What happens'], ...]
//   results        : [['Winner', 'Team name'], ['Runner-up', 'Team name']]
//   art            : logo | merge | market | options | mint | rise | code
//   slide          : true to show it on the homepage
// The button changes by itself: Coming soon, then Register now, then View on Unstop.

export const C = { ink: '#0c0f0c', white: '#ffffff', green: '#63bb54' }

// The three grounds a page can stand on. cells: the two colours of its picture.
const onWhite = { bg: C.white, on: C.ink, cells: [C.green, C.ink] }
const onGreen = { bg: C.green, on: C.ink, cells: [C.ink, C.white] }
const onInk = { bg: C.ink, on: C.white, cells: [C.green, C.white] }

// people: [['Name', 'Role'], ...] appears on the Team page once filled in.
export const verticals = [
  { id: 'quant', name: 'Quant', art: 'options', ...onInk, line: 'Option pricing and portfolio optimisation. Bronze at Inter IIT 2022.', people: [] },
  { id: 'capital', name: 'Capital', art: 'rise', ...onGreen, line: 'Fundamental analysis and valuation. Runs a student mutual fund.', people: [] },
  { id: 'defi', name: 'De-Fi', art: 'mint', ...onWhite, line: 'Solidity, smart contracts and blockchain development.', people: [] },
  { id: 'trading', name: 'Trading', art: 'market', ...onInk, line: 'Trading strategies, bots and backtesting.', people: [] },
]

export const events = [
  {
    id: 'options-hackathon-2027', name: 'Options Hackathon', kind: 'Hackathon', year: '2027', v: ['quant', 'trading'], art: 'options', ...onGreen,
    opens: null, closes: null, url: null,
    line: 'Begins when the Introductory Options course ends.',
    facts: [['Prize pool', '₹1,00,000']], rounds: [], results: [],
  },
  {
    id: 'quantstorm-2026', name: 'QuantStorm', kind: 'Competition', year: '2026', v: ['quant', 'trading'], art: 'market', slide: true, ...onWhite,
    opens: null, closes: '2026-08-16T23:59:00+05:30',
    url: 'https://unstop.com/hackathons/quantstorm-iit-guwahati-1733840',
    line: 'Build a trading bot. Then trade live at IIT Bombay.',
    facts: [['Registered', '2,118'], ['Prize pool', '₹2,50,000'], ['Title sponsors', 'Jane Street, Optiver'], ['With', 'QATC, IIT Delhi and Quant Club, IIT Bombay']],
    rounds: [['17 Aug', 'Trading games, online'], ['25 Sep', 'Market simulation, IIT Bombay']], results: [],
  },
  {
    id: 'mnanalyse-2026', name: 'MnAnalyse', kind: 'Competition', year: '2026', v: ['capital'], art: 'merge', slide: true, ...onGreen,
    opens: '2026-07-26T00:00:00+05:30', closes: '2026-08-03T00:30:00+05:30',
    url: 'https://unstop.com/competitions/mnanalyse-2026-premier-mergers-acquisitions-case-competition-iit-guwahati-1721899',
    line: 'One real merger. Your team makes the case.',
    facts: [['Registered', '2,221'], ['Prize pool', '₹2,00,000'], ['Team size', '3 to 5']],
    rounds: [['1 Aug', 'Quiz'], ['14 Aug', 'Case report'], ['17 Aug', 'Final, top 10 teams']], results: [],
  },
  {
    id: 'options-hackathon-2026', name: 'Options Hackathon', kind: 'Hackathon', year: '2026', v: ['quant', 'trading'], art: 'options', slide: true, ...onInk,
    opens: '2026-01-03T00:00:00+05:30', closes: '2026-01-14T09:00:00+05:30',
    url: 'https://unstop.com/hackathons/introductory-options-hackathon-iit-guwahati-1617905',
    line: 'Price it, hedge it, defend it. Made for beginners.',
    facts: [['Registered', '1,471'], ['Prize pool', '₹50,000'], ['Team size', '2 to 4'], ['With', 'AQUA']],
    rounds: [['9 Jan', 'Problem released'], ['16 Jan', 'Solutions due'], ['20 Jan', 'Final, top 10 teams']], results: [],
  },
  {
    id: 'mnanalyse-2025', name: 'MnAnalyse', kind: 'Competition', year: '2025', v: ['capital'], art: 'merge', ...onWhite,
    opens: null, closes: '2025-08-05T08:00:00+05:30',
    url: 'https://unstop.com/competitions/mnanalyse-2025-premier-mergers-acquisitions-case-competition-iit-guwahati-1528026',
    line: 'A quiz, a case report, and ten teams in the final.',
    facts: [['Registered', '3,075'], ['Team size', '1 to 4']],
    rounds: [['1 Aug', 'Quiz'], ['15 Aug', 'Case report'], ['22 Aug', 'Final, top 10 teams']], results: [],
  },
  {
    id: 'de-mint', name: 'De-Mint', kind: 'Workshop', year: '', v: ['defi'], art: 'mint', slide: true, past: true, ...onWhite, cells: [C.ink, C.green],
    opens: null, closes: null, url: null,
    line: 'Design an NFT, mint it, auction it. Three days.',
    facts: [['With', 'Fine Arts Club, IIT Guwahati']], rounds: [], results: [],
  },
]

// Give a course  daily: { start, days }  and it leads the Courses page while it runs, with a
// countdown to the next day. It also takes the homepage strip when no registration is dated.
export const courses = [
  { name: 'Introductory Options', length: '14 days', v: ['quant', 'trading'], line: 'Derivatives from the ground up, one topic a day. Two checkpoints in Python.', url: 'https://finnecoiitg.github.io/introductory-options-2026/', daily: { start: '2026-12-23T09:00:00+05:30', days: 14 } },
  { name: 'Fundamental Analysis Bootcamp', length: '15 days', v: ['capital'], line: 'Read an annual report, then build a DCF model from it.', url: 'https://fab-2026-beta.vercel.app' },
  { name: 'BlockBase', length: '8 days', v: ['defi'], line: 'From what a blockchain is to deploying your own dApp.', url: 'https://finnecoiitg.github.io/Blockbase/' },
  { name: 'Corporate Finance Essentials', length: '12 days', v: ['capital'], line: 'How companies raise money and decide where to spend it.', url: 'https://finnecoiitg.github.io/Corporate-Finance-Essentials/' },
  { name: 'Web 3.0 Unveiled', length: '7 days', v: ['defi'], line: 'Blockchain and Web3 basics, with a dApp at the end.', url: 'https://finnecoiitg.github.io/Web-3.0-Unveiled/' },
  { name: 'Valuation Project', length: '5 weeks', v: ['capital'], line: 'From the basics of an IPO to valuing a company.', url: 'https://drive.google.com/drive/folders/18NzG6p2SeaeChCshi31d32ay3JF_gYje' },
  { name: 'Foundation of Finance', length: '12 videos', v: ['capital'], line: 'Twelve videos and twelve assignments for complete beginners.', url: 'https://drive.google.com/drive/folders/12M1GSw5yspgTidXfbSqbTmruw6KmKkwE' },
]

// size: [thickness, height] of the book on the shelf
export const books = [
  { name: 'Algo Trading', kind: 'Reading list', v: ['quant', 'trading'], size: [1.1, 86], bg: C.ink, on: C.white, url: 'https://drive.google.com/file/d/1VzP0H3u6KtVwoxviZDeu_EJGY2Gt5aLI/view' },
  { name: 'Fundamental Analysis', kind: '12 days of reading', v: ['capital'], size: [1.35, 96], bg: C.white, on: C.ink, url: 'https://drive.google.com/drive/folders/1bwEXEPk3r21l-O03upqkOP1CMYZ1p0JJ' },
  { name: 'Auction Theory', kind: 'Project prompt', v: ['quant'], size: [0.9, 80], bg: C.ink, on: C.white, url: 'https://docs.google.com/presentation/d/1hc3P_kFoYtvMCP5NHP-GNPfQnaOOQNYiHZO0mLIezmM/edit' },
  { name: 'MnAnalyse 2022', kind: 'Case prompt', v: ['capital'], size: [1, 74], bg: C.white, on: C.ink, url: 'https://drive.google.com/file/d/1eMwffu6LHQs9wECONQGzv8ugDmEwfaLy/view' },
  { name: 'Free Books', kind: 'PDF collection', v: ['quant', 'capital', 'defi', 'trading'], size: [1.5, 100], bg: C.ink, on: C.white, url: 'https://drive.google.com/drive/folders/1hDq92ES8ZjbUYNTdsCbfGBknutBVG3h1' },
]

export const social = [
  ['Instagram', 'https://www.instagram.com/fec_iitg/'],
  ['LinkedIn', 'https://www.linkedin.com/company/finance-and-economics-club-iitg/'],
  ['Medium', 'https://feciitg.medium.com/'],
  ['YouTube', 'https://www.youtube.com/channel/UCnDlqT39NuuEV99wWARu3TQ'],
  ['Alumni', 'https://finnecoiitg.github.io/alumnipage.html'],
]

/* ---- below here is logic, not content ---- */

// state: soon | open | live | closed, with the words and the moment to count down to
export function status(e, now = Date.now()) {
  if (e.daily) {
    const t0 = Date.parse(e.daily.start), day = Math.floor((now - t0) / 864e5) + 1, n = e.daily.days
    if (day > n) return { state: 'closed', label: '', button: 'Open the course', until: null, day: n }
    if (day === n) return { state: 'live', label: `Day ${n} is open`, button: 'Open the course', until: null, day }
    const d = Math.max(0, day)
    return { state: 'live', label: `Day ${d + 1} opens in`, button: 'Open the course', until: t0 + d * 864e5, day: d }
  }
  const o = e.opens && Date.parse(e.opens), c = e.closes && Date.parse(e.closes)
  if (e.past || (c && now >= c)) return { state: 'closed', label: '', button: 'View on Unstop', until: null }
  if (o && now < o) return { state: 'soon', label: 'Opens in', button: 'Coming soon', until: o }
  if ((o || c) && e.url) return { state: 'open', label: c ? 'Closes in' : 'Open now', button: 'Register now', until: c || null } // no link, no button
  return { state: 'soon', label: '', button: 'Coming soon', until: null }
}
export const liveCourse = () => courses.find((c) => c.daily && status(c).state === 'live')
// The homepage strip: open registration first, then a dated opening, then the running course.
export function headline() {
  const all = events.map((e) => ({ e, s: status(e) })).sort((a, b) => (a.s.until || Infinity) - (b.s.until || Infinity))
  return (all.find((q) => q.s.state === 'open') || all.find((q) => q.s.state === 'soon' && q.s.until))?.e || liveCourse() || all.find((q) => q.s.state === 'soon')?.e || null
}
