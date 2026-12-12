import React from 'react';
import { useNavigate } from 'react-router-dom';
import PromoCard from '../Components/PromoCard.jsx';

const promos = [
  {
    code: 'FIRSTDATE',
    discount: '10% off',
    title: 'A little something for your first date',
    description: 'Use this sample offer when making your first booking.'
  },
  {
    code: 'WEEKDAY',
    discount: '15% off',
    title: 'Make a weekday special',
    description: 'A sample offer for a booking scheduled Monday through Friday.'
  },
  {
    code: 'DATE150',
    discount: '₱150 off',
    title: 'Save on your next date',
    description: 'Use this sample offer on a future date booking.'
  }
];

function Promo() {
  const navigate = useNavigate();

  const handleUsePromo = (promoCode) => {
    navigate('/addbooking', { state: { promoCode } });
  };

  return (
    <section className="promo-page">
      <header className="promo-header">
        <h1>Promotions</h1>
        <p>Pick an offer and add its code to your booking request.</p>
      </header>

      <div className="promo-grid">
        {promos.map((promo) => (
          <PromoCard key={promo.code} promo={promo} onUsePromo={handleUsePromo} />
        ))}
      </div>

      <p className="promo-disclaimer">
        These are sample promotions for the project demo. They are not validated
        or applied to a payment.
      </p>
    </section>
  );
}

export default Promo;