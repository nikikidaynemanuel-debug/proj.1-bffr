function PromoCard({ promo, onUsePromo }) {
  return (
    <article className="promo-card">
      <div className="promo-card-discount">{promo.discount}</div>
      <div className="promo-card-content">
        <h2>{promo.title}</h2>
        <p>{promo.description}</p>
        <p className="promo-code">
          Promo code: <strong>{promo.code}</strong>
        </p>
        <button type="button" onClick={() => onUsePromo(promo.code)}>
          Use this promo
        </button>
      </div>
    </article>
  );
}

export default PromoCard;