import crypto from "node:crypto";

const REPOSITORY = "nmcosta5/3dportfolio";
const BRANCH = "main";
const CONFIG_PATH = "src/data/portfolio.json";
const COOKIE_NAME = "merci_admin_session";
const SESSION_SECONDS = 60 * 60 * 8;
const MAX_CONFIG_BYTES = 240_000;
const MAX_UPLOAD_BYTES = 2_800_000;

const attempts = new Map();

function send(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store, max-age=0");
  return res.end(JSON.stringify(payload));
}

function getBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body); } catch { return null; }
  }
  return null;
}

function base64url(value) {
  return Buffer.from(value).toString("base64url");
}

function signature(value, secret) {
  return crypto.createHmac("sha256", secret).update(value).digest("base64url");
}

function createSession(secret) {
  const payload = base64url(JSON.stringify({
    sub: "portfolio-admin",
    exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS
  }));
  const signed = payload + "." + signature(payload, secret);
  return signed;
}

function verifySession(req, secret) {
  const cookieHeader = req.headers.cookie || "";
  const cookie = cookieHeader.split(";").map(part => part.trim())
    .find(part => part.startsWith(COOKIE_NAME + "="));
  if (!cookie) return false;

  const token = decodeURIComponent(cookie.slice(COOKIE_NAME.length + 1));
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const expected = signature(parts[0], secret);
  const actualBuffer = Buffer.from(parts[1]);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(actualBuffer, expectedBuffer)) return false;

  try {
    const payload = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    return payload.sub === "portfolio-admin" && Number(payload.exp) > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

function setSessionCookie(res, token, secure) {
  res.setHeader("Set-Cookie",
    COOKIE_NAME + "=" + encodeURIComponent(token) +
    "; HttpOnly; SameSite=Strict; Path=/; Max-Age=" + SESSION_SECONDS +
    (secure ? "; Secure" : ""));
}

function clearSessionCookie(res, secure) {
  res.setHeader("Set-Cookie",
    COOKIE_NAME + "=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0" +
    (secure ? "; Secure" : ""));
}

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return false;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

function githubHeaders(token) {
  return {
    "Authorization": "Bearer " + token,
    "Accept": "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json"
  };
}

async function githubGet(path, token) {
  const url = "https://api.github.com/repos/" + REPOSITORY + "/contents/" +
    path.split("/").map(encodeURIComponent).join("/") + "?ref=" + BRANCH;
  const response = await fetch(url, { headers: githubHeaders(token) });
  if (response.status === 404) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error("GitHub read failed (" + response.status + "): " + (data.message || "Unknown error"));
  return data;
}

async function readPortfolio(token) {
  const file = await githubGet(CONFIG_PATH, token);
  if (!file?.content) throw new Error("Portfolio content file is missing.");
  const decoded = Buffer.from(file.content.replace(/\n/g, ""), "base64").toString("utf8");
  return JSON.parse(decoded);
}

async function writeGithubFile(path, contentBase64, message, token, sha) {
  const url = "https://api.github.com/repos/" + REPOSITORY + "/contents/" +
    path.split("/").map(encodeURIComponent).join("/");
  const response = await fetch(url, {
    method: "PUT",
    headers: githubHeaders(token),
    body: JSON.stringify({
      message,
      content: contentBase64,
      branch: BRANCH,
      ...(sha ? { sha } : {})
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error("GitHub save failed (" + response.status + "): " + (data.message || "Unknown error"));
  return data;
}

function safeWebUrl(value, allowLocal = false) {
  if (typeof value !== "string" || !value.trim()) return true;
  if (/^(https:\/\/|http:\/\/|mailto:|#)/i.test(value)) return true;
  return allowLocal && value.startsWith("/") && !value.startsWith("//");
}

function validatePortfolio(config) {
  if (!config || typeof config !== "object" || Array.isArray(config)) return "Invalid portfolio data.";
  if (!config.profile || !Array.isArray(config.navigation) ||
      !config.contact || !Array.isArray(config.projects) ||
      !Array.isArray(config.technologies) || !config.appearance) {
    return "The portfolio is missing a required content group.";
  }
  if (config.projects.length > 50 || config.technologies.length > 80 || config.navigation.length > 8) {
    return "The portfolio contains too many items.";
  }
  if (typeof config.contact.email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.contact.email)) return "Enter a valid contact email.";
  if (config.profile.githubUrl && !/^https:\/\//i.test(config.profile.githubUrl)) return "The profile link must use HTTPS.";
  const projectIds = new Set();
  for (const project of config.projects) {
    if (!/^[a-z0-9-]{2,64}$/.test(project.id || "")) return "Each project needs a valid lowercase ID.";
    if (projectIds.has(project.id)) return "Project IDs must be unique.";
    projectIds.add(project.id);
    if (!project.title || typeof project.title !== "string" || project.title.length > 120) return "Every project needs a title under 120 characters.";
    if (project.featured && !project.image) return "Featured projects need a cover image.";
    if (!safeWebUrl(project.href) || !safeWebUrl(project.image, true)) return "A project contains an unsupported link.";
    if (!Array.isArray(project.files || []) || (project.files || []).length > 20) return "Project files must be a list of up to 20 attachments.";
    for (const file of project.files || []) {
      if (!safeWebUrl(file.url, true)) return "A project file contains an unsupported link.";
    }
  }
  for (const item of config.navigation) {
    if (!item.label || !safeWebUrl(item.href)) return "A navigation item contains an unsupported link.";
  }
  for (const item of config.technologies) {
    if (!item.name || (!item.slug && !item.src)) return "Each technology needs a name and an icon source.";
    if (item.src && !safeWebUrl(item.src)) return "A technology icon contains an unsupported link.";
    if (item.slug && !/^[a-z0-9-]+$/.test(item.slug)) return "Technology icon slugs may only contain lowercase letters, numbers and hyphens.";
    if (item.color && !/^[0-9a-f]{6}$/i.test(item.color)) return "Technology colors must be six-digit hex values without the #.";
  }
  if (config.profile.heroImage && !safeWebUrl(config.profile.heroImage, true)) return "The profile image link is not supported.";
  if (config.profile.heroBackImage && !safeWebUrl(config.profile.heroBackImage, true)) return "The profile back image link is not supported.";
  if (!/^#[0-9a-f]{6}$/i.test(config.appearance.accent || "")) return "Accent color must be a six-digit hex value.";
  const bytes = Buffer.byteLength(JSON.stringify(config), "utf8");
  if (bytes > MAX_CONFIG_BYTES) return "Portfolio content is too large to save.";
  return null;
}

function cleanFileName(value) {
  const last = String(value || "upload").split(/[\\/]/).pop();
  const cleaned = last.normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-").replace(/^\.+/, "").slice(0, 90);
  return cleaned || "upload";
}

function allowedUpload(name, mime) {
  const ext = (name.split(".").pop() || "").toLowerCase();
  const images = {
    png: ["image/png"], jpg: ["image/jpeg"], jpeg: ["image/jpeg"],
    webp: ["image/webp"], gif: ["image/gif"]
  };
  const documents = {
    pdf: ["application/pdf"], zip: ["application/zip", "application/x-zip-compressed", "application/octet-stream"],
    md: ["text/markdown", "text/plain"], txt: ["text/plain"],
    csv: ["text/csv", "application/vnd.ms-excel", "text/plain"]
  };
  return Boolean((images[ext] || documents[ext] || []).includes(mime));
}

function rateLimitKey(req) {
  return String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
}

function isRateLimited(req) {
  const key = rateLimitKey(req);
  const now = Date.now();
  const prior = attempts.get(key);
  if (!prior || now - prior.started > 15 * 60 * 1000) {
    attempts.set(key, { started: now, count: 1 });
    return false;
  }
  prior.count += 1;
  return prior.count > 8;
}

export default async function handler(req, res) {
  const url = new URL(req.url || "/", "https://" + (req.headers.host || "localhost"));
  const actionValue = req.query?.action;
  const action = (Array.isArray(actionValue) ? actionValue[actionValue.length - 1] : actionValue) ||
    url.pathname.split("/").filter(Boolean).pop() || "";

  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;
  const token = process.env.GITHUB_TOKEN;
  const secure = req.headers["x-forwarded-proto"] === "https" || process.env.NODE_ENV === "production";

  if (req.method === "GET" && action === "session") {
    if (!secret) return send(res, 200, { authenticated: false, setupRequired: true });
    return send(res, 200, { authenticated: verifySession(req, secret), setupRequired: !password || !token || secret.length < 32 });
  }

  if (req.method === "POST" && action === "login") {
    if (!sameOrigin(req)) return send(res, 403, { error: "Request origin rejected." });
    if (!password || !secret || !token || secret.length < 32) {
      return send(res, 503, { error: "Admin setup is incomplete. Configure ADMIN_PASSWORD, ADMIN_SESSION_SECRET and GITHUB_TOKEN in Vercel." });
    }
    if (isRateLimited(req)) return send(res, 429, { error: "Too many login attempts. Try again in 15 minutes." });

    const body = getBody(req);
    const supplied = crypto.createHash("sha256").update(String(body?.password || "")).digest();
    const expected = crypto.createHash("sha256").update(password).digest();
    if (!crypto.timingSafeEqual(supplied, expected)) return send(res, 401, { error: "Incorrect password." });

    attempts.delete(rateLimitKey(req));
    setSessionCookie(res, createSession(secret), secure);
    return send(res, 200, { authenticated: true });
  }

  if (req.method === "POST" && action === "logout") {
    if (!sameOrigin(req)) return send(res, 403, { error: "Request origin rejected." });
    clearSessionCookie(res, secure);
    return send(res, 200, { authenticated: false });
  }

  if (!secret || !verifySession(req, secret)) return send(res, 401, { error: "Sign in to manage this portfolio." });
  if (!token) return send(res, 503, { error: "GitHub storage is not configured." });

  if ((req.method === "PUT" || req.method === "POST") && !sameOrigin(req)) {
    return send(res, 403, { error: "Request origin rejected." });
  }

  try {
    if (req.method === "GET" && action === "content") {
      const content = await readPortfolio(token);
      return send(res, 200, { content });
    }

    if (req.method === "PUT" && action === "content") {
      const body = getBody(req);
      const config = body?.content;
      const validationError = validatePortfolio(config);
      if (validationError) return send(res, 400, { error: validationError });
      const existing = await githubGet(CONFIG_PATH, token);
      if (!existing?.sha) return send(res, 404, { error: "Portfolio configuration file was not found." });
      const encoded = Buffer.from(JSON.stringify(config, null, 2) + "\n", "utf8").toString("base64");
      const saved = await writeGithubFile(CONFIG_PATH, encoded, "Update portfolio content from admin dashboard", token, existing.sha);
      return send(res, 200, { saved: true, commit: saved.commit?.sha || null });
    }

    if (req.method === "POST" && action === "upload") {
      const body = getBody(req);
      const projectId = String(body?.projectId || "").toLowerCase();
      const fileName = cleanFileName(body?.fileName);
      const mime = String(body?.mimeType || "application/octet-stream").toLowerCase();
      const base64 = String(body?.data || "").replace(/^data:[^,]+,/, "");
      if (!/^[a-z0-9-]{2,64}$/.test(projectId)) return send(res, 400, { error: "Invalid project identifier." });
      if (!allowedUpload(fileName, mime)) return send(res, 415, { error: "Use PNG, JPG, WebP, GIF, PDF, ZIP, MD, TXT or CSV files." });
      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(base64) || base64.length % 4 !== 0) return send(res, 400, { error: "Invalid file data." });
      const size = Buffer.from(base64, "base64").length;
      if (size === 0 || size > MAX_UPLOAD_BYTES) return send(res, 413, { error: "Each upload must be smaller than 2.8 MB." });

      const path = "public/uploads/projects/" + projectId + "/" + fileName;
      const existing = await githubGet(path, token);
      const result = await writeGithubFile(path, base64, "Upload project asset: " + fileName, token, existing?.sha);
      return send(res, 200, {
        name: fileName,
        url: "/uploads/projects/" + projectId + "/" + fileName,
        size,
        commit: result.commit?.sha || null
      });
    }

    return send(res, 404, { error: "Admin endpoint not found." });
  } catch (error) {
    return send(res, 500, { error: error instanceof Error ? error.message : "Admin request failed." });
  }
}
