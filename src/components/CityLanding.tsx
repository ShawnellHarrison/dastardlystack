import { useEffect } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { getCitySEO } from '../data/city-seo';
import { updateMetaTags } from '../utils/meta-tags';
import App from '../App';

export default function CityLanding() {
  const { citySlug } = useParams<{ citySlug: string }>();

  const citySEO = citySlug ? getCitySEO(citySlug) : null;

  useEffect(() => {
    if (citySEO) {
      updateMetaTags(citySEO);
    }
  }, [citySEO]);

  if (!citySEO) {
    return <Navigate to="/" replace />;
  }

  return (
    <div>
      <div className="hidden">
        <h1>{citySEO.title}</h1>
        <p>{citySEO.description}</p>
        <div>
          <h2>Why {citySEO.city} Professionals Love Dastardly</h2>
          <h3>Common Challenges in {citySEO.city}:</h3>
          <p>{citySEO.localizedPainPoints}</p>
          <h3>How Dastardly Helps {citySEO.city} Users:</h3>
          <p>{citySEO.localizedBenefits}</p>
          <h3>Success Story from {citySEO.city}:</h3>
          <blockquote>
            <p>"{citySEO.testimonial.quote}"</p>
            <cite>- {citySEO.testimonial.name}, {citySEO.testimonial.role}</cite>
          </blockquote>
        </div>
      </div>

      <App />
    </div>
  );
}
