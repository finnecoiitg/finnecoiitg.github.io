// ALL CONTENT LIVES IN THIS FILE. Edit it on GitHub and the site updates; there is no build step.
//
// Every event, course, project and book has  v: [...]  naming its verticals: quant, capital, defi, trading, content.
// It then shows up under those verticals by itself.
//
// Everywhere:  line = one sentence for the homepage,  about = the description on cards and pages.
//
// Events
//   opens / closes : registration window with timezone, e.g. '2027-07-26T00:00:00+05:30', or null
//   url            : Unstop listing, Google Form or microsite, or null
//   past           : true if it is over and has no closing date
//   rounds         : [['17 Aug', 'Title', 'What happens'], ...]
//   prizes         : [['Winner', '₹1,00,000'], ...]
//   results        : [['Winner', 'Team name'], ...]   shown once filled in
//   art            : the 3D shape that stands for it. Pick the one that says what the event is about:
//                    bot (trading bot), merger (two companies joining), payoff (option payoff), hedge (umbrella over coins),
//                    report (case report), auction (pixel art and hammer), candles, bell, bank, chain, people, money,
//                    trophy, books, laptop, poster, podium, steps, rise, logo. They are built in world.js.
//   photo          : ['file.webp', width, height, 'what it shows'] puts a photo from app/img in place of the 3D shape
//   slide          : true to show it on the homepage (the first three)
// The button changes by itself: Coming soon, then Register now, then View on Unstop.


export const intro = 'We are the finance club of IIT Guwahati. Since 2014 we have taught markets from the ground up, run national competitions, and built things that trade, value and settle.'

// The figures on the homepage.
export const summary = [
  ['8,885', 'registrations for our last four competitions'],
  ['₹5,00,000', 'in prize pools in 2026'],
  ['7', 'companies have sponsored our events'],
  ['8', 'free courses, open to anyone'],
]
// What people say, on the homepage under Events, Courses or Projects. Real words only, with the person's consent:
//   { about: 'events', quote: 'What they said.', name: 'Full name', role: 'QuantStorm 2026, IIT Delhi' }
// Nothing is shown until there is at least one.
export const testimonials = []

// The story on the About page. art: the 3D shape beside each one.
export const proud = [
  { big: '8,885', text: 'registrations for our last four competitions', small: 'QuantStorm, MnAnalyse and the Options Hackathon, on Unstop, 2025 and 2026.', art: 'people' },
  { big: 'Jane Street and Optiver', text: 'title sponsors of QuantStorm 2026', small: 'With QRT as associate sponsor. We ran it with the quant clubs of IIT Delhi and IIT Bombay.', art: 'floor' },
  { big: '₹5,00,000', text: 'in prize pools in one year', small: 'Across three national competitions in 2026.', art: 'money' },
  { big: 'Gold and bronze', text: 'at the Inter IIT Tech Meet', small: 'Gold in 2023 and bronze in 2022, for work in quantitative finance.', art: 'podium', link: ['#achievements', 'See our achievements'] },
]
export const facts4 = [
  ['2014', 'The year we began'],
  ['100+', 'Institutions that have sent people to our events'],
  ['8', 'Free courses, open to anyone'],
  ['1', 'Mutual fund, run by students'],
]
// Each partner's 3D symbol is in shapes.js under the same first word.
export const partners = [
  ['jane', 'Jane Street', 'Title sponsor, QuantStorm'], ['optiver', 'Optiver', 'Title sponsor, QuantStorm'], ['qrt', 'QRT', 'Associate sponsor, QuantStorm'],
  ['upstox', 'Upstox', 'Fundamental Analysis Bootcamp'], ['aqua', 'AQUA', 'Options Hackathon'], ['finshots', 'Finshots', 'Prize partner, MnAnalyse'], ['sapiens', 'Skilled Sapiens', 'Prize partner, MnAnalyse'],
  ['iitb', 'Quant Club, IIT Bombay', 'Partner club, QuantStorm'], ['qatc', 'QATC, IIT Delhi', 'Partner club, QuantStorm'],
]

