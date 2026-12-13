import { redirect } from "next/navigation";

export default function TrucksRedirect() {
  redirect("/transportation?tab=fleet");
}
