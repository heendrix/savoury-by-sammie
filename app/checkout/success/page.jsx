import SuccessClient from "@/components/SuccessClient";
export const metadata = { title: "Payment | Savoury by Sammie" };
export default function Page({ searchParams }) {
  return <SuccessClient reference={searchParams?.reference || searchParams?.trxref || ""} />;
}
