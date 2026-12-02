"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";

async function requireSettingsRole() {
  const role = await getCurrentRole();
  if (role !== "admin" && role !== "secretary") {
    throw new Error("Not authorized");
  }
}

function codeFromCategoryName(name: string) {
  const code = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 64);
  return code || "category";
}

export async function addBlotterCategory(formData: FormData) {
  await requireSettingsRole();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Category name is required.");
  if (name.length > 120) throw new Error("Category name is too long.");

  const code = codeFromCategoryName(name);
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("blotter_categories")
    .select("id")
    .eq("code", code)
    .maybeSingle();
  if (existing) throw new Error("A category with this code already exists.");

  const { data: last } = await supabase
    .from("blotter_categories")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase.from("blotter_categories").insert({
    code,
    name,
    is_active: true,
    sort_order: (last?.sort_order ?? 0) + 1,
  });
  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/settings/blotter-categories");
  revalidatePath("/dashboard/blotter");
}

export async function renameBlotterCategory(formData: FormData) {
  await requireSettingsRole();
  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  if (!id) throw new Error("Category is required.");
  if (!name) throw new Error("Category name is required.");
  if (name.length > 120) throw new Error("Category name is too long.");

  const supabase = await createClient();
  const { error } = await supabase
    .from("blotter_categories")
    .update({ name })
    .eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/settings/blotter-categories");
  revalidatePath("/dashboard/blotter");
}

export async function setBlotterCategoryActive(formData: FormData) {
  await requireSettingsRole();
  const id = String(formData.get("id") ?? "").trim();
  const isActive = String(formData.get("is_active") ?? "") === "true";
  if (!id) throw new Error("Category is required.");

  const supabase = await createClient();
  const { error } = await supabase
    .from("blotter_categories")
    .update({ is_active: isActive })
    .eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/settings/blotter-categories");
  revalidatePath("/dashboard/blotter");
}
