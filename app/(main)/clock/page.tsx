import { ContentPage } from "../../content-page";
import { TimeTools } from "./time-tools";

export const metadata = { title: "时钟工具" };

export default function ClockPage() {
  return <ContentPage active="/clock/" title="时钟工具"><TimeTools /></ContentPage>;
}