// won: by our members. hosted: at our events. ran: events themselves.
// img: a file in app/img with its width and height, or leave it out and name a 3D shape in art. link: where anyone can check it.
const li = 'https://www.linkedin.com/posts/', mna = li + 'finance-and-economics-club-iitg_mnanalyse2026-financeandeconomicsclub-activity-7498645985670299648-x6I2'
export const achievements = [
  { group: 'won', rank: 'Gold', name: 'Inter IIT Tech Meet', year: '2023', text: 'First among 19 IITs in the QuantInsti problem on price-action trading in Indian equities, as announced by the club.',
    img: ['inter-iit-2023-report.webp', 799, 1130, 'First page of the team’s report on price-action trading'], link: [li + 'harshkatara_this-a-moment-of-celebration-for-me-and-my-activity-7030806130142420992-zayW', 'Announcement on LinkedIn'] },
  { group: 'won', rank: '5th in the world', name: 'Creative Shock', year: '2022', text: 'The best finish by an IIT Guwahati team in this social business competition. Rethyam Gupta, Himank Gupta, Shashwat Pandey and Khushi Tongia.',
    img: ['creative-shock-2022.webp', 900, 887, 'Creative Shock, social business conference'], link: [li + 'finance-and-economics-club-iitg_business-opportunity-team-activity-6993309005100003329-aeeE', 'Announcement on LinkedIn'] },
  { group: 'won', rank: 'Bronze', name: 'Inter IIT Tech Meet', year: '2022', text: 'Won by the Quant team.', art: 'bell', link: ['https://github.com/finnecoiitg/finnecoiitg.github.io/blob/88da1705abedbed147290e1fcaf115d4e8baf2e6/teams.html', 'Club website, December 2022'] },
  { group: 'hosted', rank: 'Winners', name: 'MnAnalyse', year: '2026', text: 'Team Marvel won: Bhumi Malhotra, Arya Asthana, Jahnavi Singh and Divya Gupta. Provider came second, Pain and Company third.',
    img: ['mnanalyse-2026-results.webp', 900, 1125, 'MnAnalyse 2026 results poster'], link: [mna, 'Results on LinkedIn'] },
  { group: 'hosted', rank: 'Second place', name: 'Options Hackathon', year: '2026', text: 'Team Last Commit from Nirma University: Preetansh Devpura, Aditya Jain, Vraj Talati and Jenil Paghdar.', art: 'hedge', link: ['https://cse.nirmauni.ac.in/?p=14513', 'Nirma University’s report'] },
  { group: 'ran', rank: '2,118 registered', name: 'QuantStorm', year: '2026', text: 'Run with the quant clubs of IIT Delhi and IIT Bombay. Jane Street and Optiver were title sponsors.',
    img: ['quantstorm-2026.webp', 900, 1125, 'QuantStorm 2026 poster with its sponsors'], link: ['https://unstop.com/hackathons/quantstorm-iit-guwahati-1733840', 'Listing on Unstop'] },
  { group: 'ran', rank: '3,075 registered', name: 'MnAnalyse', year: '2025', text: 'Our biggest event so far by registrations.', art: 'report', link: ['https://unstop.com/competitions/mnanalyse-2025-premier-mergers-acquisitions-case-competition-iit-guwahati-1528026', 'Listing on Unstop'] },
]

