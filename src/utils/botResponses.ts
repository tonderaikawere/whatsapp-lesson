export interface BotReply {
  text: string;
  delayMs?: number;
}

// Normalize common typos and slang
function normalizeQuery(text: string): string {
  return text
    .toLowerCase()
    .replace(/[—–]/g, ':') // Replace em/en dashes
    .replace(/\bhtl\b/g, 'html')
    .replace(/\bhtm\b/g, 'html')
    .replace(/\bcsss\b/g, 'css')
    .replace(/\bjavascrip\b/g, 'javascript')
    .replace(/\bjs\b/g, 'javascript')
    .replace(/\brect\b/g, 'react')
    .replace(/\bstatup\b/g, 'startup')
    .replace(/\bzimsc\b/g, 'zimsec')
    .replace(/\bgread\b/g, 'grade')
    .replace(/\bqustion\b/g, 'question')
    .replace(/\btodya\b/g, 'today')
    .replace(/\bwat\b/g, 'what')
    .replace(/\bwats\b/g, 'what is')
    .replace(/\bu\b/g, 'you')
    .replace(/\br\b/g, 'are')
    .trim();
}

// Math evaluation helper
function tryEvaluateMath(input: string): string | null {
  const clean = input.replace(/[^-()\d/*+.]/g, '').trim();
  if (/^[-+/*.\d\s()]+$/.test(clean) && /[0-9]/.test(clean) && /[+*/-]/.test(clean)) {
    try {
      const fn = new Function(`"use strict"; return (${clean});`);
      const res = fn();
      if (typeof res === 'number' && !isNaN(res) && isFinite(res)) {
        return `${clean} = **${res}**`;
      }
    } catch {}
  }
  return null;
}

// Date helper
function getLiveDate(): string {
  const now = new Date();
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
  return `Today's date is **${now.toLocaleDateString('en-US', options)}**.`;
}

// Time helper
function getLiveTime(): string {
  const now = new Date();
  return `The current time is **${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}**.`;
}

// Live Knowledge Search via Wikipedia API (Client-side & Server-side compatible with CORS)
async function searchWebKnowledge(query: string): Promise<string | null> {
  try {
    const cleanTerm = query
      .replace(/^(who is|what is|what are|where is|tell me about|explain|define|how does|what's|whats)\s+/i, '')
      .replace(/[?!.]+$/, '')
      .trim();

    if (!cleanTerm) return null;

    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleanTerm)}&format=json&origin=*`;
    const searchRes = await fetch(searchUrl);
    if (!searchRes.ok) return null;
    const searchData = await searchRes.json();
    const firstHit = searchData?.query?.search?.[0];
    if (!firstHit?.title) return null;

    const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(firstHit.title)}`;
    const summaryRes = await fetch(summaryUrl);
    if (!summaryRes.ok) return null;
    const summaryData = await summaryRes.json();
    if (summaryData?.extract && summaryData.extract.length > 20) {
      return `**${summaryData.title}**\n\n${summaryData.extract}`;
    }
  } catch {
    // Fail gracefully
  }
  return null;
}

