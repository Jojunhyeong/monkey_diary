import { DiaryEditLoader } from "@/components/diary/diary-edit-loader";

export default async function EditDiaryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DiaryEditLoader id={id} />;
}