// people: [['Name', 'Role'], ...] appears on the vertical's page once filled in.
export const verticals = [
  {
    id: 'quant', line: 'Pricing, portfolios and simulation.', name: 'Quant', art: 'bell',
    about: 'Quant puts numbers on risk. The team prices options, builds portfolios and tests ideas on real data before trusting them. It is one of the club’s largest teams and won bronze at Inter IIT 2022.',
    work: [['Option pricing', 'Binomial trees, Black-Scholes and the Greeks'], ['Portfolio optimisation', 'Balancing return against risk across assets'], ['Simulation', 'Modelling how prices move, and how wrong a model can be']],
    people: [],
  },
  {
    id: 'capital', line: 'Reading companies and valuing them.', name: 'Capital', art: 'bank',
    about: 'Capital studies businesses. The team reads annual reports, values companies and decides what is worth owning. It started in 2019 and runs a student mutual fund.',
    work: [['Fundamental analysis', 'Reading a company through its statements and ratios'], ['Valuation', 'DCF models, multiples and what a business is worth'], ['Fund management', 'Investing and managing a portfolio as a team']],
    people: [],
  },
  {
    id: 'defi', line: 'Smart contracts, tokens and dApps.', name: 'De-Fi', art: 'chain',
    about: 'De-Fi builds finance without the bank in the middle. Members go from what a block is to deploying their own contracts on a test network. The team was founded in 2022.',
    work: [['Smart contracts', 'Writing and testing Solidity'], ['Tokens', 'ERC-20 coins and NFTs, built from scratch'], ['dApps', 'Front ends that talk to a deployed contract']],
    people: [],
  },
  {
    id: 'trading', line: 'Strategies, backtests and bots.', name: 'Trading', art: 'candles',
    about: 'Trading turns a view on the market into rules. The team designs strategies, backtests them and writes bots to run them.',
    work: [['Strategies', 'Spreads, straddles and when each one pays'], ['Backtesting', 'Checking an idea against past prices'], ['Bots', 'Code that makes a market without you']],
    people: [],
  },
  {
    id: 'content', line: 'Writing, social media and design.', name: 'Content and Design', art: 'poster',
    about: 'Content and Design explains finance to everyone else. The team writes our blog, runs our Instagram and LinkedIn, and gives every event its look.',
    work: [['Writing', 'Essays on markets and the economy, on Medium'], ['Social media', 'Short, clear posts on Instagram and LinkedIn'], ['Design', 'Posters, results and everything you see around an event']],
    people: [],
  },
]