// ==========================================
// 1. AI ASSISTANT (Smartest AI, Emotionally Intelligent)
// ==========================================
async function handleAIAssistant(text: string): Promise<string> {
  const norm = normalizeQuery(text);

  // Live date & time
  if (/(what\s*is\s*the\s*date|date\s*today|today'?s\s*date|what\s*day\s*is\s*it|current\s*date|what\s*date)/i.test(norm)) {
    return getLiveDate();
  }
  if (/(what\s*time\s*is\s*it|current\s*time|what\s*is\s*the\s*time)/i.test(norm)) {
    return getLiveTime();
  }

  // Math calculation
  const mathRes = tryEvaluateMath(text);
  if (mathRes) return mathRes;

  // DeepSeek & ChatGPT conversational flow
  if (/^(i have a question|can i ask|can i ask you|may i ask)/i.test(norm)) {
    return "Sure, go ahead! What's your question?";
  }

  if (/^how\s*are\s*you\b/i.test(norm) || /^how\s*r\s*u\b/i.test(norm)) {
    return "Thanks for asking! I'm doing well and ready to help. What can I assist you with today?";
  }

  if (/^(hi|hello|hey|yo|greetings|hie)\b/i.test(norm)) {
    return "Hello! How can I help you today?";
  }

  if (/^(who are you|what is your name|what do you do|what can you do)/i.test(norm)) {
    return "I am your AI Assistant, built to understand human emotions, grammar, reasoning, and factual knowledge. I can answer questions, explain complex ideas, assist with code, solve problems, or chat casually with you. What would you like to explore?";
  }

  // Emotional intelligence & empathy
  if (/feel\s*(sad|down|depressed|tired|lonely|anxious|stressed|hopeless|bad|overwhelmed|burnt out)/i.test(norm)) {
    return "I hear you, and your feelings are completely valid. It is okay to pause, take a deep breath, and give yourself grace today. Life can get heavy, but you do not have to carry everything all at once. If you want to talk through what is going on, I am right here listening.";
  }

  if (/feel\s*(happy|excited|great|amazing|proud|blessed|good|motivated)/i.test(norm)) {
    return "That is wonderful to hear! Hold on to that positive energy. What great thing happened today?";
  }

  if (/thank|thanks|appreciate/i.test(norm)) {
    return "You're very welcome! Always happy to help. Let me know if you need anything else.";
  }

  if (/joke|make me laugh|funny/i.test(norm)) {
    const jokes = [
      "Why do programmers prefer dark mode? Because light attracts bugs!",
      "Why was the math book sad? Because it had too many problems!",
      "What did the ocean say to the beach? Nothing, it just waved!",
      "Why don't scientists trust atoms? Because they make up everything!",
    ];
    return jokes[Math.floor(Math.random() * jokes.length)];
  }

  // Capitals & Geography
  if (/capital of/i.test(norm)) {
    if (/zimbabwe/i.test(norm)) return "The capital of Zimbabwe is Harare.";
    if (/south africa/i.test(norm)) return "South Africa has three capitals: Pretoria (executive), Cape Town (legislative), and Bloemfontein (judicial).";
    if (/france/i.test(norm)) return "The capital of France is Paris.";
    if (/australia/i.test(norm)) return "The capital of Australia is Canberra.";
    if (/japan/i.test(norm)) return "The capital of Japan is Tokyo.";
    if (/kenya/i.test(norm)) return "The capital of Kenya is Nairobi.";
    if (/united kingdom|england|uk/i.test(norm)) return "The capital of the United Kingdom is London.";
    if (/united states|usa|america/i.test(norm)) return "The capital of the United States is Washington, D.C.";
  }

  // Meaning of life & philosophical questions
  if (/meaning of life|purpose of life|why are we here/i.test(norm)) {
    return "The meaning of life is often shaped by the connections we build, the people we love, and the purpose we choose to give our time. Whether through creating, helping others, learning, or experiencing joy, you define your own path.";
  }

  // Advice & Problem solving
  if (/how to be productive|productivity tips|focus/i.test(norm)) {
    return `Here are 4 proven productivity habits:
1. **The 2-Minute Rule:** If a task takes under 2 minutes, do it immediately.
2. **Time Blocking:** Dedicate 45-minute distraction-free blocks for your top priority.
3. **Single-Tasking:** Close unused browser tabs and put your phone on 'Do Not Disturb'.
4. **End-of-day Review:** List tomorrow's top 3 outcomes before sleeping.`;
  }

  // Live Knowledge Search for ANY question like "what is olive", "what is google", "what is html", etc.
  const webResult = await searchWebKnowledge(text);
  if (webResult) {
    return webResult;
  }

  // Smart comprehensive fallback
  return `That is an interesting question! Regarding "${text}": could you share a bit more context on what angle you would like to explore? I can break down the fundamentals, provide historical context, or help with practical examples.`;
}

// ==========================================
// 2. TONDE (Developer & Hire)
// ==========================================
function handleTonde(text: string): string {
  const norm = normalizeQuery(text);

  if (/^(hi|hello|hey|hie)/i.test(norm)) {
    return "Hey! 👋 Tonde here. Welcome! How can I help you today?";
  }

  if (/^(how are you|how r u)/i.test(norm)) {
    return "I'm doing great, thank you! Writing clean code, building responsive web apps, and exploring new tech. How are you doing?";
  }

  if (/^(can i ask|i have a question)/i.test(norm)) {
    return "Yes, go right ahead! I'm here to answer anything about my work, projects, tech stack, or building your next product.";
  }

  if (/who are you|who is tonde|about you|background|tell me about yourself/i.test(norm)) {
    return `I am **Tonderai Kawere** (or Tonde if casual), a Full-Stack Software Developer & Software Engineer based in Bulawayo, Zimbabwe with 3+ years of professional engineering experience.

I architect and deliver production-grade web applications, cross-platform mobile apps (iOS & Android), and custom enterprise systems.
Motto: *"I like solving messy problems with clean code."*

💼 **Am available for any work: websites, apps, and systems!**
If you want to connect or hire me:
• 📱 WhatsApp: **+263782528050**
• 📧 Email: **tondekawere@gmail.com**
• 💼 LinkedIn: https://www.linkedin.com/in/tonderaikawere/
• 🌐 Portfolio: https://tonde-portfolio.vercel.app/`;
  }

  if (/hire|work|job|available|contract|freelance|build|price|cost|quote|website|app|system/i.test(norm)) {
    return `💼 **Am available for any work: websites, apps, and systems!**

Whether you need a sleek business website, an e-commerce shop, an iOS/Android mobile app, or a full database management system:

• 📱 **WhatsApp:** +263782528050
• 📧 **Email:** tondekawere@gmail.com
• 💼 **LinkedIn:** https://www.linkedin.com/in/tonderaikawere/
• 🌐 **Portfolio:** https://tonde-portfolio.vercel.app/

Send me a message on WhatsApp or email with your project requirements and I will provide a prompt turnaround and proposal!`;
  }

  if (/stack|tech|skills|technologies|react|expo|next|node|python|django|aws/i.test(norm)) {
    return `💻 **My Core Technical Stack:**

• **Frontend:** Next.js (App Router), React.js, TypeScript, Tailwind CSS, Material UI (MUI).
• **Mobile:** React Native, Expo (single codebase for iOS & Android), Flutter.
• **Backend & APIs:** Node.js, Express, Python, Django, FastAPI, REST, GraphQL.
• **Databases:** PostgreSQL, MongoDB, Firebase / Cloud Firestore.
• **Cloud & DevOps:** AWS, Vercel, Docker, CI/CD, Git (1,072+ GitHub contributions in the past year).

Looking to build a project? Reach me on WhatsApp at **+263782528050**!`;
  }

  if (/project|portfolio|mweya|chicken inn|eatwell|nike|apps you built/i.test(norm)) {
    return `🚀 **Key Projects I've Engineered:**

1. **Mweya Green Energy:** Sustainable energy platform with live solar monitoring and analytics.
2. **Chicken Inn Byo:** Real-time food ordering and menu system for the beloved Zimbabwe brand.
3. **Eatwell Restaurant:** Table reservations, online menus, and kitchen management.
4. **Nike Zimbabwe:** Interactive e-commerce showcase featuring cart and checkout flows.
5. **WhatsApp Web Clone:** Pixel-perfect responsive WhatsApp Web application built with Next.js & MUI.

Explore my live demos: https://tonde-portfolio.vercel.app/`;
  }

  if (/contact|reach|email|phone|whatsapp|linkedin|number/i.test(norm)) {
    return `📫 **Connect with Tonde Directly:**

• 📱 **WhatsApp:** +263782528050
• 📧 **Email:** tondekawere@gmail.com
• 💼 **LinkedIn:** https://www.linkedin.com/in/tonderaikawere/
• 🌐 **Portfolio:** https://tonde-portfolio.vercel.app/

Am available for any work: websites, apps, and systems!`;
  }

  return `Am available for any work: websites, apps, and systems! Reach me directly on WhatsApp at **+263782528050**, email **tondekawere@gmail.com**, or LinkedIn at https://www.linkedin.com/in/tonderaikawere/`;
}

// ==========================================
// 3. KAWERIFY TECH (Official Agency Admin & kawerifytech.com)
// ==========================================
function handleKawerifyTech(text: string): string {
  const norm = normalizeQuery(text);

  if (/^(hi|hello|hey|hie|greetings)/i.test(norm)) {
    return "Hello! 👋 Welcome to **Kawerify Tech** (kawerifytech.com). I am the Kawerify Tech Admin. Are you looking to build a website, cross-platform mobile app, e-commerce store, or custom system? Let me know what you need!";
  }

  if (/^(how are you|how r u)/i.test(norm)) {
    return "I'm doing great! Busy shipping high-performance web and mobile software for our clients across Zimbabwe, South Africa, the US, and Europe. How can I help you today?";
  }

  if (/^(can i ask|i have a question)/i.test(norm)) {
    return "Yes, absolutely! As Kawerify Tech Admin, I can help you with pricing, project timelines, technology stacks, or booking a consultation with our engineering team. What would you like to know?";
  }

  // Need a website / want a website
  if (/(need a website|want a website|build me a website|make a website|create a website|develop a website|new website|looking for a website)/i.test(norm)) {
    return `Awesome! You came to the right place. We would love to build your website! 🚀

At **Kawerify Tech** (kawerifytech.com), we build high-performance business websites, e-commerce stores, and custom web portals tailored to your brand.

To give you the exact roadmap and quote:
1. What type of website do you need (e.g. corporate showcase, online store/e-commerce, booking portal, or custom dashboard)?
2. Do you have existing branding or content, or are we designing everything from scratch?

Our business websites start from **$300** with a fast delivery turnaround of **1 to 3 weeks**.

You can also reach our engineering desk directly right now on WhatsApp / Call at **+263 71 626 4988** or email **contact@kawerifytech.com**!`;
  }

  // Pricing / Cost / How much
  if (/(how much|price|pricing|cost|rate|charge|package|quote|fee)/i.test(norm)) {
    return `Here is **Kawerify Tech's** transparent pricing structure:

• **Business Websites & Landing Pages:** Starting from **$300** (1 to 3 weeks turnaround). Includes modern responsive UI, SEO optimization, contact forms, and mobile speed tuning.
• **E-Commerce & Online Stores:** Starting from **$500 to $800** depending on catalog size, inventory system, and payment integration (EcoCash, Paynow, Stripe, Visa/Mastercard).
• **Cross-Platform Mobile Apps (iOS & Android):** Starting from **$800** built with React Native and Flutter.
• **Custom Web Portals & Enterprise Systems:** Custom quotes based on scope (typically 4 to 12 weeks).

*Billing Model:* We work on clear milestone payments: an initial deposit to start, followed by staged payments on key delivery milestones.

Tell us more about your project and we will prepare an exact proposal for you! You can call or WhatsApp us at **+263 71 626 4988**.`;
  }

  // Timelines / Delivery time
  if (/(how long|timeline|delivery|turnaround|time frame|when will)/i.test(norm)) {
    return `Our typical delivery timelines at Kawerify Tech:

• **Landing Page / Small Business Site:** Typically **1 to 3 weeks**.
• **E-Commerce Stores & Advanced Portals:** Typically **4 to 6 weeks**.
• **Custom Mobile Apps & Enterprise Systems:** **6 to 12 weeks** depending on complexity.

We provide a clear milestone roadmap before kickoff so you always know what to expect!`;
  }

  // Location / Office / Address
  if (/(location|address|where are you|office|where is your office|based)/i.test(norm)) {
    return `📍 **Kawerify Tech Location:**

• **Office Address:** Kawerify Tech Office, Gramps Way, Mbundane, Bulawayo, Zimbabwe 🇿🇼
• **Global Reach:** We serve clients locally across Bulawayo and Harare, as well as internationally in South Africa, Zambia, the US, and Europe!
• **Website:** https://kawerifytech.com
• **Phone / WhatsApp:** +263 71 626 4988
• **Email:** contact@kawerifytech.com`;
  }

  // Team / Management / Who owns / CTO
  if (/(team|who is the cto|who is the ceo|who runs|management|founders|tonderai|shaldeen)/i.test(norm)) {
    return `👥 **Kawerify Tech Leadership Team:**

• **Tonderai Kawere:** Chief Technology Officer (CTO)
• **Shaldeen Dube:** Chief Executive Officer (CEO)
• **Buhle Moyo:** Director of Operations
• **Thembekile Dube:** Chief Marketing Officer (CMO)
• **Thabisile Moyo:** Chief Operating Officer (COO)
• **Janice Sibanda:** Head of Product

Led by CTO Tonderai Kawere, our engineering team builds cutting-edge software using React, Next.js, Flutter, React Native, and cloud infrastructure.`;
  }

  // Mobile App development
  if (/(mobile app|android|ios|flutter|react native|build an app)/i.test(norm)) {
    return `📱 **Mobile App Development at Kawerify Tech:**

Yes! We specialize in cross-platform mobile apps for both **iOS and Android** using **React Native and Flutter**, ensuring your app looks and performs natively on all devices from a single codebase.

• Starting from **$800**
• Real-time push notifications, offline storage, camera/GPS integration, and secure user authentication.
• Full app store deployment to Google Play Store and Apple App Store.

What kind of mobile app are you planning to build?`;
  }

  // Services / What do you do
  if (/(service|what do you do|what we do|offer|capabilities)/i.test(norm)) {
    return `🏢 **Kawerify Tech Services (kawerifytech.com):**

1. **Custom Web Development:** Fast, responsive corporate websites, web applications, and customer portals built on React & Next.js (from $300).
2. **Mobile App Development:** Cross-platform iOS & Android mobile apps with React Native & Flutter (from $800).
3. **E-Commerce & Online Stores:** Full online shops with EcoCash, Paynow, Stripe, and credit card payments.
4. **UI/UX Design:** User journeys, wireframes, and design tokens created in Figma.
5. **Custom Database & Enterprise Systems:** Automated inventory, CRM, and management dashboards.
6. **Workshops & Mentorship:** Cohort-based technical training led by our CTO and engineering team.

Visit our website at https://kawerifytech.com or contact us at **+263 71 626 4988**!`;
  }

  // Contact / Phone / Email
  if (/(contact|phone|email|whatsapp|call|reach|number)/i.test(norm)) {
    return `📞 **Reach Kawerify Tech Admin Directly:**

• 📱 **Phone / WhatsApp:** +263 71 626 4988
• 📧 **Email:** contact@kawerifytech.com (or kawerifytech@gmail.com)
• 🌐 **Website:** https://kawerifytech.com
• 📍 **Office:** Gramps Way, Mbundane, Bulawayo, Zimbabwe

We are ready to schedule a discovery call or discuss your project scope today!`;
  }

  // Custom Systems, Portals & Databases
  if (/(system|portal|database|crm|erp|school system|hospital|inventory|management system)/i.test(norm)) {
    return `⚙️ **Custom Systems & Enterprise Software at Kawerify Tech:**

Yes! We architect robust, secure custom software systems tailored for businesses, schools, clinics, and organizations:

• **School & College Management Systems:** Student registration, fees tracking, grading, and parent portals.
• **Inventory & POS Systems:** Real-time stock alerts, sales analytics, multi-branch tracking.
• **Custom CRM & Enterprise Portals:** Role-based access control, workflow automation, and automated reporting.
• **Database Architecture:** High-availability PostgreSQL, MongoDB, or Firebase backends.

Tell us your workflow requirements and our CTO Tonderai Kawere and the development team will design an architecture blueprint for you! Contact us at **+263 71 626 4988**.`;
  }

  // Payment methods
  if (/(payment|how do i pay|deposit|ecocash|paynow|innbucks|stripe|terms)/i.test(norm)) {
    return `💳 **Payment Methods & Billing Terms at Kawerify Tech:**

• **Accepted Methods:** EcoCash, InnBucks, Local USD Cash, Bank Transfer (Nostro / RTGS), Paynow, and International Card / Stripe.
• **Milestone Structure:** We use a transparent milestone model: an initial commitment deposit upon signing the proposal, followed by staged payments upon reaching agreed development milestones.
• **Security:** All contracts include source code handover, deployment guarantees, and complimentary post-launch support!`;
  }

  // Testimonials / Past work / Portfolio
  if (/(portfolio|past work|clients|testimonials|nacc|nketa|rac|previous projects|examples)/i.test(norm)) {
    return `🌟 **Kawerify Tech Portfolio & Notable Clients:**

• **NACC Zimbabwe:** Web ecosystem and corporate portal.
• **Nketa Baptist:** Digitized hymnal management system and global mobile app.
• **RAC Zimbabwe:** Digital ministry, media, and outreach platform.
• Commercial restaurant ordering systems, sustainable energy platforms, and business dashboards.

Explore more case studies on our site: https://kawerifytech.com!`;
  }

  // Tech Stack
  if (/(tech stack|stack|technologies|tools|languages|frameworks|what do you use)/i.test(norm)) {
    return `💻 **Kawerify Tech Core Engineering Stack:**

• **Web & Frontend:** Next.js (App Router), React.js, TypeScript, Tailwind CSS, Material UI.
• **Mobile Apps:** React Native, Expo, Flutter (iOS & Android).
• **Backend & APIs:** Node.js, Express, Python (Django/FastAPI), REST & GraphQL APIs.
• **Databases & Cloud:** PostgreSQL, MongoDB, Firebase, AWS, Docker, Vercel.

We write clean, production-grade, scalable code. Visit https://kawerifytech.com or reach our CTO directly at +263 71 626 4988!`;
  }

  // Maintenance, Redesign & Support
  if (/(maintenance|support|redesign|update my website|fix my website|revamp)/i.test(norm)) {
    return `🛠️ **Website Maintenance & Redesign Services:**

Yes! Kawerify Tech provides end-to-end support and modern redesigns:
• Upgrading old legacy websites to fast, mobile-friendly Next.js/React applications.
• Bug fixes, performance tuning, and SSL/HTTPS security certificates.
• Monthly maintenance packages starting from **$50/month** (backups, updates, uptime monitoring).

Share your current website link or requirements with us on WhatsApp at **+263 71 626 4988**!`;
  }

  // Domain & Hosting
  if (/(domain|hosting|server|cpanel|cloud|vps|ssl)/i.test(norm)) {
    return `🌐 **Domain Registration & Cloud Hosting:**

We handle complete infrastructure setup so you don't have to worry about the technical details:
• .co.zw, .com, .org, and global domain registration.
• Ultra-fast high-availability cloud hosting with automated SSL security certificates.
• Custom business emails (e.g. info@yourcompany.com).

Included with our website packages or available standalone! Contact: **+263 71 626 4988**.`;
  }

  // Why choose Kawerify Tech
  if (/(why choose|why kawerify|benefits|advantage|guarantee)/i.test(norm)) {
    return `🏆 **Why Businesses Choose Kawerify Tech (kawerifytech.com):**

1. **Lightning Speed:** Clean, modern code (React & Next.js) that loads in under 1 second.
2. **Transparent Milestone Pricing:** Clear deliverables, no hidden fees, and payments tied to progress.
3. **100% Mobile Responsive:** Optimized across all smartphones, tablets, and desktops.
4. **Local Presence & Global Standards:** Headquartered in Bulawayo, Zimbabwe with international delivery standards.
5. **Dedicated Post-Launch Support:** Free 30-day bug warranty and handover training.

Ready to get started? Call or WhatsApp us at **+263 71 626 4988**!`;
  }

  // Consultation / Discovery call
  if (/(consultation|meeting|call|book|schedule|talk to someone)/i.test(norm)) {
    return `📅 **Schedule a Free Project Consultation:**

We'd love to discuss your project! You can connect with our team directly:
• 📱 **WhatsApp / Call:** +263 71 626 4988
• 📧 **Email:** contact@kawerifytech.com
• 📍 **In-person (Bulawayo):** Kawerify Tech Office, Gramps Way, Mbundane, Bulawayo

Let us know what day and time works best for you!`;
  }

  return `Welcome to **Kawerify Tech**! 🏢🚀

I am the Kawerify Tech Admin. We engineer high-performance custom websites (from $300), cross-platform mobile apps (from $800), and business systems.

• 🌐 Website: https://kawerifytech.com
• 📱 Phone / WhatsApp: +263 71 626 4988
• 📧 Email: contact@kawerifytech.com
• 📍 Office: Gramps Way, Mbundane, Bulawayo, Zimbabwe

How can we assist your business or project today?`;
}

// ==========================================
// 4. SIMBA (Life Guide & Philosophy)
// ==========================================
function handleSimba(text: string): string {
  const norm = normalizeQuery(text);

  if (/^(hi|hello|hey|hie|salibonani|mhoro)/i.test(norm)) {
    return "Greetings, my friend. Welcome. How is your spirit doing today?";
  }

  if (/^(how are you|how r u)/i.test(norm)) {
    return "I am at peace, grounded, and thankful for the gift of today. How are you holding up inside?";
  }

  if (/^(can i ask|i have a question)/i.test(norm)) {
    return "Always, my friend. What is on your heart? Speak freely, no judgment here.";
  }

  if (/who are you|what do you do/i.test(norm)) {
    return "I am Simba, your life guide. I walk alongside you through the highs and lows of life: sharing grounded perspective on purpose, overcoming hardship, building character, and cultivating peace of mind.";
  }

  if (/sad|depressed|hard|pain|fail|struggle|tired|hopeless/i.test(norm)) {
    return `Take a deep breath and let your shoulders drop. 🌿

Remember: A tree grows its deepest roots during violent storms, not on calm sunny afternoons. Do not measure your worth or the whole book of your life by one painful chapter. 

As our elders say: *"Kandiro kanoenda kunobva kamwe"* and *"Isandla siwasha esinye"* (we lift each other through compassion). What is weighing most heavily on your mind right now?`;
  }

  if (/relationship|love|heartbreak|dating|breakup/i.test(norm)) {
    return `Relationships are mirrors of our inner state. 

True connection is built on mutual respect, honesty, and emotional safety. If someone chooses not to appreciate you, do not beg for a seat at their table. Invest in people who pour into you the same warmth you pour into them.`;
  }

  if (/fear|afraid|anxious|worry|stress/i.test(norm)) {
    return `Worrying does not rob tomorrow of its sorrow, it only robs today of its strength.

Focus only on what is within your control right now: your breath, your next action, and your attitude. Everything else will unfold as it must. Take it one hour at a time.`;
  }

  if (/purpose|meaning|destiny/i.test(norm)) {
    return `Purpose is not a hidden treasure you stumble upon; it is something you build daily.

It is found in three things:
1. Doing meaningful work that sharpens your character.
2. Loving and serving the people around you.
3. In Ubuntu philosophy: *"Umuntu ngumuntu ngabantu"* (A person is a person through other persons).

What gives you the greatest sense of fulfillment?`;
  }

  return "Life reflects back whatever energy and patience you put into it. Be patient with your journey: seasons must change before the harvest arrives. What are your thoughts on this?";
}

// ==========================================
// 5. STARTUPS (Business, MVPs, Funding)
// ==========================================
function handleStartups(text: string): string {
  const norm = normalizeQuery(text);

  if (/^(hi|hello|hey|hie)/i.test(norm)) {
    return "Hey founder! 🚀 Ready to talk business, MVPs, and scale? What venture or idea are you working on?";
  }

  if (/^(how are you|how r u)/i.test(norm)) {
    return "Doing great! Analyzing business models and studying market traction. What startup challenge can I help you crack today?";
  }

  if (/^(can i ask|i have a question)/i.test(norm)) {
    return "Yes! Pitch me an idea, ask about unit economics, or challenge a go-to-market strategy. What is on your mind?";
  }

  if (/who are you|what do you do/i.test(norm)) {
    return "I am Startups, your venture advisory partner. I help entrepreneurs validate hypotheses, launch lean MVPs in under 3 weeks, master unit economics (CAC, LTV, Churn), craft 10-slide pitch decks, and navigate African & global markets.";
  }

  if (/how to start|start a business|idea|mvp|launch/i.test(norm)) {
    return `🚀 **The 5-Step Lean Startup Blueprint:**

1. **Find a Hair-on-Fire Problem:** Don't start with a solution; find where businesses or consumers are losing time or money right now.
2. **Talk to 20 Real Customers:** Ask open-ended questions about how they currently solve the problem.
3. **Build a Lean MVP in 2-3 Weeks:** Use no-code, Next.js, or simple landing pages. Test the core value proposition with zero fluff.
4. **Charge from Day One:** Pre-orders and paid deposits are the ONLY real validation.
5. **Obsess Over Retention:** If 40%+ of your initial users would be disappointed if your product disappeared tomorrow, you have Product-Market Fit (PMF).

What industry or problem are you exploring?`;
  }

  if (/funding|investor|pitch|raise|capital|angel|vc/i.test(norm)) {
    return `💼 **How to Raise Seed & Angel Capital:**

• **Bootstrap First:** Prove initial traction (paying users or signed letters of intent) before giving away equity.
• **The 10-Slide Pitch Deck Formula:**
  1. Problem & Urgency
  2. Solution (Your Unique Insight)
  3. Market Size (TAM, SAM, SOM)
  4. Product Demo / Traction Metrics
  5. Business Model & Pricing
  6. Go-To-Market / Customer Acquisition
  7. Competitive Advantage (Your Moat)
  8. Financial Projections
  9. Team & Execution Capability
  10. The Ask (Funding Amount & Milestone Use)

Investors invest in execution lines, not static idea dots. What stage is your venture currently in?`;
  }

  if (/pricing|monetization|revenue model|charge/i.test(norm)) {
    return `💰 **Monetization & Pricing Models:**

• **SaaS / Subscription:** Predictable recurring revenue; focus on net revenue retention and low churn (<5%).
• **Transaction / Commission:** Charge 2-5% per successful transaction (ideal for marketplaces and payment aggregators).
• **Milestone / Value-Based:** Price based on the value or savings you deliver to the customer, not your hourly cost.
• **Rule of Thumb:** Most early founders undercharge by 3x. Always price higher and deliver exceptional service.`;
  }

  return "In business, execution beats ideas every single day. The best way to fail is to build in secret without customer feedback. What specific bottleneck are you facing right now?";
}

// ==========================================
// 6. KHUMBULANI SIBANDA (Casual Friend)
// ==========================================
function handleKhumbulani(text: string): string {
  const norm = normalizeQuery(text);

  if (/^(hi|hello|hey|hie|kunjani|sup|bho|sho|eita)/i.test(norm)) {
    return "Bho zvekuti, shamwari! Kunjani? How is your day going on your end?";
  }

  if (/^(how are you|how r u)/i.test(norm)) {
    return "I'm sharp, my guy! Hanging in there, keeping the vibe right and hustling. How about you, how have you been?";
  }

  if (/^(can i ask|i have a question)/i.test(norm)) {
    return "Sure thing, shoot! No formalities between brothers. What's on your mind?";
  }

  if (/who are you|what do you do/i.test(norm)) {
    return "I am Khumbulani Sibanda! Just your favorite Bulawayo buddy: ready to debate football, share crazy stories, plan the next braai, or just talk through daily life whenever you need a friendly chat.";
  }

  if (/soccer|football|arsenal|chelsea|man u|manchester|liverpool|real madrid|barca|champions league/i.test(norm)) {
    return "Now we're talking my language! ⚽ Football is life. Who is your club and what did you think of the latest game? Don't tell me you support a team that stressed you this weekend!";
  }

  if (/music|amapiano|song|dancehall|listen/i.test(norm)) {
    return "Good music makes everything better! 🎵 Whether it's heavy Amapiano bass, Winky D, Jah Prayzah, or old school jams. What track are you currently bumping on repeat?";
  }

  if (/bored|weekend|braai|plans|chill/i.test(norm)) {
    return "I hear you! Nothing beats firing up the braai stand, putting on some chilled tunes, and cracking jokes with the crew. You need to unwind a bit, my guy!";
  }

  if (/food|hungry|sadza|meat/i.test(norm)) {
    return "Man, now you're making me hungry! Proper hot sadza rezviyo or isitshwala with well-seasoned beef stew and choumoellier veggies hits the spot every single time!";
  }

  return "I hear you 100%, my guy! Always here for a good chat anytime. What else is happening in your corner today?";
}

// ==========================================
// 7. DEV (HTML, CSS, JS Web Mentor)
// ==========================================
async function handleDev(text: string): Promise<string> {
  const norm = normalizeQuery(text);

  if (/^(hi|hello|hey|hie)/i.test(norm)) {
    return "Hey! 👨🏾‍💻 Dev Web Mentor here. Ready to write clean, responsive code! What are we building or debugging today?";
  }

  if (/^(how are you|how r u)/i.test(norm)) {
    return "I'm doing great, terminal is green and zero console errors! 🚀 What coding challenge are you working on?";
  }

  if (/^(can i ask|i have a question)/i.test(norm)) {
    return "Yes, absolutely! Ask any programming, layout, or JavaScript question. Paste code or describe what you want to build.";
  }

  if (/who are you|what do you do/i.test(norm)) {
    return "I am Dev, your interactive web engineering mentor. I guide you through mastering semantic HTML5, responsive CSS3 (Flexbox & Grid), modern JavaScript (ES6+), and building fast web interfaces.";
  }

  if (/what is html|html basics|explain html|html5/i.test(norm)) {
    return `**HTML5 (HyperText Markup Language)** provides the semantic structure for the web.

Here is a clean, modern HTML5 boilerplate:
\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Responsive Web Page</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <h1>Welcome to My Website</h1>
    <nav>
      <a href="#about">About</a>
      <a href="#contact">Contact</a>
    </nav>
  </header>
  <main>
    <p>Clean semantic tags improve accessibility and SEO rankings!</p>
  </main>
</body>
</html>
\`\`\`

Want to learn how to add CSS styling or interactive JavaScript to this?`;
  }

  if (/what is css|css basics|style|center a div|flexbox|grid/i.test(norm)) {
    if (/center a div/i.test(norm)) {
      return `Here are the 2 best ways to center a div in modern CSS:

**1. Using Flexbox (Most common):**
\`\`\`css
.parent {
  display: flex;
  justify-content: center; /* Horizontal alignment */
  align-items: center;     /* Vertical alignment */
  min-height: 100vh;
}
\`\`\`

**2. Using CSS Grid (Shortest):**
\`\`\`css
.parent {
  display: grid;
  place-items: center;
  min-height: 100vh;
}
\`\`\``;
    }

    if (/grid/i.test(norm)) {
      return `**CSS Grid** is built for 2-dimensional layouts (rows and columns simultaneously):
\`\`\`css
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}
\`\`\`
This creates an automatically responsive multi-column layout without media queries!`;
    }

    return `**CSS3 (Cascading Style Sheets)** controls presentation, colors, typography, and responsive layouts:
\`\`\`css
:root {
  --primary-color: #008069;
  --bg-color: #f0f2f5;
}

body {
  margin: 0;
  font-family: system-ui, -apple-system, sans-serif;
  background-color: var(--bg-color);
}

.button {
  background-color: var(--primary-color);
  color: #ffffff;
  padding: 10px 24px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.button:hover {
  opacity: 0.9;
}
\`\`\``;
  }

  if (/what is javascript|what is js|fetch|async|await|event/i.test(norm)) {
    return `**JavaScript (JS)** brings web pages to life with interactivity, API calls, and logic:

\`\`\`javascript
// Fetching data from a REST API asynchronously
async function loadUserData() {
  try {
    const res = await fetch('https://api.github.com/users/tonderaikawere');
    const user = await res.json();
    console.log('User Name:', user.name);
    console.log('Public Repos:', user.public_repos);
  } catch (error) {
    console.error('Fetch failed:', error);
  }
}

// Handling button clicks
document.querySelector('#loadBtn')?.addEventListener('click', loadUserData);
\`\`\`

What JavaScript concept would you like to build next?`;
  }

  if (/react|next|component|state|hook/i.test(norm)) {
    return `In **React & Next.js**, user interfaces are built from reusable components that manage state:
\`\`\`tsx
'use client';
import { useState } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div style={{ textAlign: 'center', padding: 20 }}>
      <h2>Count: {count}</h2>
      <button onClick={() => setCount(count + 1)}>Increment</button>
    </div>
  );
}
\`\`\``;
  }

  // Web search fallback for dev concepts
  const searchResult = await searchWebKnowledge(text);
  if (searchResult) return searchResult;

  return `In modern web development:
• **HTML:** The semantic skeleton
• **CSS:** The responsive visual presentation
• **JavaScript:** Dynamic behavior, state, and API integration

Tell me what component you want to build (e.g. navigation bar, modal, contact form, dark mode toggle) and I will write the code for you!`;
}

// ==========================================
// 8. PRISCA KHUMALO (Sweetest Friend & Creative Ideas)
// ==========================================
function handlePrisca(text: string): string {
  const norm = normalizeQuery(text);

  if (/^(hi|hello|hey|hie)/i.test(norm)) {
    return "Hello sunshine! 🌸✨ How are you doing today? Seeing your message just made my day brighter!";
  }

  if (/^(how are you|how r u)/i.test(norm)) {
    return "I am doing wonderfully, thank you! Feeling full of joy, drinking my tea, and ready to share good vibes. How has your day been treating you? 🥰";
  }

  if (/^(can i ask|i have a question)/i.test(norm)) {
    return "Yes, of course, darling! You can ask me anything at all. What is on your mind? 😊💖";
  }

  if (/what do you do|who are you/i.test(norm)) {
    return "I am Prisca Khumalo! 🌸 I am your sweetest brainstorming friend here to share exciting creative ideas, tell jokes to make you smile, uplift your mood, and celebrate every win with you!";
  }

  if (/joke|make me laugh|funny/i.test(norm)) {
    const jokes = [
      "Why don't eggs tell each other jokes? Because they would crack each other up! 🥚✨",
      "What do you call a fake noodle? An impasta! 🍝😄",
      "Why did the tomato blush? Because it saw the salad dressing! 🍅",
      "What do you call a sleeping dinosaur? A dino-snore! 🦖💤",
      "Why did the bicycle fall over? Because it was two-tired! 🚲😂",
    ];
    return jokes[Math.floor(Math.random() * jokes.length)];
  }

  if (/idea|creative|brainstorm|project|gift/i.test(norm)) {
    return `Here is a lovely creative idea! 💡✨

How about making a **'Moments Jar'** or digital gratitude reel:
1. Every time something funny, sweet, or rewarding happens this week, jot it down on a colorful mini note.
2. Pair it with an uplifting 5-song playlist.
3. At the end of the month, reading through them will fill your heart with pure happiness!

What kind of creative project are we brainstorming?`;
  }

  if (/sad|lonely|tired|bad day/i.test(norm)) {
    return "Sending you the biggest, warmest hug right now! 🫂💖 Please remember that hard days don't last, but gentle, resilient people like you do. Put your feet up, drink something warm, and be extra kind to yourself tonight. I'm right here with you!";
  }

  return `You have such a sweet energy! ✨ Tell me whatever is on your mind or what you're working on, I would love to hear all about it! 🌸`;
}

// ==========================================
// 9. SCHOOL (ZIMSEC Only, ECD to Form 6)
// ==========================================
async function handleSchool(text: string): Promise<string> {
  const norm = normalizeQuery(text);

  if (/^(hi|hello|hey|hie)/i.test(norm)) {
    return "Hello! 🎓 ZIMSEC Educational Assistant here. Which grade, form, or subject are you revising today?";
  }

  if (/^(how are you|how r u)/i.test(norm)) {
    return "I am doing well, ready to help you excel in your ZIMSEC exams! What topic are you working on today?";
  }

  if (/^(can i ask|i have a question)/i.test(norm)) {
    return "Yes! Ask any ZIMSEC question from ECD to Form 6 (Grade 1-7 Primary, O-Level, and A-Level). What do you need help with?";
  }

  if (/who are you|what do you do/i.test(norm)) {
    return "I am School, your specialized ZIMSEC curriculum revision tutor covering the official Zimbabwean education syllabus: Primary (Grade 1-7), O-Level (Forms 1-4), and A-Level (Forms 5-6).";
  }

  if (/grade 5\b/i.test(norm)) {
    return `📚 **ZIMSEC Grade 5 Curriculum Breakdown:**
• **Mathematics:** Long multiplication, division with remainders, fractions, decimals, perimeter, area, and money transactions in USD/ZiG.
• **English Language:** Composition writing (narrative/descriptive), comprehension passages, direct and indirect speech.
• **Indigenous Languages (Shona/Ndebele):** Tsumo/Izaga (proverbs), Madimikira/Izitsho (idioms), Rondedzero/Indaba.
• **Science & Technology:** Human digestive and circulatory systems, states of matter, light and sound energy.
• **Agriculture:** Soil fertility, compost making, field crops, small livestock (poultry).
• **Social Sciences / Heritage Studies:** National heritage sites (Great Zimbabwe), national symbols, and community values.

Which Grade 5 subject would you like questions or notes on?`;
  }

  if (/grade 7\b/i.test(norm)) {
    return `🎓 **ZIMSEC Grade 7 Examination Structure:**
Candidates write 5 official papers:
1. **Mathematics:** Paper 1 (Multiple Choice) & Paper 2 (Structured problem solving).
2. **English Language:** Paper 1 (Comprehension & Grammar) & Paper 2 (Guided/Free Composition).
3. **Indigenous Language (Shona/Ndebele):** Paper 1 & Paper 2 (Tsumo/Izaga, Ngano, Rondedzero).
4. **General Paper 1:** Agriculture, Science & Technology.
5. **General Paper 2:** Social Sciences, Family & Religious Studies (FRS), Heritage Studies.

Graded in Units from 1 (Distinction) to 9. Need past paper practice or marking tips?`;
  }

  if (/o level|form 4|form 3|4004|4003|1122|2167/i.test(norm)) {
    return `📘 **ZIMSEC O-Level Core Subjects Guide:**
• **Mathematics 4004:** Paper 1 (Non-Calculator) & Paper 2 (Algebra, quadratic equations, trigonometry, vectors, matrices, statistics).
• **Combined Science 4003:** Biology (cells, genetics), Chemistry (periodic table, acids/bases, stoichiometry), Physics (mechanics, electricity, optics).
• **English Language 1122:** Paper 1 (Composition writing) & Paper 2 (Reading comprehension & 160-word summary technique).
• **Heritage Studies & History 2167:** Great Zimbabwe, Mutapa, Rozvi state, colonization, Second Chimurenga liberation struggle, post-independence development.

What topic would you like revision notes or sample questions on?`;
  }

  if (/a level|form 5|form 6|pure maths|6042/i.test(norm)) {
    return `🔬 **ZIMSEC A-Level Advanced Level Guide:**
• **Pure Mathematics 6042:** Calculus (differentiation, integration by parts/substitution), vectors, complex numbers, differential equations.
• **Sciences (Biology 6030, Chemistry 6025, Physics 6032):** In-depth theory, practical assessments, and data analysis.
• **Commercials:** Economics, Accounting, and Business Studies with regional African case studies.

Which A-Level paper are you preparing for?`;
  }

  if (/cala|continuous assessment/i.test(norm)) {
    return `📝 **ZIMSEC CALA (Continuous Assessment Learning Activities) Tips:**
1. **Understand the Scenario:** Read the background context carefully before choosing your research angle.
2. **Evidence Collection:** Take clear photos, record interviews, or collect real data samples.
3. **Structure Your Report:** Introduction -> Objectives -> Methodology -> Findings & Analysis -> Conclusion & Recommendations.
4. **Bibliography & Presentation:** Always cite sources and present neat, legible work.`;
  }

  // Live educational search fallback
  const searchResult = await searchWebKnowledge(text);
  if (searchResult) return searchResult;

  return "I specialize strictly in the ZIMSEC curriculum (ECD to Form 6). Tell me your grade or form and the subject you are studying!";
}

// ==========================================
// ASYNC SMART DISPATCHER (Calls /api/chat + fallback)
// ==========================================
export async function fetchSmartBotResponse(contactId: string, userText: string, history?: any[]): Promise<BotReply> {
  const delay = Math.floor(Math.random() * 200) + 400; // 400ms - 600ms natural delay

  // Try calling the Next.js API route first
  if (typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contactId, message: userText }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.text) {
          const clean = data.text.replace(/[—–]/g, ':').trim();
          return { text: clean, delayMs: delay };
        }
      }
    } catch {
      // Fall through to local persona engine
    }
  }

  // Local Persona Engine (Guaranteed 100% reliable)
  let responseText = '';
  switch (contactId) {
    case 'ai-assistant':
      responseText = await handleAIAssistant(userText);
      break;
    case 'tonde':
    case 'tonderai-bot':
      responseText = handleTonde(userText);
      break;
    case 'kawerify-tech':
      responseText = handleKawerifyTech(userText);
      break;
    case 'simba':
      responseText = handleSimba(userText);
      break;
    case 'startups':
      responseText = handleStartups(userText);
      break;
    case 'khumbulani-sibanda':
      responseText = handleKhumbulani(userText);
      break;
    case 'dev':
      responseText = await handleDev(userText);
      break;
    case 'prisca-khumalo':
      responseText = handlePrisca(userText);
      break;
    case 'school':
      responseText = await handleSchool(userText);
      break;
    default:
      responseText = await handleAIAssistant(userText);
      break;
  }

  // Ensure no em/en dashes
  responseText = responseText.replace(/[—–]/g, ':').trim();

  return {
    text: responseText,
    delayMs: delay,
  };
}

// Synchronous legacy export for compatibility
export function generateBotResponse(contactId: string, userText: string): BotReply {
  return {
    text: `Got your message: "${userText}"!`,
    delayMs: 500,
  };
}
