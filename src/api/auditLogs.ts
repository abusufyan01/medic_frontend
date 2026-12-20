import { apiClient } from '@/api/client';
import type { Id, PaginationMeta } from '@/types/api';

export interface AuditLogEntry {
  id: Id;
  user_id?: Id | null;
  user?: { id?: Id; name?: string; email?: string } | null;
  action: string;
  entity_type: string;
  entity_id?: Id | string | null;
  ip_address?: string | null;
  reason?: string | null;
  old_values?: Record<string, unknown> | null;
  new_values?: Record<string, unknown> | null;
  created_at: string;
}

export interface AuditLogsQueryParams {
  page?: number;
  per_page?: number;
  user_id?: string;
  entity_type?: string;
  action?: string;
  from?: string;
  to?: string;
}

export async function fetchAuditLogs(
  params: AuditLogsQueryParams,
): Promise<{ items: AuditLogEntry[]; meta?: PaginationMeta }> {
  const res = await apiClient.get('/audit-logs', {
    params: {
      page: params.page ?? 1,
      per_page: params.per_page ?? 20,
      ...(params.user_id ? { user_id: params.user_id, 'filter[user_id]': params.user_id } : {}),
      ...(params.entity_type
        ? { entity_type: params.entity_type, 'filter[entity_type]': params.entity_type }
        : {}),
      ...(params.action ? { action: params.action, 'filter[action]': params.action } : {}),
      ...(params.from ? { from: params.from } : {}),
      ...(params.to ? { to: params.to } : {}),
    },
  });

  const body = res.data;
  const rawList = Array.isArray(body?.data)
    ? body.data
    : Array.isArray(body?.data?.data)
      ? body.data.data
      : [];

  const items: AuditLogEntry[] = rawList.map((row: Record<string, unknown>, idx: number) => {
    const rawUser = row.user ?? row.actor ?? row.causer;
    const normalizedUser =
      rawUser && typeof rawUser === 'object'
        ? {
            id: (rawUser as Record<string, unknown>).id as Id | undefined,
            name: String((rawUser as Record<string, unknown>).name ?? ''),
            email: String((rawUser as Record<string, unknown>).email ?? ''),
          }
        : null;

    return {
      id: (row.id as Id) ?? idx + 1,
      user_id: (row.user_id ?? row.actor_id ?? row.causer_id ?? null) as Id | null,
      user: normalizedUser,
      action: String(row.action ?? row.event ?? 'event'),
      entity_type: String(row.entity_type ?? row.auditable_type ?? row.subject_type ?? 'System'),
      entity_id: (row.entity_id ?? row.auditable_id ?? row.subject_id ?? null) as
        | Id
        | string
        | null,
      ip_address: row.ip_address ? String(row.ip_address) : null,
      reason: row.reason ? String(row.reason) : null,
      old_values:
        row.old_values && typeof row.old_values === 'object'
          ? (row.old_values as Record<string, unknown>)
          : null,
      new_values:
        row.new_values && typeof row.new_values === 'object'
          ? (row.new_values as Record<string, unknown>)
          : null,
      created_at: row.created_at ? String(row.created_at) : '',
    };
  });

  const rawMeta = body?.meta ?? body?.data?.meta;
  const meta: PaginationMeta | undefined = rawMeta
    ? {
        page: Number(rawMeta.page ?? rawMeta.current_page ?? 1),
        per_page: Number(rawMeta.per_page ?? 20),
        total: Number(rawMeta.total ?? items.length),
        last_page: Number(rawMeta.last_page ?? 1),
      }
    : undefined;

  return { items, meta };
}