export const events = [
  {
    id: 'options-hackathon-2027', name: 'Options Hackathon', kind: 'Hackathon', year: '2027', v: ['quant', 'trading'], art: 'payoff',
    opens: null, closes: null, url: null,
    line: 'Begins when the Introductory Options course ends.',
    about: 'The hackathon that follows the Introductory Options course. Everything you need is taught in its 14 days, so the course is the best way to prepare. Dates and the problem statement are still to come.',
    facts: [['Prize pool', '₹1,00,000'], ['Prepare with', 'Introductory Options']], rounds: [], prizes: [], who: '', results: [],
  },
  {
    id: 'quantstorm-2026', name: 'QuantStorm', kind: 'Competition', year: '2026', v: ['quant', 'trading'], art: 'bot', slide: true,
    opens: null, closes: '2026-08-16T23:59:00+05:30',
    url: 'https://unstop.com/hackathons/quantstorm-iit-guwahati-1733840',
    line: 'Build a trading bot. Then trade live at IIT Bombay.',
    about: 'A national market-making competition, run with QATC, IIT Delhi and Quant Club, IIT Bombay. You enter alone, send in a bot to play the market online, and the best qualify to trade in person at IIT Bombay.',
    facts: [['Registered', '2,118'], ['Prize pool', '₹2,50,000'], ['Title sponsors', 'Jane Street, Optiver']],
    rounds: [['17 Aug', 'Trading games', 'Submit a bot that plays a two-player market game on its own. Only your final submission counts.'], ['25 Sep', 'Market simulation', 'In person at IIT Bombay. A realistic market that keeps changing, and tests how quickly you decide. About 40 places.']],
    prizes: [['Winner', '₹1,00,000'], ['Second', '₹60,000'], ['Third', '₹40,000'], ['Fourth', '₹30,000'], ['Fifth', '₹20,000']],
    who: 'Undergraduates in India, entering individually.', results: [],
  },
  {
    id: 'mnanalyse-2026', name: 'MnAnalyse', kind: 'Case competition', year: '2026', v: ['capital'], art: 'merger', slide: true,
    opens: '2026-07-26T00:00:00+05:30', closes: '2026-08-03T00:30:00+05:30',
    url: 'https://unstop.com/competitions/mnanalyse-2026-premier-mergers-acquisitions-case-competition-iit-guwahati-1721899',
    line: 'One real merger. Your team makes the case.',
    about: 'Our mergers and acquisitions case competition, held every year since 2022. Teams clear a quiz, take apart a real deal, and write up what they would do. The ten best present to a jury.',
    facts: [['Registered', '2,221'], ['Prize pool', '₹2,00,000'], ['Team size', '3 to 5']],
    rounds: [['1 Aug', 'Quiz', 'An online test of what you know about mergers and acquisitions.'], ['14 Aug', 'Case report', 'Analyse a real M&A case and submit a detailed report.'], ['17 Aug', 'Final', 'The top ten teams present online. Judged on insight, depth and clarity.']],
    prizes: [['Winner', '₹20,500'], ['Second', '₹12,500'], ['Third', '₹7,500'], ['Next 20 teams', 'Uplearn subscriptions']],
    who: 'College students from any discipline. Teams can mix colleges.', results: [['Winner', 'Team Marvel'], ['Second', 'Provider'], ['Third', 'Pain and Company']],
  },
  {
    id: 'options-hackathon-2026', name: 'Options Hackathon', kind: 'Hackathon', year: '2026', v: ['quant', 'trading'], art: 'hedge', slide: true,
    opens: '2026-01-03T00:00:00+05:30', closes: '2026-01-14T09:00:00+05:30',
    url: 'https://unstop.com/hackathons/introductory-options-hackathon-iit-guwahati-1617905',
    line: 'Price it, hedge it, defend it. Made for beginners.',
    about: 'A first hackathon in options, run with AQUA. Teams work the way a trading desk does: estimate fair prices, read the Greeks, find the risk and propose a hedge. No trading experience needed.',
    facts: [['Registered', '1,471'], ['Prize pool', '₹50,000'], ['Team size', '2 to 4']],
    rounds: [['9 Jan', 'Problem released', 'A problem set on option pricing, the Greeks and basic hedging.'], ['16 Jan', 'Solutions due', 'Send a document, slides or code. Clear reasoning matters most.'], ['20 Jan', 'Final', 'The top ten teams present to a panel and take questions.']],
    prizes: [['Winner', '₹22,500'], ['Second', '₹15,000'], ['Third', '₹12,500']],
    who: 'Students from any discipline. Teams can mix colleges.', results: [['Second', 'Team Last Commit']],
  },
  {
    id: 'mnanalyse-2025', name: 'MnAnalyse', kind: 'Case competition', year: '2025', v: ['capital'], art: 'report',
    opens: null, closes: '2025-08-05T08:00:00+05:30',
    url: 'https://unstop.com/competitions/mnanalyse-2025-premier-mergers-acquisitions-case-competition-iit-guwahati-1528026',
    line: 'A quiz, a case report, and ten teams in the final.',
    about: 'The 2025 edition drew 3,075 registrations. Teams of up to four took a quiz, wrote a report on a real merger, and ten of them defended it in front of a jury.',
    facts: [['Registered', '3,075'], ['Team size', '1 to 4']],
    rounds: [['1 Aug', 'Quiz', 'Five days to take an online test on mergers and acquisitions.'], ['15 Aug', 'Case report', 'A detailed report on a real M&A case study.'], ['22 Aug', 'Final', 'The top ten teams present online to the jury.']],
    prizes: [], who: 'College students from any discipline. Teams can mix colleges.', results: [],
  },
  {
    id: 'de-mint', name: 'De-Mint', kind: 'Workshop', year: '', v: ['defi'], art: 'auction', slide: true, past: true,
    opens: null, closes: null, url: null,
    line: 'Design an NFT, mint it, auction it. Three days.',
    about: 'A three-day workshop with the Fine Arts Club, IIT Guwahati. Artists and coders designed their own NFTs, put them on a blockchain, and sold them at an auction.',
    facts: [['Length', '3 days'], ['With', 'Fine Arts Club']],
    rounds: [['First', 'Design', 'A workshop on making the artwork.'], ['Then', 'Mint', 'Putting it on a blockchain.'], ['Last', 'Auction', 'Selling what you made.']],
    prizes: [], who: '', results: [],
  },
]

