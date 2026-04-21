import { BookingForm } from "@/components/booking/booking-form";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";

export default function BookingPage() {
  return (
    <>
      <Header mode="inner" />
      <BookingForm />
      <Footer />
    </>
  );
}

