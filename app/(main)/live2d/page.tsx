import { ContentPage } from "../../content-page";
import { Live2DStage } from "../../live2d-stage";

export const metadata = { title: "Live2D" };

export default function Live2DPage() {
  return (
    <ContentPage active="/live2d/" title="Live2D">
      <div className="flex min-h-[calc(100svh-192px)] items-center justify-center">
        <Live2DStage />
      </div>
      <p className="text-center text-sm leading-relaxed text-[var(--color-muted-text)]">
        虹色 Mao · 移动指针试试。在宽屏桌面设置里可以开启看板娘。
      </p>
    </ContentPage>
  );
}