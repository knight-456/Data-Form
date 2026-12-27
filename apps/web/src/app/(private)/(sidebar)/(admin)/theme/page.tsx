import { redirect } from "next/navigation";

export default function LegacyThemeRedirect() {
  redirect("/settings/theme");
}
