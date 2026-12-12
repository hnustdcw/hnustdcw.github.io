import { LegacyRoute } from "../../../components/LegacyRoute";

export const metadata = { title: "关于" };

export default function ProfilePage() {
  return <LegacyRoute href="/about/" label="前往关于页面" />;
}
