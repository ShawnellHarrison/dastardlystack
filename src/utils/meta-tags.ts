import { CitySEO } from '../data/city-seo';

export const updateMetaTags = (citySEO: CitySEO) => {
  document.title = citySEO.title;

  updateMetaTag('name', 'description', citySEO.description);
  updateMetaTag('name', 'keywords', citySEO.keywords);
  updateMetaTag('name', 'title', citySEO.title);

  updateMetaTag('property', 'og:title', citySEO.title);
  updateMetaTag('property', 'og:description', citySEO.description);
  updateMetaTag('property', 'og:url', `https://dastardly.app/${citySEO.slug}`);

  updateMetaTag('name', 'twitter:title', citySEO.title);
  updateMetaTag('name', 'twitter:description', citySEO.description);

  updateStructuredData(citySEO);
};

const updateMetaTag = (attribute: string, key: string, content: string) => {
  let element = document.querySelector(`meta[${attribute}="${key}"]`);

  if (element) {
    element.setAttribute('content', content);
  } else {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    element.setAttribute('content', content);
    document.head.appendChild(element);
  }
};

const updateStructuredData = (citySEO: CitySEO) => {
  const citySpecificSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": `Dastardly - ${citySEO.city}`,
    "description": citySEO.description,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": citySEO.city,
      "addressRegion": citySEO.state || citySEO.country,
      "addressCountry": citySEO.country
    },
    "areaServed": {
      "@type": "City",
      "name": citySEO.city
    },
    "review": {
      "@type": "Review",
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": "5",
        "bestRating": "5"
      },
      "author": {
        "@type": "Person",
        "name": citySEO.testimonial.name,
        "jobTitle": citySEO.testimonial.role
      },
      "reviewBody": citySEO.testimonial.quote
    },
    "url": `https://dastardly.app/${citySEO.slug}`,
    "priceRange": "Free"
  };

  let scriptTag = document.querySelector('script[data-schema="city-specific"]');

  if (!scriptTag) {
    scriptTag = document.createElement('script');
    scriptTag.setAttribute('type', 'application/ld+json');
    scriptTag.setAttribute('data-schema', 'city-specific');
    document.head.appendChild(scriptTag);
  }

  scriptTag.textContent = JSON.stringify(citySpecificSchema);
};

export const detectUserCity = (): string | null => {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const timezoneToCity: Record<string, string> = {
    'America/New_York': 'new-york-ny',
    'America/Chicago': 'chicago-il',
    'America/Denver': 'denver-co',
    'America/Los_Angeles': 'los-angeles-ca',
    'America/Phoenix': 'austin-tx',
    'America/Toronto': 'toronto-canada',
    'Europe/London': 'london-uk',
    'Europe/Dublin': 'dublin-ireland',
    'Europe/Berlin': 'berlin-germany',
    'Australia/Sydney': 'sydney-australia',
    'Australia/Melbourne': 'melbourne-australia',
    'Asia/Singapore': 'singapore'
  };

  return timezoneToCity[timezone] || null;
};

export const generateCityMetaHTML = (citySEO: CitySEO): string => {
  return `
    <title>${citySEO.title}</title>
    <meta name="title" content="${citySEO.title}" />
    <meta name="description" content="${citySEO.description}" />
    <meta name="keywords" content="${citySEO.keywords}" />

    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://dastardly.app/${citySEO.slug}" />
    <meta property="og:title" content="${citySEO.title}" />
    <meta property="og:description" content="${citySEO.description}" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="https://dastardly.app/${citySEO.slug}" />
    <meta name="twitter:title" content="${citySEO.title}" />
    <meta name="twitter:description" content="${citySEO.description}" />

    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": "Dastardly - ${citySEO.city}",
      "description": "${citySEO.description}",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "${citySEO.city}",
        "addressRegion": "${citySEO.state || citySEO.country}",
        "addressCountry": "${citySEO.country}"
      },
      "areaServed": {
        "@type": "City",
        "name": "${citySEO.city}"
      },
      "review": {
        "@type": "Review",
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": "5",
          "bestRating": "5"
        },
        "author": {
          "@type": "Person",
          "name": "${citySEO.testimonial.name}",
          "jobTitle": "${citySEO.testimonial.role}"
        },
        "reviewBody": "${citySEO.testimonial.quote}"
      },
      "url": "https://dastardly.app/${citySEO.slug}",
      "priceRange": "Free"
    }
    </script>
  `;
};
