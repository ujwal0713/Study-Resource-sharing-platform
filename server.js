import { createServer } from "node:http";
import { readFile, writeFile, stat } from "node:fs/promises";
import { createReadStream, existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, "public");
const dataDir = path.join(__dirname, "data");
const storePath = path.join(dataDir, "store.json");

const SUBJECTS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
  "Data Structures",
  "Electronics",
  "Mechanical Engineering",
  "Civil Engineering",
  "Business Studies",
  "Economics",
  "History & Social Science",
  "Literature",
  "Other"
];

const DEPARTMENTS = [
  "Computer Science",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Business Administration",
  "Arts & Humanities",
  "Science",
  "Law",
  "Medicine",
  "Architecture"
];

const COVER_IMAGES = {
  Mathematics: "https://images.unsplash.com/photo-1758685734312-5134968399a8?w=900&q=80",
  Physics: "https://images.unsplash.com/photo-1769794371055-54436b54577e?w=900&q=80",
  Chemistry: "https://images.unsplash.com/photo-1608037222011-cbf484177126?w=900&q=80",
  Biology: "https://images.unsplash.com/photo-1608037222011-cbf484177126?w=900&q=80",
  "Computer Science": "https://images.unsplash.com/photo-1660616246653-e2c57d1077b9?w=900&q=80",
  "Data Structures": "https://images.unsplash.com/photo-1660616246653-e2c57d1077b9?w=900&q=80",
  Electronics: "https://images.unsplash.com/photo-1660616246653-e2c57d1077b9?w=900&q=80",
  "Mechanical Engineering": "https://images.unsplash.com/photo-1769794371055-54436b54577e?w=900&q=80",
  "Civil Engineering": "https://images.unsplash.com/photo-1566314748815-2ff5db8edf2b?w=900&q=80",
  "Business Studies": "https://images.unsplash.com/photo-1594493594742-b569b92d9b65?w=900&q=80",
  Economics: "https://images.unsplash.com/photo-1594493594742-b569b92d9b65?w=900&q=80",
  "History & Social Science": "https://images.unsplash.com/photo-1566314748815-2ff5db8edf2b?w=900&q=80",
  Literature: "https://images.unsplash.com/photo-1566314748815-2ff5db8edf2b?w=900&q=80",
  Other: "https://images.unsplash.com/photo-1594493594742-b569b92d9b65?w=900&q=80"
};