// syllabus: [['Title', 'What it covers'], ...], one per day.
// Give a course  daily: { start, days }  and it leads the Courses page while it runs, with a
// countdown to the next day. It also takes the place in the menu bar when no registration is dated.
export const courses = [
  {
    id: 'introductory-options', name: 'Introductory Options', length: '14 days', v: ['quant', 'trading'],
    line: 'Options from the ground up, one short lesson every morning.',
    about: 'Options from the ground up, for people with no finance background. A new day opens every morning at 9:00 with short readings and videos, and mentors answer questions on WhatsApp.',
    facts: [['Level', 'Beginner'], ['Each day', '2 or 3 topics'], ['Checkpoints', '2, in Python']],
    url: 'https://finnecoiitg.github.io/introductory-options-2026/', daily: { start: '2026-12-23T09:00:00+05:30', days: 14 },
    syllabus: [['Introduction to derivatives', 'What derivatives are, forwards and futures, swaps'], ['Options and key terms', 'Terminology, types of options, mark-to-market'], ['Calls, puts and payoffs', 'Payoff diagrams and moneyness'], ['American and exotic options', 'Early exercise, exotics, put-call parity'], ['Pricing and the binomial model', 'How an option gets its price'], ['Black-Scholes-Merton', 'The model and a summary of pricing'], ['Checkpoint 1', 'Python assignment and quiz'], ['Delta and Gamma', 'How the price follows the stock'], ['Theta, Vega and volatility', 'Time decay and implied volatility'], ['Bullish spreads', 'Bull call, bull put, call ratio back spread'], ['Bearish spreads', 'Bear put, bear call, put ratio back spread'], ['Straddles and strangles', 'Trading movement in either direction'], ['Butterflies and max pain', 'Betting on calm, and max pain theory'], ['Checkpoint 2', 'Python assignment and quiz']],
  },
  {
    id: 'profit-plus', name: 'Profit+', length: '6 days', v: ['trading'], art: 'candles',
    line: 'A first course in trading, from how markets work to managing risk.',
    about: 'A first course in trading, for people who have never placed a trade. It goes from how markets work to managing risk and your own nerves, and ends with a strategy you present. First run in September 2026.',
    facts: [['Level', 'Beginner'], ['Ends with', 'A trading challenge']],
    url: 'https://profitplus-fec.vercel.app/',
    syllabus: [['Market foundation', 'How markets and trading work'], ['Technical analysis', 'Candlesticks, support, resistance and indicators'], ['Trading strategy', 'Turning a view into rules'], ['Risk management', 'Stop-losses and position sizing'], ['Trading psychology', 'Discipline when money is at stake'], ['Final challenge', 'Build a strategy and present it']],
  },
  {
    id: 'fundamental-analysis-bootcamp', name: 'Fundamental Analysis Bootcamp', length: '15 days', v: ['capital'], art: 'report',
    line: 'Read financial statements and finish with your own DCF model.',
    about: 'Known as FAB. Learn to read financial statements, judge whether a stock is worth its price, and finish by building your own DCF model. The 2026 batch ran from 23 June to 14 July, with a session by Upstox.',
    facts: [['Level', 'Beginner'], ['Quizzes', '3'], ['Ends with', 'A capstone project']],
    url: 'https://fab-2026-beta.vercel.app',
    syllabus: [['Market lens', 'Fundamental and technical analysis, top down and bottom up'], ['Annual reports', 'Finding your way round one, and the P&L'], ['Balance sheet', 'Assets, liabilities and equity'], ['Cash flow', 'The statement and types of financing'], ['Ownership', 'Shareholding pattern and the auditor’s report'], ['Returns', 'Profitability and return ratios'], ['Operations', 'Leverage, efficiency and working capital'], ['Growth', 'Efficiency and growth ratios'], ['Multiples', 'Industry PE, PEG and EV/EBITDA'], ['Valuation', 'What it is and the main methods'], ['DCF basics', 'Foundations and choosing assumptions'], ['Free cash flow', 'Calculating and forecasting it'], ['WACC', 'Finding the discount rate'], ['Terminal value', 'Basics and assumptions'], ['Your DCF', 'Building the model and testing its sensitivity']],
  },
  {
    id: 'blockbase', name: 'BlockBase', length: '8 days', v: ['defi'],
    line: 'From first principles to a deployed app, with your own token on the way.',
    about: 'From first principles to a working, deployed app in eight days. You write smart contracts from day three, launch your own token on day six, and build a dApp by yourself at the end.',
    facts: [['Level', 'Beginner'], ['Language', 'Solidity'], ['Ends with', 'Your own dApp']],
    url: 'https://finnecoiitg.github.io/Blockbase/',
    syllabus: [['What is a blockchain?', 'Hashing, blocks, nodes and consensus'], ['Ethereum', 'The EVM, accounts, gas and wallets'], ['Solidity basics', 'Your first contract: types, functions and state'], ['Data structures', 'Arrays, structs, mappings, events and modifiers'], ['ERC-20 tokens', 'Build a coin with minting, burning and a supply cap'], ['A real network', 'Deploy to Sepolia and verify on Etherscan'], ['Front end', 'Connect a web page to your contract with ethers.js'], ['Capstone', 'Build, deploy and demo a complete dApp']],
  },
  {
    id: 'corporate-finance-essentials', name: 'Corporate Finance Essentials', length: '12 days', v: ['capital'],
    line: 'How companies raise money and choose where to spend it.',
    about: 'How companies raise money, what it costs them, and how they choose where to spend it. Twelve days of readings, from how markets work through to M&A and investment banking.',
    facts: [['Level', 'Beginner'], ['Quizzes', '2']],
    url: 'https://finnecoiitg.github.io/Corporate-Finance-Essentials/',
    syllabus: [['Finance and markets', 'Saving, investing, liquidity and types of market'], ['Capital markets', 'Long-term financing through equity and debt'], ['Market efficiency', 'The three forms of EMH and their critics'], ['Investment funds', 'Mutual funds, ETFs, pension funds, AIFs and PMS'], ['Banking', 'Types of banks and accounts'], ['NBFCs and microlending', 'Credit beyond banks, and how the RBI regulates it'], ['Risk and return', 'Volatility, diversification and VaR'], ['CAPM and cost of capital', 'Beta, the market line and WACC'], ['Financial metrics', 'Sharpe, Sortino and Jensen’s alpha'], ['Time value and ratios', 'Discounting, liquidity and profitability'], ['Raising capital', 'Debt, equity and capital structure'], ['M&A and valuation', 'Asset management, synergies and investment banking']],
  },
  {
    id: 'web3-unveiled', name: 'Web 3.0 Unveiled', length: '7 days', v: ['defi'],
    line: 'A shorter first look at blockchain, Web3 and DeFi.',
    about: 'A shorter first look at blockchain, Web3 and DeFi. Set up a wallet, learn enough Solidity to be useful, and finish with a small decentralised app.',
    facts: [['Level', 'Beginner'], ['Ends with', 'A dApp project']],
    url: 'https://finnecoiitg.github.io/Web-3.0-Unveiled/',
    syllabus: [['Getting started', 'Programming basics, blockchain and Web3'], ['Ethereum', 'Setting up a wallet and the Remix IDE'], ['Solidity', 'First steps, gas and mining'], ['Proof of work', 'How Bitcoin works'], ['More Solidity', 'Going further, and proof of stake'], ['The web side', 'An introduction to HTML and CSS'], ['Project', 'Develop your own dApp']],
  },
  {
    id: 'valuation-project', name: 'Valuation Project', length: '5 weeks', v: ['capital'], art: 'rise',
    line: 'Five weeks from how an IPO works to a full company valuation.',
    about: 'A guided project written by our own members. Start with how an IPO works and spend five weeks getting to a full valuation of a company.',
    facts: [['Level', 'Beginner to advanced'], ['Format', 'Project']],
    url: 'https://drive.google.com/drive/folders/18NzG6p2SeaeChCshi31d32ay3JF_gYje', syllabus: [],
  },
  {
    id: 'foundation-of-finance', name: 'Foundation of Finance', length: '12 videos', v: ['capital'], art: 'books',
    line: 'Twelve videos for when finance is completely new to you.',
    about: 'The place to begin if finance is completely new to you. Twelve videos, each with an assignment, to take at your own pace.',
    facts: [['Level', 'Beginner'], ['Assignments', '12']],
    url: 'https://drive.google.com/drive/folders/12M1GSw5yspgTidXfbSqbTmruw6KmKkwE', syllabus: [],
  },
]

