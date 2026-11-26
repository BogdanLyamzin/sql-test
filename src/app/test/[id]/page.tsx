import { notFound } from "next/navigation";
import { tests } from "../../../data";
import { TestWorkspace } from "../../../components/test-workspace";

export function generateStaticParams() {
  return tests.map((test) => ({ id: String(test.id) }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const test = tests.find((test) => String(test.id) === id);
  return {
    title: test
      ? `Тест ${test.id}: ${test.title} — SQL Lab`
      : "Тест не знайдено — SQL Lab",
  };
}
export default async function TestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const test = tests.find((test) => String(test.id) === id);
  if (!test) notFound();
  return <TestWorkspace test={test} />;
}
