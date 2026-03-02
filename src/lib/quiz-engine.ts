import { getAllChapters, type Chapter, type Lesson } from "./content";

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  chapterNum: number;
  chapterName: string;
}

export interface QuizResult {
  date: string;
  chapterNum: number | "all";
  score: number;
  total: number;
  percentage: number;
}

interface ExtractedConcept {
  term: string;
  definition: string;
  chapterNum: number;
  chapterName: string;
}

function extractDefinitions(lesson: Lesson, chapter: Chapter): ExtractedConcept[] {
  const concepts: ExtractedConcept[] = [];
  const content = lesson.content;

  // Pattern 1: "Term\nDefinition text" after "Definitions" header
  const defSectionMatch = content.match(/Definitions?\n([\s\S]*?)(?=\n\n[A-Z]|\n(?:How|What|Why|When|The |Most |For |In |If |As |A ))/g);
  if (defSectionMatch) {
    for (const section of defSectionMatch) {
      const lines = section.split("\n").filter((l) => l.trim());
      for (let i = 1; i < lines.length - 1; i += 2) {
        const term = lines[i]?.trim();
        const def = lines[i + 1]?.trim();
        if (term && def && term.length < 60 && def.length > 15 && !def.startsWith("Example")) {
          concepts.push({
            term,
            definition: def,
            chapterNum: chapter.num,
            chapterName: chapter.name,
          });
        }
      }
    }
  }

  // Pattern 2: Lines with structure "Term - description" or "Term: description"
  const inlineDefPattern = /^([A-Z][A-Za-z\s&'()-]+?)(?:\s*[-:]\s+)([A-Z].{20,120})$/gm;
  let match;
  while ((match = inlineDefPattern.exec(content)) !== null) {
    const term = match[1].trim();
    const def = match[2].trim();
    if (term.length > 2 && term.length < 50 && !term.includes("\n")) {
      concepts.push({
        term,
        definition: def,
        chapterNum: chapter.num,
        chapterName: chapter.name,
      });
    }
  }

  return concepts;
}

function extractKeyFacts(lesson: Lesson, chapter: Chapter): ExtractedConcept[] {
  const facts: ExtractedConcept[] = [];
  const content = lesson.content;
  const sentences = content.split(/[.!]\s+/).filter((s) => s.length > 30 && s.length < 200);

  // Look for factual statements
  const factPatterns = [
    /(?:is |are |refers to |means |represents |requires |must |cannot |always |never |typically )/i,
    /(?:The \w+ (?:is|are|was|were|has|have))/,
    /(?:percent|%|\d+ (?:days?|years?|months?|hours?|minutes?))/,
  ];

  for (const sentence of sentences) {
    for (const pattern of factPatterns) {
      if (pattern.test(sentence)) {
        const cleaned = sentence.replace(/\n/g, " ").trim();
        if (cleaned.length > 30 && cleaned.length < 180) {
          facts.push({
            term: lesson.title,
            definition: cleaned,
            chapterNum: chapter.num,
            chapterName: chapter.name,
          });
          break;
        }
      }
    }
  }

  return facts;
}

function generateQuestionFromDefinition(concept: ExtractedConcept, allConcepts: ExtractedConcept[]): QuizQuestion | null {
  const wrongAnswers = allConcepts
    .filter((c) => c.term !== concept.term && c.definition !== concept.definition)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)
    .map((c) => c.definition);

  if (wrongAnswers.length < 3) return null;

  const options = [concept.definition, ...wrongAnswers];
  // Shuffle
  const shuffled = options.sort(() => Math.random() - 0.5);
  const correctIndex = shuffled.indexOf(concept.definition);

  return {
    id: `def-${concept.chapterNum}-${concept.term.slice(0, 20).replace(/\s/g, "-")}`,
    question: `What best describes "${concept.term}"?`,
    options: shuffled.map((o) => o.length > 120 ? o.slice(0, 117) + "..." : o),
    correctIndex,
    explanation: `${concept.term}: ${concept.definition}`,
    chapterNum: concept.chapterNum,
    chapterName: concept.chapterName,
  };
}

function generateQuestionFromFact(fact: ExtractedConcept, allFacts: ExtractedConcept[]): QuizQuestion | null {
  // Create a fill-in-the-blank style question
  const words = fact.definition.split(" ");
  if (words.length < 8) return null;

  // Try to find a key word/phrase to blank out
  const keywordPatterns = [
    /\b(\d+%?)\b/,
    /\b(must|cannot|always|never|required|prohibited)\b/i,
    /\b(FINRA|SEC|MSRB|SIPC|NYSE|NASDAQ|OTC)\b/,
  ];

  let blankWord = "";
  for (const pattern of keywordPatterns) {
    const m = fact.definition.match(pattern);
    if (m) {
      blankWord = m[1];
      break;
    }
  }

  if (!blankWord) {
    // Pick a significant word (noun-like)
    const significantWords = words.filter(
      (w) =>
        w.length > 4 &&
        !/^(about|after|before|being|between|could|every|first|their|there|these|those|under|which|would|should)$/i.test(w)
    );
    if (significantWords.length === 0) return null;
    blankWord = significantWords[Math.floor(Math.random() * significantWords.length)];
  }

  const question = fact.definition.replace(blankWord, "_____");

  // Generate wrong answers for the blank
  const wrongOptions = generateWrongOptions(blankWord, allFacts);
  if (wrongOptions.length < 3) return null;

  const options = [blankWord, ...wrongOptions.slice(0, 3)];
  const shuffled = options.sort(() => Math.random() - 0.5);
  const correctIndex = shuffled.indexOf(blankWord);

  return {
    id: `fact-${fact.chapterNum}-${Math.random().toString(36).slice(2, 8)}`,
    question: `Fill in the blank: "${question}"`,
    options: shuffled,
    correctIndex,
    explanation: fact.definition,
    chapterNum: fact.chapterNum,
    chapterName: fact.chapterName,
  };
}

function generateWrongOptions(correct: string, allFacts: ExtractedConcept[]): string[] {
  const words = new Set<string>();

  // Extract similar words from other facts
  for (const fact of allFacts) {
    const factWords = fact.definition.split(/\s+/);
    for (const w of factWords) {
      if (
        w !== correct &&
        w.length > 3 &&
        Math.abs(w.length - correct.length) < 5 &&
        !/^(about|after|before|being|between|could|every|first|their|there|these|those|under|which|would|should|that|this|with|from|have|been|will|more|than|also|into|only|some|when|what|each|make|like|over|such|most|then)$/i.test(w)
      ) {
        words.add(w);
      }
    }
  }

  return Array.from(words).sort(() => Math.random() - 0.5).slice(0, 5);
}

// Pre-built question templates based on common SIE topics
function getTemplateQuestions(chapterNum: number | "all"): QuizQuestion[] {
  const questions: QuizQuestion[] = [
    {
      id: "t-sie-format",
      question: "How many questions are on the SIE exam?",
      options: ["50 questions", "75 questions", "100 questions", "125 questions"],
      correctIndex: 1,
      explanation: "The SIE exam consists of 75 multiple-choice questions, of which 5 are experimental and unscored.",
      chapterNum: 0,
      chapterName: "Introduction",
    },
    {
      id: "t-sie-passing",
      question: "What is the passing score for the SIE exam?",
      options: ["60%", "65%", "70%", "75%"],
      correctIndex: 2,
      explanation: "A passing score on the SIE exam is 70% or higher.",
      chapterNum: 0,
      chapterName: "Introduction",
    },
    {
      id: "t-sie-time",
      question: "How much time do you have to complete the SIE exam?",
      options: ["1 hour", "1 hour 30 minutes", "1 hour 45 minutes", "2 hours"],
      correctIndex: 2,
      explanation: "You have 1 hour and 45 minutes to complete the SIE exam.",
      chapterNum: 0,
      chapterName: "Introduction",
    },
    {
      id: "t-common-stock-1",
      question: "Common stock represents what type of security?",
      options: ["Debt security", "Equity security", "Derivative security", "Money market security"],
      correctIndex: 1,
      explanation: "Common stock represents ownership (equity) in a company, making it an equity security.",
      chapterNum: 1,
      chapterName: "Common Stock",
    },
    {
      id: "t-common-stock-2",
      question: "Who has the authority to declare dividends for a corporation?",
      options: ["The CEO", "The shareholders", "The Board of Directors", "The SEC"],
      correctIndex: 2,
      explanation: "Only the Board of Directors (BOD) has the authority to approve and declare dividend payouts.",
      chapterNum: 1,
      chapterName: "Common Stock",
    },
    {
      id: "t-common-stock-3",
      question: "What does 'going long' mean in securities trading?",
      options: ["Selling a security", "Purchasing/owning a security", "Lending a security", "Shorting a security"],
      correctIndex: 1,
      explanation: "'Going long' is finance jargon for purchasing ownership in a security.",
      chapterNum: 1,
      chapterName: "Common Stock",
    },
    {
      id: "t-common-stock-4",
      question: "Which type of company is LEAST likely to pay cash dividends?",
      options: ["Large established companies", "Growth companies/startups", "Blue chip companies", "Utility companies"],
      correctIndex: 1,
      explanation: "Growth companies and startups typically reinvest profits back into the business rather than paying dividends.",
      chapterNum: 1,
      chapterName: "Common Stock",
    },
    {
      id: "t-preferred-1",
      question: "What is a key advantage of preferred stock over common stock?",
      options: ["Voting rights", "Priority in receiving dividends", "Higher growth potential", "No par value"],
      correctIndex: 1,
      explanation: "Preferred stockholders have priority over common stockholders in receiving dividends.",
      chapterNum: 2,
      chapterName: "Preferred Stock",
    },
    {
      id: "t-debt-1",
      question: "What does a bond represent?",
      options: ["Ownership in a company", "A loan from an investor to an issuer", "A share of profits", "A derivative contract"],
      correctIndex: 1,
      explanation: "A bond represents a loan from an investor to an issuer (corporation, municipality, or government).",
      chapterNum: 3,
      chapterName: "Debt Securities",
    },
    {
      id: "t-debt-2",
      question: "What happens to bond prices when interest rates rise?",
      options: ["Bond prices rise", "Bond prices fall", "Bond prices stay the same", "Only short-term bonds are affected"],
      correctIndex: 1,
      explanation: "Bond prices and interest rates have an inverse relationship - when rates rise, bond prices fall.",
      chapterNum: 3,
      chapterName: "Debt Securities",
    },
    {
      id: "t-corp-debt-1",
      question: "Which type of corporate bond is backed by specific assets?",
      options: ["Debenture", "Secured bond", "Convertible bond", "Zero-coupon bond"],
      correctIndex: 1,
      explanation: "Secured bonds (also called mortgage bonds) are backed by specific assets of the issuing company.",
      chapterNum: 4,
      chapterName: "Corporate Debt",
    },
    {
      id: "t-muni-1",
      question: "What is a key tax advantage of municipal bonds?",
      options: ["No state tax", "Interest is exempt from federal tax", "Capital gains are tax-free", "They are FDIC insured"],
      correctIndex: 1,
      explanation: "Interest earned on municipal bonds is generally exempt from federal income tax.",
      chapterNum: 5,
      chapterName: "Municipal Debt",
    },
    {
      id: "t-muni-2",
      question: "What type of municipal bond is backed by the full taxing power of the issuer?",
      options: ["Revenue bond", "General obligation bond", "Industrial development bond", "Double-barreled bond"],
      correctIndex: 1,
      explanation: "General obligation (GO) bonds are backed by the full faith, credit, and taxing power of the issuing municipality.",
      chapterNum: 5,
      chapterName: "Municipal Debt",
    },
    {
      id: "t-usgov-1",
      question: "Which US government security has the longest maturity?",
      options: ["Treasury bills", "Treasury notes", "Treasury bonds", "Treasury STRIPS"],
      correctIndex: 2,
      explanation: "Treasury bonds have maturities of 20-30 years, making them the longest-term Treasury securities.",
      chapterNum: 6,
      chapterName: "US Government Debt",
    },
    {
      id: "t-usgov-2",
      question: "Treasury bills are issued at what type of price?",
      options: ["Par value", "A premium", "A discount", "Face value plus interest"],
      correctIndex: 2,
      explanation: "Treasury bills are issued at a discount to par value and mature at par, with the difference being the investor's return.",
      chapterNum: 6,
      chapterName: "US Government Debt",
    },
    {
      id: "t-invest-co-1",
      question: "What is the most common type of investment company?",
      options: ["Closed-end fund", "Open-end fund (mutual fund)", "Unit investment trust", "Hedge fund"],
      correctIndex: 1,
      explanation: "Open-end funds, commonly known as mutual funds, are the most common type of investment company.",
      chapterNum: 7,
      chapterName: "Investment Companies",
    },
    {
      id: "t-invest-co-2",
      question: "What is the NAV of a mutual fund?",
      options: ["The total assets of the fund", "Net Asset Value - assets minus liabilities per share", "The market price of fund shares", "The fund's annual return"],
      correctIndex: 1,
      explanation: "NAV (Net Asset Value) is calculated as the fund's total assets minus its liabilities, divided by the number of outstanding shares.",
      chapterNum: 7,
      chapterName: "Investment Companies",
    },
    {
      id: "t-alt-1",
      question: "Which investment type is typically limited to accredited investors?",
      options: ["Mutual funds", "ETFs", "Hedge funds", "Index funds"],
      correctIndex: 2,
      explanation: "Hedge funds are typically only available to accredited investors due to their higher risk profile and less regulation.",
      chapterNum: 8,
      chapterName: "Alternative Pooled Investments",
    },
    {
      id: "t-options-1",
      question: "What does a call option give the holder the right to do?",
      options: ["Sell the underlying asset", "Buy the underlying asset", "Hold the underlying asset", "Short the underlying asset"],
      correctIndex: 1,
      explanation: "A call option gives the holder the right, but not the obligation, to buy the underlying asset at a specified price.",
      chapterNum: 9,
      chapterName: "Options",
    },
    {
      id: "t-options-2",
      question: "What does a put option give the holder the right to do?",
      options: ["Buy the underlying asset", "Sell the underlying asset", "Hold the underlying asset", "Convert the underlying asset"],
      correctIndex: 1,
      explanation: "A put option gives the holder the right, but not the obligation, to sell the underlying asset at a specified price.",
      chapterNum: 9,
      chapterName: "Options",
    },
    {
      id: "t-options-3",
      question: "What is the maximum loss for a buyer of a call option?",
      options: ["Unlimited", "Strike price", "Premium paid", "Market value of the stock"],
      correctIndex: 2,
      explanation: "The maximum loss for an option buyer (call or put) is the premium paid for the option.",
      chapterNum: 9,
      chapterName: "Options",
    },
    {
      id: "t-tax-1",
      question: "What is the holding period to qualify for long-term capital gains tax rates?",
      options: ["6 months", "More than 12 months", "Exactly 12 months", "24 months"],
      correctIndex: 1,
      explanation: "To qualify for long-term capital gains rates, an asset must be held for more than 12 months (1 year + 1 day).",
      chapterNum: 10,
      chapterName: "Taxes",
    },
    {
      id: "t-primary-1",
      question: "What is an IPO?",
      options: ["Internal Purchase Order", "Initial Public Offering", "Investment Portfolio Option", "Institutional Price Objective"],
      correctIndex: 1,
      explanation: "An IPO (Initial Public Offering) is when a company first sells shares to the public on a stock exchange.",
      chapterNum: 11,
      chapterName: "The Primary Market",
    },
    {
      id: "t-primary-2",
      question: "Who primarily operates in the primary market?",
      options: ["Retail investors", "Investment banks/underwriters", "Day traders", "Market makers"],
      correctIndex: 1,
      explanation: "Investment banks act as underwriters in the primary market, helping issuers bring new securities to market.",
      chapterNum: 11,
      chapterName: "The Primary Market",
    },
    {
      id: "t-secondary-1",
      question: "What is the role of a market maker?",
      options: ["Issue new securities", "Provide liquidity by quoting bid and ask prices", "Regulate the market", "Audit financial statements"],
      correctIndex: 1,
      explanation: "Market makers provide liquidity by continuously quoting bid (buy) and ask (sell) prices for securities.",
      chapterNum: 12,
      chapterName: "The Secondary Market",
    },
    {
      id: "t-secondary-2",
      question: "What is the bid-ask spread?",
      options: ["The commission charged by brokers", "The difference between the buy and sell price", "The daily price range", "The margin requirement"],
      correctIndex: 1,
      explanation: "The bid-ask spread is the difference between the highest price a buyer will pay (bid) and the lowest price a seller will accept (ask).",
      chapterNum: 12,
      chapterName: "The Secondary Market",
    },
    {
      id: "t-accounts-1",
      question: "What information is required when opening a brokerage account?",
      options: ["Only name and address", "Social Security number, employment, and financial information", "Just a driver's license", "Only proof of income"],
      correctIndex: 1,
      explanation: "Opening a brokerage account requires personal information including SSN, employment info, financial situation, and investment objectives.",
      chapterNum: 13,
      chapterName: "Brokerage Accounts",
    },
    {
      id: "t-accounts-2",
      question: "What is a margin account?",
      options: ["A savings account", "An account that allows borrowing to purchase securities", "A retirement account", "A cash-only account"],
      correctIndex: 1,
      explanation: "A margin account allows investors to borrow money from their broker-dealer to purchase securities.",
      chapterNum: 13,
      chapterName: "Brokerage Accounts",
    },
    {
      id: "t-retire-1",
      question: "What is the main tax benefit of a traditional IRA?",
      options: ["Tax-free withdrawals", "Tax-deductible contributions", "No required minimum distributions", "Tax-free transfers"],
      correctIndex: 1,
      explanation: "Contributions to a traditional IRA may be tax-deductible, reducing current taxable income. Withdrawals in retirement are taxed as ordinary income.",
      chapterNum: 14,
      chapterName: "Retirement & Education Plans",
    },
    {
      id: "t-retire-2",
      question: "What is the main tax benefit of a Roth IRA?",
      options: ["Tax-deductible contributions", "Tax-free qualified withdrawals", "No contribution limits", "Employer matching"],
      correctIndex: 1,
      explanation: "Roth IRA contributions are made with after-tax dollars, but qualified withdrawals in retirement are tax-free.",
      chapterNum: 14,
      chapterName: "Retirement & Education Plans",
    },
    {
      id: "t-rules-1",
      question: "What organization is the primary regulator of broker-dealers?",
      options: ["SEC", "FINRA", "MSRB", "Federal Reserve"],
      correctIndex: 1,
      explanation: "FINRA (Financial Industry Regulatory Authority) is the primary self-regulatory organization overseeing broker-dealers.",
      chapterNum: 15,
      chapterName: "Rules & Ethics",
    },
    {
      id: "t-rules-2",
      question: "What is insider trading?",
      options: ["Trading during market hours", "Trading based on material non-public information", "Trading in international markets", "Trading in your own company's stock"],
      correctIndex: 1,
      explanation: "Insider trading is the illegal practice of trading securities based on material, non-public information.",
      chapterNum: 15,
      chapterName: "Rules & Ethics",
    },
    {
      id: "t-rules-3",
      question: "What does SIPC protect?",
      options: ["Against investment losses", "Customer securities and cash if a broker-dealer fails", "Against market crashes", "Against inflation"],
      correctIndex: 1,
      explanation: "SIPC (Securities Investor Protection Corporation) protects customers' securities and cash held by a broker-dealer that fails financially.",
      chapterNum: 15,
      chapterName: "Rules & Ethics",
    },
    {
      id: "t-capital-markets",
      question: "What percentage of SIE exam questions cover 'Knowledge of Capital Markets'?",
      options: ["9%", "16%", "31%", "44%"],
      correctIndex: 1,
      explanation: "Knowledge of Capital Markets accounts for 16% of exam questions (12 questions).",
      chapterNum: 0,
      chapterName: "Introduction",
    },
    {
      id: "t-products-pct",
      question: "What percentage of SIE exam questions cover 'Understanding Products and Their Risks'?",
      options: ["16%", "31%", "44%", "9%"],
      correctIndex: 2,
      explanation: "Understanding Products and Their Risks is the largest section at 44% of exam questions (33 questions).",
      chapterNum: 0,
      chapterName: "Introduction",
    },
    {
      id: "t-settlement",
      question: "What is the standard settlement period for most securities trades?",
      options: ["T+1 (trade date plus one business day)", "T+2 (trade date plus two business days)", "T+3 (trade date plus three business days)", "Same day settlement"],
      correctIndex: 0,
      explanation: "Most securities trades settle on T+1, meaning one business day after the trade date.",
      chapterNum: 1,
      chapterName: "Common Stock",
    },
    {
      id: "t-short-selling",
      question: "In a short sale, what is the investor hoping will happen to the stock price?",
      options: ["Increase", "Decrease", "Stay the same", "Become more volatile"],
      correctIndex: 1,
      explanation: "Short sellers borrow and sell shares hoping the price will decrease so they can buy them back at a lower price for a profit.",
      chapterNum: 1,
      chapterName: "Common Stock",
    },
    {
      id: "t-etf",
      question: "How do ETFs differ from mutual funds in terms of trading?",
      options: ["ETFs can only be bought at NAV", "ETFs trade throughout the day on exchanges", "ETFs are priced once daily", "ETFs cannot be sold short"],
      correctIndex: 1,
      explanation: "Unlike mutual funds which are priced once daily at NAV, ETFs trade throughout the day on stock exchanges like individual stocks.",
      chapterNum: 7,
      chapterName: "Investment Companies",
    },
    {
      id: "t-529",
      question: "What is a 529 plan primarily used for?",
      options: ["Retirement savings", "Healthcare expenses", "Education savings", "Emergency funds"],
      correctIndex: 2,
      explanation: "A 529 plan is a tax-advantaged savings plan designed to encourage saving for future education costs.",
      chapterNum: 14,
      chapterName: "Retirement & Education Plans",
    },
    {
      id: "t-adr",
      question: "What is an American Depositary Receipt (ADR)?",
      options: [
        "A US government bond",
        "A certificate representing shares in a foreign company",
        "A type of mutual fund",
        "A retirement account document",
      ],
      correctIndex: 1,
      explanation: "ADRs are certificates issued by US banks that represent shares in foreign companies, allowing US investors to invest in foreign stocks.",
      chapterNum: 1,
      chapterName: "Common Stock",
    },
    {
      id: "t-zero-coupon",
      question: "What unique characteristic does a zero-coupon bond have?",
      options: [
        "It pays interest monthly",
        "It pays no periodic interest and is sold at a discount",
        "It has no maturity date",
        "It can be converted to stock",
      ],
      correctIndex: 1,
      explanation: "Zero-coupon bonds pay no periodic interest. They are issued at a deep discount and the investor receives par value at maturity.",
      chapterNum: 4,
      chapterName: "Corporate Debt",
    },
  ];

  if (chapterNum === "all") return questions;
  return questions.filter((q) => q.chapterNum === chapterNum);
}

export function generateQuiz(chapterNum: number | "all", count: number = 10): QuizQuestion[] {
  const chapters = getAllChapters();
  const relevantChapters =
    chapterNum === "all"
      ? chapters
      : chapters.filter((ch) => ch.num === chapterNum);

  // Get template questions
  const templateQs = getTemplateQuestions(chapterNum);

  // Extract concepts from content
  const allConcepts: ExtractedConcept[] = [];
  const allFacts: ExtractedConcept[] = [];

  for (const chapter of relevantChapters) {
    for (const lesson of chapter.lessons) {
      allConcepts.push(...extractDefinitions(lesson, chapter));
      allFacts.push(...extractKeyFacts(lesson, chapter));
    }
  }

  // Generate questions from extracted content
  const generatedQs: QuizQuestion[] = [];
  const shuffledConcepts = allConcepts.sort(() => Math.random() - 0.5);
  for (const concept of shuffledConcepts.slice(0, 15)) {
    const q = generateQuestionFromDefinition(concept, allConcepts);
    if (q) generatedQs.push(q);
  }

  const shuffledFacts = allFacts.sort(() => Math.random() - 0.5);
  for (const fact of shuffledFacts.slice(0, 10)) {
    const q = generateQuestionFromFact(fact, allFacts);
    if (q) generatedQs.push(q);
  }

  // Combine template + generated, prioritize templates
  const combined = [...templateQs, ...generatedQs];
  const shuffled = combined.sort(() => Math.random() - 0.5);

  return shuffled.slice(0, count);
}
