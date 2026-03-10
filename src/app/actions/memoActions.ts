'use server'

import { revalidatePath } from 'next/cache'
import { supabaseServerClient } from '@/utils/supabase/server'
import { Memo, MemoFormData } from '@/types/memo'

const TABLE = 'memos'

function rowToMemo(row: Record<string, unknown>): Memo {
  return {
    id: row.id as string,
    title: row.title as string,
    content: row.content as string,
    category: row.category as string,
    tags: (row.tags as string[]) || [],
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    aiSummary: row.ai_summary as string | undefined,
  }
}

export async function listMemos(): Promise<Memo[]> {
  const supabase = supabaseServerClient()
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)

  return (data || []).map(rowToMemo)
}

export async function createMemoAction(formData: MemoFormData): Promise<Memo> {
  const supabase = supabaseServerClient()
  const { data, error } = await supabase
    .from(TABLE)
    .insert({
      title: formData.title,
      content: formData.content,
      category: formData.category,
      tags: formData.tags,
    })
    .select('*')
    .single()

  if (error) throw new Error(error.message)

  revalidatePath('/')
  return rowToMemo(data!)
}

export async function updateMemoAction(
  id: string,
  formData: MemoFormData
): Promise<Memo> {
  const supabase = supabaseServerClient()
  const { data, error } = await supabase
    .from(TABLE)
    .update({
      title: formData.title,
      content: formData.content,
      category: formData.category,
      tags: formData.tags,
    })
    .eq('id', id)
    .select('*')
    .single()

  if (error) throw new Error(error.message)

  revalidatePath('/')
  return rowToMemo(data!)
}

export async function updateMemoSummaryAction(
  id: string,
  summary: string
): Promise<void> {
  const supabase = supabaseServerClient()
  const { error } = await supabase
    .from(TABLE)
    .update({ ai_summary: summary })
    .eq('id', id)

  if (error) throw new Error(error.message)
  revalidatePath('/')
}

export async function deleteMemoAction(id: string): Promise<void> {
  const supabase = supabaseServerClient()
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/')
}

export async function importMemosAction(
  memos: Memo[]
): Promise<{ imported: number }> {
  const supabase = supabaseServerClient()

  const rows = memos.map(memo => ({
    title: memo.title,
    content: memo.content,
    category: memo.category,
    tags: memo.tags,
    ai_summary: memo.aiSummary || null,
    created_at: memo.createdAt,
    updated_at: memo.updatedAt,
  }))

  const { data, error } = await supabase
    .from(TABLE)
    .insert(rows)
    .select('id')

  if (error) throw new Error(error.message)

  revalidatePath('/')
  return { imported: data?.length ?? 0 }
}
