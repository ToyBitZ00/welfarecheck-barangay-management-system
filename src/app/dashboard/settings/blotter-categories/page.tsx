import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import BlotterCategoriesView from "@/components/settings/blotter-categories-view";
import {
  addBlotterCategory,
  renameBlotterCategory,
  setBlotterCategoryActive,
} from "./actions";
import type { BlotterCategory } from "@/components/reports/types";

export default async function BlotterCategoriesPage() {
  const role = await getCurrentRole();
  if (role !== "admin" && role !== "secretary") {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blotter_categories")
    .select("id, code, name, is_active, sort_order")
    .order("sort_order");

  return (
    <BlotterCategoriesView
      categories={(data ?? []) as BlotterCategory[]}
      addCategory={addBlotterCategory}
      renameCategory={renameBlotterCategory}
      setCategoryActive={setBlotterCategoryActive}
      error={error?.message}
    />
  );
}
