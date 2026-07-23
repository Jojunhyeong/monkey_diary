import { OutfitDetail } from "@/components/outfit/outfit-detail";

export default async function OutfitDetailRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OutfitDetail id={id} />;
}