const gh = 'https://github.com/finnecoiitg/'
// demo: the small working model beside each project. monte | frontier | spread | pairs | bands | chain, or null
export const projects = [
  { id: 'option-pricing', name: 'Monte Carlo Option Pricing', v: ['quant'], art: 'walks', demo: 'monte', tag: 'JPMC Quant Challenge, 2022',
    line: 'Simulates thousands of futures to price an option.',
    about: 'What is an option worth when its payoff depends on the whole path of a price? Our challenge entry simulates thousands of futures with log-normal, Student-t and CIR models, then averages what each one pays.',
    url: gh + 'Derivative-Modelling---JPMC-Quant-Challenge-2022' },
  { id: 'portfolio-optimiser', name: 'Portfolio Optimiser', v: ['quant'], art: 'rise', demo: 'frontier', tag: 'Python app',
    line: 'Finds the best return for the risk you can live with.',
    about: 'Pick your stocks and it finds the mix with the best return for the risk you can live with. Built on modern portfolio theory and CAPM.',
    url: gh + 'PortfolioOptimsation' },
  { id: 'bank-nifty-strategies', name: 'Bank Nifty Strategies', v: ['quant', 'trading'], art: 'options', demo: 'spread', tag: 'Options strategies',
    line: 'Two options strategies, run on a month of Bank Nifty data.',
    about: 'A bull call spread and a delta-hedged short strangle, coded and run on a month of Bank Nifty futures and options data.',
    url: gh + 'Options-Course-Final-Assignment' },
  { id: 'pair-trading', name: 'Pair Trading', v: ['trading', 'quant'], art: 'market', demo: 'pairs', tag: 'HCLTech and TCS',
    line: 'Trades the gap between two stocks that usually move together.',
    about: 'Two stocks that usually move together drift apart. Sell the one that is ahead, buy the one behind, and wait. The notebook tests bank and IT stocks to find pairs worth trading.',
    url: gh + 'Technical-Indicators' },
  { id: 'technical-indicators', name: 'Technical Indicators', v: ['trading'], art: 'crowd', demo: 'bands', tag: '22 notebooks',
    line: 'Bollinger Bands, MACD, RSI and more, worked out from raw prices.',
    about: 'Bollinger Bands, MACD, RSI, Ichimoku, SuperTrend and more, each worked out from raw prices by members and turned into a signal.',
    url: gh + 'Technical-Indicators' },
  { id: 'blockbase-contracts', name: 'BlockBase', v: ['defi'], art: 'mint', demo: 'chain', tag: 'Solidity',
    line: 'A voting contract, a to-do list and an ERC-20 token.',
    about: 'The contracts behind our blockchain course: a to-do list, a voting contract and an ERC-20 token, ready to deploy on a test network.',
    url: gh + 'Blockbase' },
]

