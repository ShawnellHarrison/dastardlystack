import { citySEOData } from '../data/city-seo';
import { generateCityMetaHTML } from '../utils/meta-tags';

export const generateCitySitemap = (): string => {
  const baseUrl = 'https://dastardly.app';
  const currentDate = new Date().toISOString().split('T')[0];

  const cityUrls = citySEOData.map(city => `
  <url>
    <loc>${baseUrl}/${city.slug}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>${cityUrls}
</urlset>`;
};

export const generateCityPageHTML = (citySlug: string): string => {
  const citySEO = citySEOData.find(city => city.slug === citySlug);

  if (!citySEO) {
    throw new Error(`City not found: ${citySlug}`);
  }

  const metaTags = generateCityMetaHTML(citySEO);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    ${metaTags}

    <!-- Canonical URL -->
    <link rel="canonical" href="https://dastardly.app/${citySEO.slug}" />

    <!-- City-Specific Content for SEO -->
    <meta name="geo.region" content="${citySEO.country}" />
    <meta name="geo.placename" content="${citySEO.city}" />

    <!-- Additional City Metadata -->
    <meta name="city_pain_points" content="${citySEO.localizedPainPoints}" />
    <meta name="city_benefits" content="${citySEO.localizedBenefits}" />
    <meta name="local_testimonial" content="${citySEO.testimonial.quote}" />
  </head>
  <body>
    <!-- Hidden SEO Content -->
    <div style="display: none;">
      <h1>${citySEO.title}</h1>
      <h2>Productivity App for ${citySEO.city} Professionals</h2>
      <p>${citySEO.description}</p>

      <section>
        <h3>Why ${citySEO.city} Professionals Choose Dastardly</h3>
        <p>Join thousands of users in ${citySEO.city} who have transformed their productivity with Dastardly's gamified task management system.</p>
      </section>

      <section>
        <h3>Common Productivity Challenges in ${citySEO.city}</h3>
        <p>${citySEO.localizedPainPoints}</p>
      </section>

      <section>
        <h3>How Dastardly Helps ${citySEO.city} Users Succeed</h3>
        <p>${citySEO.localizedBenefits}</p>
      </section>

      <section>
        <h3>Success Story from ${citySEO.city}</h3>
        <blockquote>
          <p>"${citySEO.testimonial.quote}"</p>
          <footer>
            <cite>- ${citySEO.testimonial.name}, ${citySEO.testimonial.role}</cite>
          </footer>
        </blockquote>
      </section>

      <section>
        <h3>Free Productivity Tools for ${citySEO.city}</h3>
        <ul>
          <li>Gamified task management system</li>
          <li>XP rewards for completed quests</li>
          <li>Project planning and organization</li>
          <li>Achievement tracking and streaks</li>
          <li>Shopping list manager</li>
          <li>AI-powered writing tools</li>
        </ul>
      </section>

      <section>
        <h3>Join ${citySEO.city}'s Most Productive Community</h3>
        <p>Start using Dastardly today - completely free, no credit card required. Transform your productivity and achieve your goals like thousands of other ${citySEO.city} users.</p>
      </section>
    </div>

    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`;
};

export const generateAllCityData = () => {
  console.log('City Pages Available:');
  console.log('=====================\n');

  citySEOData.forEach(city => {
    console.log(`${city.city}, ${city.state || city.country}`);
    console.log(`Slug: ${city.slug}`);
    console.log(`URL: https://dastardly.app/${city.slug}`);
    console.log('---');
  });

  console.log(`\nTotal Cities: ${citySEOData.length}`);
  console.log('\nSitemap entries ready for generation');
};

if (import.meta.url === `file://${process.argv[1]}`) {
  generateAllCityData();
}
