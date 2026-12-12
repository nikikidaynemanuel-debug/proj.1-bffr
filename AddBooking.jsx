import React from 'react';
import { useLocation } from 'react-router-dom';
import BookingForm from '../Components/BookingForm';

function AddBooking() {
  const location = useLocation();
  const promoCode = location.state && location.state.promoCode
    ? location.state.promoCode
    : '';

  return (
    <section className="add-booking-page">
      <header className="add-booking-header">
        <h1>Add a Booking</h1>
        <p>Send a request with the date and plans you have in mind.</p>
      </header>
      <BookingForm initialPromoCode={promoCode} />
    </section>
  );
}

export default AddBooking;