import { redirect } from "next/navigation";
import { getCurrentRole } from "@/lib/auth/roles";
import PublicPostForm from "@/components/public/public-post-form";
import { PageHeader } from "@/components/ui/primitives";
import { createPublicPost } from "../actions";

export default async function NewPublicPostPage() {
  const role = await getCurrentRole();
  if (!role || !["admin", "secretary"].includes(role)) {
    redirect("/dashboard/public");
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader
        title="New public post"
        titleClassName="mb-4 text-2xl font-semibold"
      />
      <PublicPostForm
        action={createPublicPost}
        cancelHref="/dashboard/public"
        submitLabel="Create post"
      />
    </div>
  );
}