const seedStore = {
  users: [
    {
      id: "admin-1",
      name: "Admin",
      email: "admin@study.edu",
      password: "admin123",
      department: "Administration",
      phone: "9000000001",
      role: "admin",
      avatar: "AD",
      createdAt: "2026-03-08T10:00:00.000Z"
    },
    {
      id: "user-1",
      name: "Priya Sharma",
      email: "priya@study.edu",
      password: "student123",
      department: "Computer Science",
      phone: "9876543210",
      role: "student",
      avatar: "PS",
      createdAt: "2026-04-17T08:30:00.000Z"
    },
    {
      id: "user-2",
      name: "Rahul Verma",
      email: "rahul@study.edu",
      password: "student123",
      department: "Mechanical Engineering",
      phone: "9123456780",
      role: "student",
      avatar: "RV",
      createdAt: "2026-04-22T11:45:00.000Z"
    }
  ],
  resources: [
    {
      id: "r-1",
      title: "Calculus - Complete Study Notes",
      subject: "Mathematics",
      description: "Comprehensive notes covering limits, derivatives, integrals, and applications of calculus with solved examples and exam tips.",
      type: "notes",
      fileName: "Calculus_Notes.pdf",
      fileSize: "2.4 MB",
      coverImage: COVER_IMAGES.Mathematics,
      userId: "user-1",
      userName: "Priya Sharma",
      userDept: "Computer Science",
      downloads: 128,
      approved: true,
      createdAt: "2026-04-27T09:00:00.000Z"
    },
    {
      id: "r-2",
      title: "Python Programming - Beginner to Advanced",
      subject: "Computer Science",
      description: "A curated link to the official Python tutorial covering fundamentals, functions, OOP, file I/O, and useful libraries.",
      type: "link",
      url: "https://docs.python.org/3/tutorial/",
      coverImage: COVER_IMAGES["Computer Science"],
      userId: "user-2",
      userName: "Rahul Verma",
      userDept: "Mechanical Engineering",
      downloads: 95,
      approved: true,
      createdAt: "2026-04-29T14:30:00.000Z"
    },
    {
      id: "r-3",
      title: "Organic Chemistry - Reaction Mechanisms",
      subject: "Chemistry",
      description: "Detailed notes on SN1, SN2, E1, E2, electrophilic aromatic substitution, and carbonyl chemistry for semester finals.",
      type: "pdf",
      fileName: "Organic_Chem_Mechanisms.pdf",
      fileSize: "3.8 MB",
      coverImage: COVER_IMAGES.Chemistry,
      userId: "user-1",
      userName: "Priya Sharma",
      userDept: "Computer Science",
      downloads: 74,
      approved: true,
      createdAt: "2026-04-30T16:15:00.000Z"
    },
    {
      id: "r-4",
      title: "Data Structures and Algorithms in C++",
      subject: "Data Structures",
      description: "Guide covering arrays, linked lists, stacks, queues, trees, graphs, sorting, and dynamic programming with complexity analysis.",
      type: "pdf",
      fileName: "DSA_CPP_Complete.pdf",
      fileSize: "5.1 MB",
      coverImage: COVER_IMAGES["Data Structures"],
      userId: "user-2",
      userName: "Rahul Verma",
      userDept: "Mechanical Engineering",
      downloads: 210,
      approved: true,
      createdAt: "2026-05-02T12:20:00.000Z"
    },
    {
      id: "r-5",
      title: "Linear Algebra - Cheat Sheet",
      subject: "Mathematics",
      description: "A quick reference for vectors, matrices, determinants, eigenvalues, eigenvectors, and linear transformations.",
      type: "notes",
      fileName: "Linear_Algebra_CheatSheet.pdf",
      fileSize: "0.8 MB",
      coverImage: COVER_IMAGES.Mathematics,
      userId: "user-1",
      userName: "Priya Sharma",
      userDept: "Computer Science",
      downloads: 156,
      approved: true,
      createdAt: "2026-05-04T10:00:00.000Z"
    },
    {
      id: "r-6",
      title: "Physics - Mechanics and Thermodynamics",
      subject: "Physics",
      description: "Topic-wise notes for classical mechanics and thermodynamics including diagrams and solved numericals.",
      type: "notes",
      fileName: "Physics_Mech_Thermo.pdf",
      fileSize: "4.2 MB",
      coverImage: COVER_IMAGES.Physics,
      userId: "user-2",
      userName: "Rahul Verma",
      userDept: "Mechanical Engineering",
      downloads: 88,
      approved: true,
      createdAt: "2026-05-05T09:30:00.000Z"
    },
    {
      id: "r-7",
      title: "Khan Academy - Free Courses",
      subject: "Mathematics",
      description: "A free course hub for math, science, computing, humanities, economics, and more with practice exercises and videos.",
      type: "link",
      url: "https://www.khanacademy.org/",
      coverImage: COVER_IMAGES.Mathematics,
      userId: "user-1",
      userName: "Priya Sharma",
      userDept: "Computer Science",
      downloads: 320,
      approved: true,
      createdAt: "2026-05-06T08:00:00.000Z"
    },
    {
      id: "r-8",
      title: "Economics - Micro and Macro Summary",
      subject: "Economics",
      description: "Concise notes covering demand, supply, inflation, GDP, monetary policy, and market structures.",
      type: "pdf",
      fileName: "Economics_Summary.pdf",
      fileSize: "2.9 MB",
      coverImage: COVER_IMAGES.Economics,
      userId: "user-2",
      userName: "Rahul Verma",
      userDept: "Mechanical Engineering",
      downloads: 45,
      approved: false,
      createdAt: "2026-05-07T08:15:00.000Z"
    }
  ]
};

if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
}

if (!existsSync(storePath)) {
  writeFileSync(storePath, JSON.stringify(seedStore, null, 2));
}

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

async function readStore() {
  const raw = await readFile(storePath, "utf8");
  return JSON.parse(raw);
}

async function writeStore(store) {
  await writeFile(storePath, JSON.stringify(store, null, 2));
}

function sanitizeUser(user) {
  const { password, ...safeUser } = user;
  return safeUser;
}

function userAvatar(name) {
  return name
    .split(" ")
    .map((part) => part[0] || "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 5 * 1024 * 1024) {
        reject(new Error("Request body too large."));
      }
    });
    req.on("end", () => {
      if (!body) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Invalid JSON body."));
      }
    });
    req.on("error", reject);
  });
}

function notFound(res) {
  sendJson(res, 404, { error: "Not found." });
}