export const posts = [
  { name: 'Is the Silicon Sky Falling?', date: 'December 2025', url: 'https://feciitg.medium.com/is-the-silicon-sky-falling-0d05681107f0' },
  { name: 'Real Estate for $10? Welcome to the RWA Revolution', date: 'October 2025', url: 'https://feciitg.medium.com/real-estate-for-10-welcome-to-the-rwa-revolution-2f7113d61b57' },
  { name: 'The RBI Lens: a Regulator’s Review', date: 'July 2025', url: 'https://feciitg.medium.com/the-rbi-lens-a-regulators-review-5fd81d2a5ee5' },
  { name: 'Tariffs, Tactics, and Trade Wars', date: 'May 2025', url: 'https://feciitg.medium.com/tariffs-tactics-and-trade-wars-the-trump-doctrine-explained-9ec5b5d03894' },
]

export const books = [
  { name: 'Algo Trading', about: 'Where to start with quantitative finance and algorithmic trading.', v: ['quant', 'trading'], url: 'https://drive.google.com/file/d/1VzP0H3u6KtVwoxviZDeu_EJGY2Gt5aLI/view' },
  { name: 'Fundamental Analysis', about: 'Twelve days of material on how investors choose a company.', v: ['capital'], url: 'https://drive.google.com/drive/folders/1bwEXEPk3r21l-O03upqkOP1CMYZ1p0JJ' },
  { name: 'Auction Theory', about: 'A project prompt on game theory and how auctions are designed.', v: ['quant'], url: 'https://docs.google.com/presentation/d/1hc3P_kFoYtvMCP5NHP-GNPfQnaOOQNYiHZO0mLIezmM/edit' },
  { name: 'MnAnalyse 2022', about: 'The original case prompt from our first M&A competition.', v: ['capital'], url: 'https://drive.google.com/file/d/1eMwffu6LHQs9wECONQGzv8ugDmEwfaLy/view' },
  { name: 'Free Books', about: 'A folder of finance books, collected by the club.', v: ['quant', 'capital', 'defi', 'trading'], url: 'https://drive.google.com/drive/folders/1hDq92ES8ZjbUYNTdsCbfGBknutBVG3h1' },
]

