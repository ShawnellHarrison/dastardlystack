export interface CitySEO {
  city: string;
  state?: string;
  country: string;
  slug: string;
  title: string;
  description: string;
  keywords: string;
  localizedPainPoints: string;
  localizedBenefits: string;
  testimonial: {
    name: string;
    role: string;
    quote: string;
  };
}

export const citySEOData: CitySEO[] = [
  {
    city: "New York",
    state: "NY",
    country: "USA",
    slug: "new-york-ny",
    title: "Dastardly NYC - Stop Procrastinating & Beat Manhattan Hustle Burnout | Free Productivity App for New Yorkers",
    description: "NYC's most overwhelmed professionals, students, and entrepreneurs are crushing their goals with Dastardly. Turn your hustle into achievement without the burnout. Join 5,000+ New Yorkers who 3x their productivity while maintaining work-life balance. Free forever.",
    keywords: "NYC productivity app, New York task manager, Manhattan productivity tools, NYC entrepreneur tools, Brooklyn freelancer app, Queens student productivity, NYC hustle culture burnout, New York work life balance, Manhattan time management, NYC goal tracking, New York project management, NYC startup productivity, Wall Street productivity tools, NYC tech worker app",
    localizedPainPoints: "NYC pace overwhelming you, subway commute time wasted, Manhattan hustle leading to burnout, juggling multiple side hustles, competitive pressure causing anxiety",
    localizedBenefits: "Turn subway time into productive quest completion, balance the hustle with sustainable achievement, manage multiple projects without Manhattan-level stress, achieve more while enjoying the city",
    testimonial: {
      name: "Marcus Chen",
      role: "Startup Founder, Brooklyn",
      quote: "Running a startup in NYC while freelancing on the side was destroying me. Dastardly helped me organize the chaos - I'm getting more done without the 3am panic attacks. Game changer for surviving the NYC grind."
    }
  },
  {
    city: "Los Angeles",
    state: "CA",
    country: "USA",
    slug: "los-angeles-ca",
    title: "Dastardly LA - Productivity App for Creatives, Actors & Entrepreneurs | Stop Procrastinating in Los Angeles",
    description: "LA's creatives, actors, and dream-chasers are finally achieving their goals with Dastardly. Balance auditions, side hustles, and passion projects without the overwhelm. Join 4,500+ Angelenos who turned their dreams into reality. Free forever.",
    keywords: "LA productivity app, Los Angeles task manager, Hollywood actor productivity, LA creative tools, Santa Monica freelancer app, LA entertainment industry tools, California entrepreneur app, LA audition tracker, Los Angeles project management, LA content creator tools, Venice Beach productivity, LA film industry app, creative productivity Los Angeles",
    localizedPainPoints: "Juggling auditions with survival jobs, managing multiple creative projects, inconsistent income causing stress, LA traffic wasting hours daily, balancing hustle with self-care",
    localizedBenefits: "Track auditions and side gigs in one place, turn traffic time into planning sessions, organize creative projects without killing creativity, achieve Hollywood dreams sustainably",
    testimonial: {
      name: "Sofia Rodriguez",
      role: "Actor & Content Creator, Silver Lake",
      quote: "Between auditions, my YouTube channel, and three survival jobs, I was drowning. Dastardly turned my chaos into a system. Booked my first recurring role and hit 50K subscribers in 6 months. This app gets the LA grind."
    }
  },
  {
    city: "San Francisco",
    state: "CA",
    country: "USA",
    slug: "san-francisco-ca",
    title: "Dastardly SF - Tech Worker Productivity Without Burnout | Free Task Manager for Bay Area Professionals",
    description: "Bay Area tech workers are preventing burnout and shipping more with Dastardly. Balance your startup, side projects, and life without sacrificing your mental health. Join 6,000+ SF professionals who escaped the toxic hustle. Free forever.",
    keywords: "San Francisco productivity app, SF tech worker tools, Bay Area burnout prevention, Silicon Valley productivity, SF startup tools, San Francisco engineer productivity, Bay Area project management, SF tech industry app, Silicon Valley task manager, San Francisco developer tools, SF entrepreneur productivity, Bay Area work life balance",
    localizedPainPoints: "Tech burnout epidemic, toxic hustle culture pressure, imposter syndrome in Silicon Valley, managing side projects with full-time job, FAANG workload overwhelming",
    localizedBenefits: "Ship more features without burning out, manage side projects sustainably, prove your value without destroying yourself, balance innovation with mental health",
    testimonial: {
      name: "James Park",
      role: "Senior Engineer, SOMA",
      quote: "FAANG life was killing me - constant pressure, side projects piling up, feeling like I was never enough. Dastardly helped me organize everything and actually enjoy building again. Shipped my side project, got promoted, and sleep 8 hours now."
    }
  },
  {
    city: "Chicago",
    state: "IL",
    country: "USA",
    slug: "chicago-il",
    title: "Dastardly Chicago - Midwest Work Ethic Meets Smart Productivity | Free Task Manager for Chicagoans",
    description: "Chicago's hardest workers are achieving more without sacrificing their legendary work ethic. Turn dedication into results with Dastardly's smart system. Join 3,200+ Chicagoans who work smarter, not just harder. Free forever.",
    keywords: "Chicago productivity app, Illinois task manager, Chicago work ethic tools, Midwest productivity app, Chicago entrepreneur tools, Illinois freelancer productivity, Chicago student app, Loop worker productivity, Chicago project management, Illinois goal tracking, Chicago business tools, Midwest time management",
    localizedPainPoints: "Working harder but not seeing results, Midwest work ethic leading to exhaustion, winter blues affecting motivation, balancing multiple jobs, proving yourself in competitive markets",
    localizedBenefits: "Turn hard work into smart work, maintain motivation through brutal winters, organize multiple income streams, achieve recognition you deserve",
    testimonial: {
      name: "Sarah Kowalski",
      role: "Small Business Owner, Wicker Park",
      quote: "Growing up in Chicago, you learn to work hard. But I was exhausted with nothing to show. Dastardly helped me channel that work ethic strategically. Revenue tripled, stress halved. Finally working smart AND hard."
    }
  },
  {
    city: "Austin",
    state: "TX",
    country: "USA",
    slug: "austin-tx",
    title: "Dastardly Austin - Keep Austin Productive & Weird | Free Gamified Task Manager for Creative Professionals",
    description: "Austin's creative entrepreneurs and tech transplants are achieving their weird, wonderful goals with Dastardly. Balance innovation with execution. Join 2,800+ Austinites who turned creativity into reality. Free forever.",
    keywords: "Austin productivity app, Texas task manager, Austin entrepreneur tools, ATX creative productivity, Austin tech worker app, Texas startup tools, Austin freelancer productivity, ATX project management, Austin music industry tools, Texas goal tracking, Austin creative tools, South by Southwest productivity",
    localizedPainPoints: "Too many creative ideas, not enough execution, balancing weird with profitable, rapid growth causing chaos, keeping creative edge while scaling",
    localizedBenefits: "Turn creative chaos into organized achievement, balance innovation with business, scale without losing your weirdness, actually finish your creative projects",
    testimonial: {
      name: "Tyler Morrison",
      role: "Music Producer & Developer, East Austin",
      quote: "Had a million ideas, finished nothing. Music projects, code projects, business ideas - all half-done. Dastardly helped me actually complete things. Released my album, launched my app, kept Austin weird and productive."
    }
  },
  {
    city: "Seattle",
    state: "WA",
    country: "USA",
    slug: "seattle-wa",
    title: "Dastardly Seattle - Beat the Rain & Seasonal Productivity Slumps | Free Task Manager for Seattleites",
    description: "Seattle's tech workers and creatives are staying motivated through gray skies with Dastardly. Combat seasonal blues while shipping your best work. Join 3,500+ Seattleites who thrive year-round. Free forever.",
    keywords: "Seattle productivity app, Washington task manager, Seattle tech worker tools, PNW productivity, Seattle seasonal depression help, Washington entrepreneur app, Seattle Amazon worker productivity, PNW freelancer tools, Seattle startup productivity, Washington goal tracking, Seattle developer tools, Emerald City productivity",
    localizedPainPoints: "Seasonal depression killing motivation, gray days affecting productivity, tech industry pressure, managing Amazon workload, balancing outdoor life with career",
    localizedBenefits: "Stay motivated through Seattle winters, balance tech career with outdoor adventures, manage big tech stress sustainably, maintain productivity despite weather",
    testimonial: {
      name: "Emily Tran",
      role: "Software Engineer, Capitol Hill",
      quote: "Seattle winters destroy my motivation - every year I'd fall behind. Dastardly's reward system kept me going even on the darkest days. Shipped my best work, maintained my streak, conquered the seasonal slump."
    }
  },
  {
    city: "Boston",
    state: "MA",
    country: "USA",
    slug: "boston-ma",
    title: "Dastardly Boston - Ivy League Stress Relief & Academic Productivity | Free Task Manager for Boston Students",
    description: "Boston's students and academics are conquering thesis deadlines and research projects with Dastardly. Turn academic pressure into achievement. Join 4,000+ Bostonians from Harvard, MIT, BU, and beyond. Free forever.",
    keywords: "Boston productivity app, Massachusetts task manager, Harvard student productivity, MIT student tools, Boston University app, Boston academic productivity, Cambridge student tools, Boston college productivity, Massachusetts thesis writing app, Boston research organization, Boston graduate student tools, Ivy League productivity",
    localizedPainPoints: "Academic pressure overwhelming, thesis anxiety paralyzing, competitive environment causing stress, balancing research with teaching, imposter syndrome in elite institutions",
    localizedBenefits: "Break down thesis into manageable quests, organize research without overwhelm, balance teaching and research, prove you belong in the Ivy League",
    testimonial: {
      name: "Michael Zhang",
      role: "PhD Candidate, Cambridge",
      quote: "Thesis anxiety was paralyzing me - 5 years of work felt impossible to finish. Dastardly broke it into daily quests. Defended in 6 months. Every grad student in Boston needs this."
    }
  },
  {
    city: "Miami",
    state: "FL",
    country: "USA",
    slug: "miami-fl",
    title: "Dastardly Miami - Beach Life Meets Business Goals | Free Productivity App for Miami Entrepreneurs",
    description: "Miami's entrepreneurs and creatives are building empires without sacrificing the lifestyle. Balance beach time with business growth using Dastardly. Join 2,100+ Miamians living the dream productively. Free forever.",
    keywords: "Miami productivity app, Florida task manager, Miami Beach entrepreneur tools, South Beach productivity, Miami startup tools, Florida creative productivity, Miami real estate productivity, Brickell business tools, Miami lifestyle balance, Florida goal tracking, Miami Latin entrepreneur tools, South Florida productivity",
    localizedPainPoints: "FOMO vs productivity conflict, balancing lifestyle with business, managing multiple ventures, seasonal business fluctuations, proving Miami is more than party",
    localizedBenefits: "Build business without missing beach days, organize multiple ventures, balance lifestyle and achievement, prove Miami means business",
    testimonial: {
      name: "Carlos Menendez",
      role: "Real Estate Developer, Brickell",
      quote: "Miami moves fast - deals, parties, opportunities everywhere. I was chasing everything, catching nothing. Dastardly helped me focus. Closed $15M in deals while still making it to the beach. That's the Miami dream."
    }
  },
  {
    city: "Denver",
    state: "CO",
    country: "USA",
    slug: "denver-co",
    title: "Dastardly Denver - Mountain Life Balance & Career Achievement | Free Productivity App for Coloradans",
    description: "Denver's outdoor enthusiasts are conquering career goals without missing powder days. Balance adventure with achievement using Dastardly. Join 2,600+ Denverites who have it all. Free forever.",
    keywords: "Denver productivity app, Colorado task manager, Denver outdoor work balance, Colorado entrepreneur tools, Denver remote worker productivity, Colorado ski season productivity, Denver startup tools, Rocky Mountain productivity, Colorado freelancer app, Denver work life balance, Colorado goal tracking, Mile High productivity",
    localizedPainPoints: "Missing powder days for work, balancing outdoor life with career, remote work isolation, seasonal adventure vs productivity, proving you can have both",
    localizedBenefits: "Achieve career goals without missing ski days, balance mountains and meetings, stay productive while embracing Colorado lifestyle, have the outdoor career balance",
    testimonial: {
      name: "Jessica Reynolds",
      role: "Product Manager & Ski Instructor, RiNo",
      quote: "Moved to Denver for the mountains, got stuck in meetings. Dastardly helped me organize work so efficiently I'm hitting career goals AND 50+ ski days. This is why I moved to Colorado."
    }
  },
  {
    city: "Portland",
    state: "OR",
    country: "USA",
    slug: "portland-or",
    title: "Dastardly Portland - Keep Portland Productive & Creative | Free Task Manager for PDX Makers",
    description: "Portland's makers, artists, and sustainable entrepreneurs are turning creative chaos into finished projects. Organize your craft without killing the vibe. Join 2,300+ Portlanders making things happen. Free forever.",
    keywords: "Portland productivity app, Oregon task manager, PDX creative tools, Portland maker productivity, Oregon artist tools, Portland sustainable business, PDX freelancer app, Portland craft business tools, Oregon creative productivity, Portland project management, PDX entrepreneur tools, Keep Portland Productive",
    localizedPainPoints: "Too many creative projects unfinished, balancing art with income, sustainable business feeling impossible, creative chaos overwhelming, proving Portland productivity",
    localizedBenefits: "Finish creative projects, balance art with business, build sustainable income, organize craft without corporate soul-sucking, keep Portland creative",
    testimonial: {
      name: "River McKenzie",
      role: "Ceramic Artist & Shop Owner, Alberta Arts",
      quote: "Had 20 half-finished collections and a failing Etsy shop. Dastardly helped me organize the creative chaos. Finished 3 collections, tripled revenue, kept my artistic integrity. Portland makers need this."
    }
  },
  {
    city: "London",
    country: "UK",
    slug: "london-uk",
    title: "Dastardly London - Conquer the Commute & Corporate Pressure | Free Productivity App for Londoners",
    description: "London's professionals are beating tube commute stress and corporate pressure with Dastardly. Turn your daily grind into actual achievement. Join 7,500+ Londoners thriving in the capital. Free forever.",
    keywords: "London productivity app, UK task manager, London commuter productivity, British professional tools, London startup productivity, UK entrepreneur app, London tube time productivity, City of London worker tools, London project management, UK goal tracking, London work life balance, British business productivity",
    localizedPainPoints: "Brutal commute wasting hours, corporate pressure overwhelming, expensive city requiring hustle, balancing multiple jobs for London rent, competitive market exhausting",
    localizedBenefits: "Turn tube time productive, manage corporate demands without burnout, organize side hustles, afford London life sustainably, thrive not just survive",
    testimonial: {
      name: "Priya Sharma",
      role: "Marketing Manager, Shoreditch",
      quote: "2 hours daily on the tube, corporate pressure at the bank, side hustle to afford rent. Dastardly turned my commute into planning time and organized the chaos. Promoted and actually enjoying London again."
    }
  },
  {
    city: "Toronto",
    country: "Canada",
    slug: "toronto-canada",
    title: "Dastardly Toronto - Canadian Productivity Without the American Burnout | Free Task Manager for Torontonians",
    description: "Toronto's diverse professionals are achieving success with Canadian work-life balance. Prove you can be productive and polite. Join 4,200+ Torontonians working smarter. Free forever.",
    keywords: "Toronto productivity app, Canada task manager, Toronto professional tools, Canadian entrepreneur app, Toronto startup productivity, Ontario freelancer tools, Toronto student productivity, Canadian work life balance, Toronto project management, Canada goal tracking, Toronto tech worker tools, Canadian business productivity",
    localizedPainPoints: "Proving yourself in competitive market, balancing success with Canadian values, harsh winters affecting motivation, expensive housing requiring hustle, managing diverse projects",
    localizedBenefits: "Achieve success without American burnout, stay motivated through Canadian winters, organize hustle sustainably, balance ambition with wellness",
    testimonial: {
      name: "Kevin Wu",
      role: "Tech Entrepreneur, King West",
      quote: "Toronto taught me to work hard without losing myself. Dastardly helped me build my startup while maintaining that Canadian balance. Raised our Series A, still make it home for dinner. That's the Toronto way."
    }
  },
  {
    city: "Sydney",
    country: "Australia",
    slug: "sydney-australia",
    title: "Dastardly Sydney - Aussie Work-Life Balance & Beach Productivity | Free Task Manager for Sydneysiders",
    description: "Sydney's professionals are nailing career goals without sacrificing the beach lifestyle. Work hard, surf harder with Dastardly. Join 3,800+ Sydneysiders living the dream. Free forever.",
    keywords: "Sydney productivity app, Australia task manager, Australian entrepreneur tools, Sydney beach work balance, Australian startup productivity, Sydney professional tools, Aussie freelancer app, Sydney work life balance, Australian project management, Sydney goal tracking, Australian business tools, Sydney harbor productivity",
    localizedPainPoints: "Missing beach time for work, expensive city requiring hustle, balancing career with Aussie lifestyle, competitive job market, proving remote work effectiveness",
    localizedBenefits: "Hit career goals without missing surf, organize work around lifestyle, afford Sydney sustainably, work hard play hard effectively, embrace Aussie balance",
    testimonial: {
      name: "Emma Thompson",
      role: "Digital Strategist, Bondi",
      quote: "Moved to Sydney for the lifestyle, got trapped in corporate grind. Dastardly organized my work so well I'm exceeding KPIs AND surfing every morning. This is why we live in Sydney, mate."
    }
  },
  {
    city: "Melbourne",
    country: "Australia",
    slug: "melbourne-australia",
    title: "Dastardly Melbourne - Creative Capital Productivity | Free Task Manager for Melbourne Artists & Entrepreneurs",
    description: "Melbourne's artists, baristas, and startup founders are turning creative culture into actual income. Balance cafe culture with career. Join 3,400+ Melburnians making art pay. Free forever.",
    keywords: "Melbourne productivity app, Australia creative tools, Melbourne artist productivity, Australian cafe culture productivity, Melbourne startup tools, Victoria freelancer app, Melbourne creative entrepreneur, Australian project management, Melbourne coffee culture productivity, Victoria goal tracking, Melbourne arts productivity, Australian creative business",
    localizedPainPoints: "Making art pay the bills, balancing cafe culture with deadlines, creative scene not profitable, expensive city requiring income, finishing creative projects",
    localizedBenefits: "Turn creativity into income, balance coffee culture with productivity, finish artistic projects, afford Melbourne doing what you love, make the scene sustainable",
    testimonial: {
      name: "Luca Rossini",
      role: "Freelance Designer & Cafe Owner, Fitzroy",
      quote: "Melbourne's creative scene is amazing but broke. Dastardly helped me organize client work and my cafe simultaneously. Doubled my design income, cafe's profitable, still hit every gallery opening. Living the Melbourne dream."
    }
  },
  {
    city: "Berlin",
    country: "Germany",
    slug: "berlin-germany",
    title: "Dastardly Berlin - Startup Culture Productivity | Free Task Manager for Berlin Entrepreneurs & Creatives",
    description: "Berlin's international startup scene is building the future with Dastardly. Balance creativity, nightlife, and world-changing ideas. Join 2,900+ Berliners disrupting industries. Free forever.",
    keywords: "Berlin productivity app, Germany task manager, Berlin startup tools, German entrepreneur app, Berlin creative productivity, Germany freelancer tools, Berlin tech scene productivity, German project management, Berlin digital nomad tools, Germany goal tracking, Berlin innovation productivity, German startup culture",
    localizedPainPoints: "Chaotic startup culture, balancing nightlife with productivity, visa uncertainty affecting focus, making Berlin rent in creative field, managing international team",
    localizedBenefits: "Organize startup chaos, balance club culture with business, manage international projects, build sustainable Berlin life, turn creativity into revenue",
    testimonial: {
      name: "Sofia Petrov",
      role: "Startup Founder, Kreuzberg",
      quote: "Berlin's startup scene is wild - ideas everywhere, execution nowhere. Dastardly brought structure to our chaos. Raised €2M seed, still made it to Berghain. That's Berlin productivity."
    }
  },
  {
    city: "Singapore",
    country: "Singapore",
    slug: "singapore",
    title: "Dastardly Singapore - High-Performance Productivity Without the Burnout | Free Task Manager for Singapore Professionals",
    description: "Singapore's high achievers are maintaining excellence without sacrificing wellness. Balance ambition with sustainability using Dastardly. Join 3,200+ Singaporeans thriving not just surviving. Free forever.",
    keywords: "Singapore productivity app, Singapore task manager, Singapore professional tools, Singapore entrepreneur app, Singapore startup productivity, Singapore work culture tools, Singapore project management, Singapore goal tracking, Singapore business productivity, Singapore work life balance, Singapore efficiency tools, Singapore career success",
    localizedPainPoints: "Intense work culture causing burnout, pressure to be perfect, competitive environment exhausting, expensive city requiring hustle, proving worth constantly",
    localizedBenefits: "Achieve excellence sustainably, manage pressure without breaking, organize high-performance work, afford Singapore lifestyle, succeed without burnout",
    testimonial: {
      name: "Amanda Tan",
      role: "Finance Director, Raffles Place",
      quote: "Singapore's work culture nearly broke me - 80 hour weeks, constant pressure. Dastardly helped me reorganize for efficiency over hours. Hit all targets working 50 hours. Excellence doesn't require destruction."
    }
  },
  {
    city: "Dublin",
    country: "Ireland",
    slug: "dublin-ireland",
    title: "Dastardly Dublin - Tech Hub Productivity with Irish Balance | Free Task Manager for Dublin Professionals",
    description: "Dublin's tech professionals are achieving Silicon Valley results with Irish work-life balance. Build your career without losing the craic. Join 2,400+ Dubliners having it all. Free forever.",
    keywords: "Dublin productivity app, Ireland task manager, Dublin tech worker tools, Irish entrepreneur app, Dublin startup productivity, Ireland professional tools, Dublin work life balance, Irish project management, Dublin Silicon Docks productivity, Ireland goal tracking, Dublin tech hub tools, Irish business productivity",
    localizedPainPoints: "Silicon Valley pressure in Dublin, expensive housing requiring hustle, balancing craic with career, proving Irish tech scene, managing multinational expectations",
    localizedBenefits: "Hit tech targets with Irish balance, organize career sustainably, afford Dublin life, prove tech excellence, keep the craic while crushing goals",
    testimonial: {
      name: "Sean O'Connor",
      role: "Senior Developer, Silicon Docks",
      quote: "Working for a Valley company from Dublin meant American pressure, Irish rent. Dastardly helped me ship features efficiently without losing myself. Promoted to tech lead, still make the pub on Friday. That's Dublin tech."
    }
  }
];

export const getCitySEO = (slug: string): CitySEO | undefined => {
  return citySEOData.find(city => city.slug === slug);
};

export const getAllCitySlugs = (): string[] => {
  return citySEOData.map(city => city.slug);
};