async function handleApi(req, res, url) {
  const pathname = url.pathname;
  const store = await readStore();

  if (req.method === "GET" && pathname === "/api/bootstrap") {
    sendJson(res, 200, {
      subjects: SUBJECTS,
      departments: DEPARTMENTS,
      users: store.users.map(sanitizeUser),
      resources: store.resources
    });
    return;
  }

  if (req.method === "POST" && pathname === "/api/auth/login") {
    const body = await parseBody(req);
    const user = store.users.find(
      (item) =>
        item.email.toLowerCase() === String(body.email || "").toLowerCase() &&
        item.password === body.password
    );

    if (!user) {
      sendJson(res, 401, { error: "Invalid email or password." });
      return;
    }

    sendJson(res, 200, { user: sanitizeUser(user) });
    return;
  }

  if (req.method === "POST" && pathname === "/api/auth/signup") {
    const body = await parseBody(req);
    const required = ["name", "email", "phone", "department", "password"];
    const missing = required.find((field) => !String(body[field] || "").trim());

    if (missing) {
      sendJson(res, 400, { error: "All fields are required." });
      return;
    }

    if (String(body.password).length < 6) {
      sendJson(res, 400, { error: "Password must be at least 6 characters." });
      return;
    }

    const exists = store.users.some(
      (item) => item.email.toLowerCase() === String(body.email).toLowerCase()
    );

    if (exists) {
      sendJson(res, 409, { error: "Email already registered." });
      return;
    }

    const user = {
      id: `user-${Date.now()}`,
      name: String(body.name).trim(),
      email: String(body.email).trim(),
      password: String(body.password),
      department: String(body.department).trim(),
      phone: String(body.phone).trim(),
      role: "student",
      avatar: userAvatar(String(body.name)),
      createdAt: new Date().toISOString()
    };

    store.users.push(user);
    await writeStore(store);
    sendJson(res, 201, { user: sanitizeUser(user) });
    return;
  }

  if (pathname.startsWith("/api/users/")) {
    const userId = pathname.split("/").pop();
    const user = store.users.find((item) => item.id === userId);

    if (!user) {
      notFound(res);
      return;
    }

    if (req.method === "GET") {
      sendJson(res, 200, { user: sanitizeUser(user) });
      return;
    }

    if (req.method === "PATCH") {
      const body = await parseBody(req);
      user.name = String(body.name || user.name).trim();
      user.phone = String(body.phone || user.phone).trim();
      user.department = String(body.department || user.department).trim();
      user.avatar = userAvatar(user.name);

      store.resources = store.resources.map((resource) =>
        resource.userId === user.id
          ? {
              ...resource,
              userName: user.name,
              userDept: user.department
            }
          : resource
      );

      await writeStore(store);
      sendJson(res, 200, { user: sanitizeUser(user) });
      return;
    }
  }

  if (req.method === "GET" && pathname === "/api/resources") {
    sendJson(res, 200, { resources: store.resources });
    return;
  }

  if (req.method === "POST" && pathname === "/api/resources") {
    const body = await parseBody(req);
    const required = ["title", "subject", "description", "type", "userId"];
    const missing = required.find((field) => !String(body[field] || "").trim());

    if (missing) {
      sendJson(res, 400, { error: "Missing required resource fields." });
      return;
    }

    const user = store.users.find((item) => item.id === body.userId);
    if (!user) {
      sendJson(res, 400, { error: "Invalid user." });
      return;
    }

    if (body.type === "link" && !String(body.url || "").trim()) {
      sendJson(res, 400, { error: "URL is required for link resources." });
      return;
    }

    if (body.type !== "link" && !String(body.fileName || "").trim()) {
      sendJson(res, 400, { error: "A file is required for uploads." });
      return;
    }

    const resource = {
      id: `r-${Date.now()}`,
      title: String(body.title).trim(),
      subject: String(body.subject).trim(),
      description: String(body.description).trim(),
      type: String(body.type).trim(),
      fileName: body.fileName || undefined,
      fileSize: body.fileSize || undefined,
      fileData: body.fileData || undefined,
      url: body.url || undefined,
      coverImage: COVER_IMAGES[body.subject] || COVER_IMAGES.Other,
      userId: user.id,
      userName: user.name,
      userDept: user.department,
      downloads: 0,
      approved: false,
      createdAt: new Date().toISOString()
    };

    store.resources.unshift(resource);
    await writeStore(store);
    sendJson(res, 201, { resource });
    return;
  }

  if (pathname.startsWith("/api/resources/")) {
    const parts = pathname.split("/").filter(Boolean);
    const resourceId = parts[2];
    const resource = store.resources.find((item) => item.id === resourceId);

    if (!resource) {
      notFound(res);
      return;
    }

    if (req.method === "GET" && parts.length === 3) {
      sendJson(res, 200, { resource });
      return;
    }

    if (req.method === "POST" && parts[3] === "download") {
      resource.downloads += 1;
      await writeStore(store);
      sendJson(res, 200, { resource });
      return;
    }

    if (req.method === "PATCH") {
      const body = await parseBody(req);
      if (typeof body.approved === "boolean") {
        resource.approved = body.approved;
      }
      await writeStore(store);
      sendJson(res, 200, { resource });
      return;
    }

    if (req.method === "DELETE") {
      store.resources = store.resources.filter((item) => item.id !== resourceId);
      await writeStore(store);
      sendJson(res, 200, { success: true });
      return;
    }
  }

  notFound(res);
}

async function serveStatic(req, res, url) {
  let filePath = path.join(publicDir, url.pathname === "/" ? "index.html" : url.pathname);

  try {
    const fileStat = await stat(filePath);
    if (fileStat.isDirectory()) {
      filePath = path.join(filePath, "index.html");
    }
  } catch {
    filePath = path.join(publicDir, "index.html");
  }

  const extension = path.extname(filePath).toLowerCase();
  const contentType = mimeTypes[extension] || "application/octet-stream";

  res.writeHead(200, { "Content-Type": contentType });
  createReadStream(filePath).pipe(res);
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host}`);

    if (url.pathname.startsWith("/api/")) {
      await handleApi(req, res, url);
      return;
    }

    await serveStatic(req, res, url);
  } catch (error) {
    sendJson(res, 500, {
      error: error instanceof Error ? error.message : "Unexpected server error."
    });
  }
});

const port = Number(process.env.PORT) || 3000;

server.listen(port, () => {
  console.log(`Study Share server running at http://localhost:${port}`);
});
