# Quick Implementation Guide: City-Specific SEO

## Step 1: Update Your Main App Router

Edit `src/main.tsx` to include city routes:

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App';
import CityLanding from './components/CityLanding';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />

        {/* City-specific landing pages */}
        <Route path="/new-york-ny" element={<CityLanding />} />
        <Route path="/los-angeles-ca" element={<CityLanding />} />
        <Route path="/san-francisco-ca" element={<CityLanding />} />
        <Route path="/chicago-il" element={<CityLanding />} />
        <Route path="/austin-tx" element={<CityLanding />} />
        <Route path="/seattle-wa" element={<CityLanding />} />
        <Route path="/boston-ma" element={<CityLanding />} />
        <Route path="/miami-fl" element={<CityLanding />} />
        <Route path="/denver-co" element={<CityLanding />} />
        <Route path="/portland-or" element={<CityLanding />} />
        <Route path="/london-uk" element={<CityLanding />} />
        <Route path="/toronto-canada" element={<CityLanding />} />
        <Route path="/sydney-australia" element={<CityLanding />} />
        <Route path="/melbourne-australia" element={<CityLanding />} />
        <Route path="/berlin-germany" element={<CityLanding />} />
        <Route path="/singapore" element={<CityLanding />} />
        <Route path="/dublin-ireland" element={<CityLanding />} />

        {/* Catch-all for dynamic city routing */}
        <Route path="/:citySlug" element={<CityLanding />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
```

## Step 2: Test City Pages

Visit these URLs to test:
- `http://localhost:5173/new-york-ny`
- `http://localhost:5173/san-francisco-ca`
- `http://localhost:5173/london-uk`

You should see:
1. Updated page title in browser tab
2. Same Dastardly app functionality
3. Hidden SEO content in page source
4. Updated meta tags in `<head>`

## Step 3: Verify SEO Implementation

### Check Meta Tags
Open browser dev tools and inspect the `<head>`:

```html
<title>Dastardly NYC - Stop Procrastinating & Beat Manhattan Hustle Burnout...</title>
<meta name="description" content="NYC's most overwhelmed professionals...">
<meta property="og:title" content="Dastardly NYC...">
```

### Check Structured Data
Look for `<script type="application/ld+json">` with city-specific data:

```json
{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "Dastardly - New York",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "New York",
    "addressRegion": "NY",
    "addressCountry": "USA"
  }
}
```

### Check Hidden SEO Content
View page source and search for hidden content:

```html
<div style="display: none;">
  <h1>Dastardly NYC - Stop Procrastinating...</h1>
  <h3>Common Productivity Challenges in New York</h3>
  <blockquote>
    <p>"Running a startup in NYC..."</p>
    <cite>- Marcus Chen, Startup Founder, Brooklyn</cite>
  </blockquote>
</div>
```

## Step 4: Deploy Configuration

### Update `_redirects` for Netlify/Vercel
Your current `_redirects` file should already handle this:

```
/*    /index.html   200
```

This ensures all city routes serve the main app with client-side routing.

### For Vercel, add `vercel.json`:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

## Step 5: Google Search Console Setup

1. Go to Google Search Console
2. Add each city URL as a property:
   - `https://dastardly.app/new-york-ny`
   - `https://dastardly.app/san-francisco-ca`
   - etc.

3. Submit sitemap: `https://dastardly.app/sitemap.xml`

4. Request indexing for high-priority cities

## Step 6: Analytics Tracking

Add city tracking to your analytics:

```typescript
// In CityLanding.tsx
useEffect(() => {
  if (citySEO) {
    // Google Analytics
    window.gtag?.('event', 'page_view', {
      page_title: citySEO.title,
      page_location: window.location.href,
      city: citySEO.city,
      country: citySEO.country
    });

    // Or with your analytics service
    analytics.track('City Page View', {
      city: citySEO.city,
      slug: citySEO.slug,
      country: citySEO.country,
      timestamp: new Date().toISOString()
    });
  }
}, [citySEO]);
```

## Step 7: Create Google Ads Campaigns

### Campaign Structure
```
Campaign: Dastardly - City Targeting
├── Ad Group: New York
│   ├── Keywords: "NYC productivity app", "New York task manager"
│   └── Landing: /new-york-ny
├── Ad Group: San Francisco
│   ├── Keywords: "SF productivity app", "Bay Area task manager"
│   └── Landing: /san-francisco-ca
└── Ad Group: London
    ├── Keywords: "London productivity app", "UK task manager"
    └── Landing: /london-uk
```

### Example Ad Copy (NYC)
**Headline 1:** Stop Procrastinating in NYC
**Headline 2:** 5,000+ New Yorkers Crushing Goals
**Headline 3:** Free Productivity App
**Description:** Turn your Manhattan hustle into achievement without burnout. Gamified tasks, XP rewards, real results. Free forever.
**URL:** dastardly.app/new-york-ny

## Step 8: Social Proof Integration

Show city-specific testimonials in the app:

```typescript
// In your components
import { getCitySEO, detectUserCity } from '../utils/meta-tags';

const citySlug = detectUserCity();
const citySEO = citySlug ? getCitySEO(citySlug) : null;

{citySEO && (
  <div className="testimonial">
    <p>"{citySEO.testimonial.quote}"</p>
    <cite>- {citySEO.testimonial.name}, {citySEO.testimonial.role}</cite>
  </div>
)}
```

## Step 9: A/B Testing

Test different versions:

### Test 1: Headlines
- Version A: "[City] Productivity App"
- Version B: "Stop Procrastinating in [City]"
- Version C: "Join [X] [City] Users Who 3x Their Productivity"

### Test 2: Social Proof
- Version A: Show city-specific testimonial
- Version B: Show total user count
- Version C: Show both

### Test 3: CTA
- Version A: "Start Free"
- Version B: "Join [X] [City] Users"
- Version C: "Stop Procrastinating Today"

## Step 10: Content Marketing

### Blog Post Ideas
1. "The Ultimate [City] Productivity Guide"
2. "10 Ways [City] Professionals Beat Burnout"
3. "Why [City Industry] Workers Love Gamified Productivity"
4. "From [City Pain Point] to [City Benefit]: Success Stories"

### Social Media
- Share city-specific testimonials weekly
- Use city hashtags (#NYCStartups, #SFTech, #LondonLife)
- Tag local influencers and communities
- Run geo-targeted ads on Instagram/Facebook

### Community Outreach
- Partner with local coworking spaces
- Sponsor local meetups and conferences
- Offer student discounts at local universities
- Create city-specific case studies

## Quick Wins Checklist

- [ ] Routes implemented and tested
- [ ] Meta tags updating correctly
- [ ] Structured data validated (use Google's Rich Results Test)
- [ ] Sitemap submitted to Google Search Console
- [ ] Analytics tracking city pages
- [ ] Google Ads campaign for top 3 cities
- [ ] Social media posts for top 5 cities
- [ ] Blog post written for #1 target city

## Expected Timeline

- **Week 1:** Implementation and testing
- **Week 2:** Submit to search engines, start ads
- **Week 4-6:** See initial ranking improvements
- **Month 2-3:** Rank in top 10 for city keywords
- **Month 3-6:** Rank in top 3 for most city keywords
- **Month 6+:** Consistent organic traffic from city searches

## Success Metrics to Track

1. **Organic Traffic by City Page**
   - Goal: 100+ visitors/month per city within 3 months

2. **Keyword Rankings**
   - Goal: Top 10 for "[city] productivity app"
   - Goal: Top 5 for "[city] task manager"

3. **Conversion Rate by City**
   - Compare city page conversions to homepage
   - Goal: 20-30% higher conversion from city pages

4. **Ad Performance by City**
   - Track cost per acquisition by city
   - Identify highest-ROI cities

5. **Featured Snippets**
   - Goal: Capture 3+ featured snippets with city FAQs

---

## Pro Tips

1. **Start with your best cities**: Focus on 3-5 cities where you have the most users or highest conversion rates

2. **Localize beyond SEO**: Actually engage with local communities, attend meetups, sponsor local events

3. **User-generated content**: Ask users in each city to share their success stories

4. **Local partnerships**: Partner with city-specific services (NYC subway app, SF transit, etc.)

5. **Seasonal campaigns**: Target Boston during thesis season, Denver during ski season, Miami during snowbird season

6. **Language localization**: For Berlin/Singapore, consider multilingual versions

7. **Local influencers**: Partner with productivity YouTubers/bloggers in each city

8. **Press coverage**: Reach out to city-specific tech blogs and news sites

---

**Need Help?** Check CITY-SEO-GUIDE.md for detailed documentation or CITY-MARKETING-COPY.md for ad copy templates.
