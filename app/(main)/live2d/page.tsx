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
      <p className="mx-auto mt-3 max-w-xl text-center text-xs leading-relaxed text-[var(--color-muted-text)]">
        本作品的角色在运用株式会社Live2D的著作物素材样本时依据了株式会社Live2D规定的协议。本作品完全根据制作者的自我裁量制作而成。{" "}
        <a className="note-source" href="https://www.live2d.com/zh-CHS/learn/sample/model-terms/" target="_blank" rel="noopener noreferrer">素材使用条款</a>
      </p>
    </ContentPage>
  );
}