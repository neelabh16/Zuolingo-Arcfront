import { notFound } from "next/navigation";
import { Entry, Landing } from "../Entry";
import Dashboard from "../Dashboard";
import Lesson from "../Lesson";
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const { path = [] } = await params;
  if (!path.length) return <Landing />;
  if (path[0] === "lesson" && path.length === 2 && /^[1-9]\d*$/.test(path[1]))
    return <Lesson skill={Number(path[1])} />;
  if (
    path[0] === "guidebook" &&
    ((path.length === 2 && /^[1-9]\d*$/.test(path[1])) ||
      (path.length === 3 && path[1] === "es" && /^[1-9]\d*$/.test(path[2])))
  ) {
    return (
      <Dashboard
        path="guidebook"
        guidebookUnit={Number(path[path.length - 1])}
      />
    );
  }
  if (path.length !== 1) notFound();
  if (["login", "signup", "welcome"].includes(path[0]))
    return <Entry path={path[0]} />;
  if (
    [
      "learn",
      "sections",
      "practice",
      "leaderboards",
      "quests",
      "shop",
      "profile",
      "settings",
    ].includes(path[0])
  )
    return <Dashboard path={path[0]} />;
  notFound();
}