export const social = [
  ['Instagram', 'https://www.instagram.com/fec_iitg/'],
  ['LinkedIn', 'https://www.linkedin.com/company/finance-and-economics-club-iitg/'],
  ['Medium', 'https://feciitg.medium.com/'],
  ['YouTube', 'https://www.youtube.com/channel/UCnDlqT39NuuEV99wWARu3TQ'],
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
  if (e.syllabus) return { state: 'closed', label: '', button: 'Open the course', until: null } // a course you can take any time
  const o = e.opens && Date.parse(e.opens), c = e.closes && Date.parse(e.closes)
  if (e.past || (c && now >= c)) return { state: 'closed', label: '', button: 'View on Unstop', until: null }
  if (o && now < o) return { state: 'soon', label: 'Opens in', button: 'Coming soon', until: o }
  if ((o || c) && e.url) return { state: 'open', label: c ? 'Closes in' : 'Open now', button: 'Register now', until: c || null } // no link, no button
  return { state: 'soon', label: '', button: 'Coming soon', until: null }
}
export const liveCourse = () => courses.find((c) => c.daily && status(c).state === 'live')
// What the menu bar shows: open registration first, then a dated opening, then the running course.
export function headline() {
  const all = events.map((e) => ({ e, s: status(e) })).sort((a, b) => (a.s.until || Infinity) - (b.s.until || Infinity))
  return (all.find((q) => q.s.state === 'open') || all.find((q) => q.s.state === 'soon' && q.s.until))?.e || liveCourse() || all.find((q) => q.s.state === 'soon')?.e || null
}
