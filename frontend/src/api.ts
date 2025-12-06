// frontend/src/lib/api.ts
const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api";

async function handleResponse(res: Response) {
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(
      `API error ${res.status} ${res.statusText}: ${text || "no body"}`
    );
  }
  return res.json();
}

// ----- Search -----
export type SearchResultType = "datasets" | "jobs" | "systems" | "applications";

export type GlobalSearchFilters = {
  query?: string;
  types?: string[];
  technology?: string[];
  environment?: string[];
  domain?: string;
};

export async function apiGlobalSearch(filters: GlobalSearchFilters) {
  const params = new URLSearchParams();

  if (filters.query) params.set("query", filters.query);

  if (filters.types?.length) {
    // backend expects &type=dataset,job
    params.set("type", filters.types.join(","));
  }

  if (filters.technology?.length) {
    // backend uses ?tech=
    params.set("tech", filters.technology[0]); // single tech for now
  }

  if (filters.environment?.length) {
    params.set("env", filters.environment[0]); // single env for now
  }

  if (filters.domain) params.set("domain", filters.domain);

  const res = await fetch(`${API_BASE}/search?${params.toString()}`, {
    method: "GET",
  });

  return handleResponse(res);
}

// ----- Lineage -----

export type ApiLineageNode = {
  _id: string;
  refId: string;
  refType: "job" | "dataset" | string;
  label?: string;
  name?: string;
  domain?: string;
  environment?: string;
  technology?: string;
};

export type ApiLineageEdge = {
  _id: string;
  sourceNode: string;
  targetNode: string;
  relation: string;
  viewMode?: string;
  runId?: string;
};

export type ApiLineageGraphResponse = {
  centerNodeId: string;
  nodes: ApiLineageNode[];
  edges: ApiLineageEdge[];
};

export async function apiFindNodeByLabel(label: string) {
  const res = await fetch(
    `${API_BASE}/lineage/nodes?label=${encodeURIComponent(label)}`,
    { method: "GET" }
  );
  return handleResponse(res);
}

export async function apiGetLineageGraph(nodeId: string) {
  const res = await fetch(
    `${API_BASE}/lineage/graph?nodeId=${encodeURIComponent(
      nodeId
    )}&mode=full`,
    { method: "GET" }
  );
  return handleResponse(res) as Promise<ApiLineageGraphResponse>;
}

// ----- Export -----

export async function apiExportJson(centerNodeId: string) {
  const res = await fetch(
    `${API_BASE}/export/lineage/json?centerNodeId=${encodeURIComponent(
      centerNodeId
    )}`,
    { method: "GET" }
  );
  return handleResponse(res);
}

export async function apiExportExcel(centerNodeId: string): Promise<Blob> {
  console.log(centerNodeId)
  const res = await fetch(`${API_BASE}/export/lineage/excel`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      nodeId: centerNodeId,   // <-- backend expects `nodeId` in body
    }),
  });

  if (!res.ok) {
    throw new Error(`Export Excel failed: ${res.status}`);
  }

  const blob = await res.blob();
  return blob;
}

export async function apiExportWord(centerNodeId: string): Promise<Blob> {
  let res = await fetch(
    `${API_BASE}/export/lineage/word?centerNodeId=${encodeURIComponent(
      centerNodeId
    )}`,
    {
      method: "GET",
    }
  );

  if (res.status === 404) {
    res = await fetch(
      `${API_BASE}/export/lineage/word/${encodeURIComponent(centerNodeId)}`,
      {
        method: "GET",
      }
    );
  }

  if (!res.ok) {
    throw new Error(`Export Word failed: ${res.status}`);
  }

  const blob = await res.blob();
  return blob;
}

// ----- Admin -----

export async function apiGetUsers() {
  const res = await fetch(`${API_BASE}/admin/users`, { method: "GET" });
  return handleResponse(res);
}

export async function apiCreateUser(body: any) {
  const res = await fetch(`${API_BASE}/admin/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handleResponse(res);
}

export async function apiUpdateUser(id: string, body: any) {
  const res = await fetch(`${API_BASE}/admin/users/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handleResponse(res);
}

export async function apiDeleteUser(id: string) {
  const res = await fetch(`${API_BASE}/admin/users/${id}`, {
    method: "DELETE",
  });
  return handleResponse(res);
}

export async function apiGetApplications() {
  const res = await fetch(`${API_BASE}/admin/applications`, {
    method: "GET",
  });
  return handleResponse(res);
}

export async function apiCreateApplication(body: any) {
  const res = await fetch(`${API_BASE}/admin/applications`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handleResponse(res);
}

export async function apiDeleteApplication(id: string) {
  const res = await fetch(`${API_BASE}/admin/applications/${id}`, {
    method: "DELETE",
  });
  return handleResponse(res);
}

export async function apiGetSystems() {
  const res = await fetch(`${API_BASE}/metadata/systems`, { method: "GET" });
  return handleResponse(res);
}

export async function apiCreateSystem(body: any) {
  const res = await fetch(`${API_BASE}/admin/systems`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handleResponse(res);
}

export async function apiGetAuditLogs() {
  const res = await fetch(`${API_BASE}/admin/audit`, { method: "GET" });
  return handleResponse(res);
}
