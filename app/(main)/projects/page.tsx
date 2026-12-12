import { ContentPage } from "../../content-page";
import { ProjectList } from "./project-list";

export const metadata = { title: "项目" };

export default function ProjectsIndex() {
  return (
    <ContentPage active="/projects/" title="项目" description="把研究问题做成可以操作的小实验。" stickyNavigation>
      <ProjectList />
    </ContentPage>
  );
}
