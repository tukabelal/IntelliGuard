// A tiny in-browser stand-in for the FastAPI service.
//
// The GitHub Pages build has no Python backend, so this adapter answers the
// same requests with the fixtures in `fixtures.js`, keeping a copy in memory so
// adding, editing and deleting records behave the way they do against the real
// API. It is only installed when VITE_DEMO=true.

import {
  demoDetectionResult,
  demoOfficers,
  demoSuspects,
} from "./fixtures";

const state = {
  officers: structuredClone(demoOfficers),
  suspects: structuredClone(demoSuspects),
  nextSuspectId: Math.max(...demoSuspects.map((item) => item.id)) + 1,
  nextOfficerId: Math.max(...demoOfficers.map((item) => item.id)) + 1,
};

function response(config, status, data) {
  return Promise.resolve({
    data,
    status,
    statusText: status < 400 ? "OK" : "Error",
    headers: {},
    config,
    request: {},
  });
}

function failure(config, status, detail) {
  return Promise.reject({
    response: { status, data: { detail }, config, headers: {} },
    config,
    isAxiosError: true,
    message: detail,
  });
}

function encodeToken(payload) {
  const base64 = (value) =>
    btoa(JSON.stringify(value)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
  return `${base64({ alg: "HS256", typ: "JWT" })}.${base64(payload)}.demo`;
}

// Request bodies arrive either as JSON text (officers) or as FormData
// (suspects and uploads), so read both shapes.
function formToObject(data) {
  if (!data) return {};
  if (typeof data === "string") {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  if (typeof data.entries !== "function") return { ...data };
  const result = {};
  for (const [key, value] of data.entries()) result[key] = value;
  return result;
}

function roleName(roleId) {
  return roleId === 1 ? "admin" : "viewer";
}

export function demoAdapter(config) {
  const method = (config.method || "get").toLowerCase();
  const url = (config.url || "").replace(/\/+$/, "");
  const payload = formToObject(config.data);

  // ---------------------------------------------------------------- auth --
  if (url.endsWith("/auth/login") && method === "post") {
    const officerId = payload.government_officer_id || "admin";
    const officer =
      state.officers.find((item) => item.government_officer_id === officerId) ||
      state.officers[0];
    const role = roleName(officer.role_id);
    return response(config, 200, {
      message: "Login successful",
      user_id: officer.id,
      officer_id: officer.id,
      role,
      token: encodeToken({ user_id: officer.id, role, exp: 4102444800 }),
    });
  }

  if (url.endsWith("/auth/me") && method === "get") {
    const officer = state.officers[0];
    return response(config, 200, {
      user_id: officer.id,
      officer_id: officer.id,
      username: officer.government_officer_id,
      full_name: officer.full_name,
      role: roleName(officer.role_id),
    });
  }

  if (url.endsWith("/auth/change-password") && method === "post") {
    return response(config, 200, { message: "Password updated successfully (demo)" });
  }

  if (url.endsWith("/auth/delete-account") && method === "delete") {
    return response(config, 200, { message: "Account deleted successfully (demo)" });
  }

  // ------------------------------------------------------------ suspects --
  if (url.endsWith("/suspects") && method === "get") {
    return response(config, 200, structuredClone(state.suspects));
  }

  if (url.endsWith("/suspects") && method === "post") {
    const record = {
      id: state.nextSuspectId++,
      full_name: payload.full_name || "Unnamed",
      national_id: payload.national_id || "00000000000000",
      date_of_birth: payload.date_of_birth || "",
      address: payload.address || "",
      notes: payload.notes || "",
    };
    state.suspects = [record, ...state.suspects];
    return response(config, 201, {
      message: "Suspect created successfully (demo)",
      ...record,
    });
  }

  const mediaMatch = url.match(/\/suspects\/(\d+)\/media$/);
  if (mediaMatch && method === "post") {
    return response(config, 201, {
      id: Number(mediaMatch[1]),
      path_or_url: "",
      type: "image",
    });
  }

  const suspectMatch = url.match(/\/suspects\/(\d+)$/);
  if (suspectMatch) {
    const id = Number(suspectMatch[1]);
    const existing = state.suspects.find((item) => item.id === id);
    if (!existing) return failure(config, 404, "Suspect not found");

    if (method === "get") {
      return response(config, 200, { ...structuredClone(existing), media: [] });
    }
    if (method === "put") {
      Object.assign(existing, {
        full_name: payload.full_name ?? existing.full_name,
        national_id: payload.national_id ?? existing.national_id,
        date_of_birth: payload.date_of_birth ?? existing.date_of_birth,
        address: payload.address ?? existing.address,
        notes: payload.notes ?? existing.notes,
      });
      return response(config, 200, {
        message: "Suspect updated successfully (demo)",
        ...existing,
      });
    }
    if (method === "delete") {
      state.suspects = state.suspects.filter((item) => item.id !== id);
      return response(config, 200, {
        message: "Suspect deleted successfully (demo)",
        id,
      });
    }
  }

  // ------------------------------------------------------------ officers --
  if (url.endsWith("/officers") && method === "get") {
    return response(config, 200, structuredClone(state.officers));
  }

  if (url.endsWith("/officers") && method === "post") {
    const record = {
      id: state.nextOfficerId++,
      government_officer_id: payload.government_officer_id || `OF-${Date.now()}`,
      full_name: payload.full_name || "Unnamed officer",
      national_id: payload.national_id || "00000000000000",
      rank: payload.rank || "",
      department: payload.department || "",
      email: payload.email || "",
      phone: payload.phone || "",
      status: payload.status || "active",
      role_id: Number(payload.role_id) || 2,
    };
    state.officers = [record, ...state.officers];
    return response(config, 201, {
      message: "Officer added successfully (demo)",
      data: record,
    });
  }

  const officerMatch = url.match(/\/officers\/(\d+)$/);
  if (officerMatch) {
    const id = Number(officerMatch[1]);
    const existing = state.officers.find((item) => item.id === id);
    if (!existing) return failure(config, 404, "Officer not found");

    if (method === "put") {
      Object.assign(existing, payload, { role_id: Number(payload.role_id) || existing.role_id });
      return response(config, 200, {
        message: "Officer updated successfully (demo)",
        data: existing,
      });
    }
    if (method === "delete") {
      state.officers = state.officers.filter((item) => item.id !== id);
      return response(config, 200, { message: "Officer deleted successfully (demo)" });
    }
  }

  // -------------------------------------------------------------- database --
  if (url.endsWith("/database") && method === "get") {
    return response(config, 200, {
      suspects: structuredClone(state.suspects),
      officers: structuredClone(state.officers),
    });
  }

  // -------------------------------------------------------------- detection --
  if (/\/detect\/?$/.test(url) && method === "post") {
    return response(config, 200, demoDetectionResult());
  }

  if (url.endsWith("/health")) {
    return response(config, 200, { status: "ok (demo)" });
  }

  return failure(config, 404, `No demo handler for ${method.toUpperCase()} ${url}`);
}
