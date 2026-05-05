export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";

import { BookingForm } from "@/components/booking/booking-form";
import { createSupabaseSSRClient } from "@/lib/supabase";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";

export default async function BookingPage() {
  const supabase = await createSupabaseSSRClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/client/auth?tab=signup&next=/booking");
  }

  return (
    <>
      <Header mode="inner" />
      <BookingForm />
      <Footer />
    </>
  );
}
