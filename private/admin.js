// Admin panel: list, add, reset, turn off/on and delete accounts.
{
  const $ = (id) => document.getElementById(id);
  const { esc } = MP;
  let users = [];
  let me = null;

  $("topbar").innerHTML = MP.topbar("admin");

  // readable random password (no 0/O/1/l mix-ups)
  function makePassword(len = 12) {
    const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
    const nums = crypto.getRandomValues(new Uint32Array(len));
    return Array.from(nums, (n) => chars[n % chars.length]).join("");
  }

  async function api(method, url, body) {
    const res = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) location.href = "/login.html?next=/admin.html";
    if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
    return data;
  }

  const when = (d) => {
    if (!d) return "Never";
    const t = new Date(d);
    return t.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) + ", " + t.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  };

  function credsHTML(title, u, password) {
    const text = `MERN Practice\nSite: ${location.origin}\nUsername: ${u.username}\nPassword: ${password}`;
    return `<b>${esc(title)}</b>
      <pre id="credText">${esc(text)}</pre>
      <button class="btn ghost small" type="button" id="copyCreds">Copy to send</button>
      <small>This password is shown only now. Send it to ${esc(u.name)} privately.</small>`;
  }
  function showCreds(box, title, u, password) {
    box.innerHTML = credsHTML(title, u, password);
    box.hidden = false;
    box.querySelector("#copyCreds").addEventListener("click", async (e) => {
      try {
        await navigator.clipboard.writeText(box.querySelector("#credText").textContent);
        e.target.textContent = "Copied!";
      } catch {
        e.target.textContent = "Select the text and copy it";
      }
    });
  }

  function draw() {
    const active = users.filter((u) => !u.disabled).length;
    $("stats").innerHTML = `
      <div class="stat"><b>${users.length}</b><span>accounts</span></div>
      <div class="stat"><b>${active}</b><span>can log in</span></div>
      <div class="stat"><b>${users.filter((u) => u.role === "admin").length}</b><span>admins</span></div>`;

    $("userRows").innerHTML = users.map((u) => {
      const isMe = me && u.id === me.id;
      return `<tr>
        <td><b>${esc(u.name)}${isMe ? " (you)" : ""}</b><small>@${esc(u.username)}</small></td>
        <td><span class="pill ${u.role}">${u.role === "admin" ? "Admin" : "Student"}</span></td>
        <td><small>${esc(when(u.lastLoginAt))}${u.loginCount ? ` · ${u.loginCount} login${u.loginCount > 1 ? "s" : ""}` : ""}</small></td>
        <td><span class="pill ${u.disabled ? "off" : "on"}">${u.disabled ? "Turned off" : "Active"}</span></td>
        <td><div class="acts">
          <button data-act="reset" data-id="${u.id}">New password</button>
          ${isMe ? "" : `<button data-act="toggle" data-id="${u.id}">${u.disabled ? "Turn on" : "Turn off"}</button>`}
          ${isMe ? "" : `<button data-act="role" data-id="${u.id}">${u.role === "admin" ? "Make student" : "Make admin"}</button>`}
          ${isMe ? "" : `<button class="danger" data-act="delete" data-id="${u.id}">Delete</button>`}
        </div></td>
      </tr>`;
    }).join("") || `<tr><td colspan="5">No accounts yet.</td></tr>`;
  }

  async function refresh() {
    try {
      users = await api("GET", "/api/admin/users");
      draw();
    } catch (e) {
      $("listMsg").textContent = e.message;
    }
  }

  $("userRows").addEventListener("click", async (e) => {
    const b = e.target.closest("button[data-act]");
    if (!b) return;
    const u = users.find((x) => x.id === b.dataset.id);
    if (!u) return;
    $("listMsg").className = "form-msg";
    $("listMsg").textContent = "";
    $("resetBox").hidden = true;
    try {
      if (b.dataset.act === "reset") {
        if (!confirm(`Give ${u.name} a new password? Their old one stops working and they're logged out.`)) return;
        const password = makePassword();
        await api("PATCH", `/api/admin/users/${u.id}`, { password });
        showCreds($("resetBox"), `New password for ${u.name}`, u, password);
      } else if (b.dataset.act === "toggle") {
        await api("PATCH", `/api/admin/users/${u.id}`, { disabled: !u.disabled });
        $("listMsg").className = "form-msg ok";
        $("listMsg").textContent = u.disabled ? `${u.name} can log in again.` : `${u.name} is turned off and logged out.`;
      } else if (b.dataset.act === "role") {
        const role = u.role === "admin" ? "student" : "admin";
        if (role === "admin" && !confirm(`Make ${u.name} an admin? Admins can add and delete accounts.`)) return;
        await api("PATCH", `/api/admin/users/${u.id}`, { role });
      } else if (b.dataset.act === "delete") {
        if (!confirm(`Delete ${u.name} (@${u.username})? This can't be undone.`)) return;
        await api("DELETE", `/api/admin/users/${u.id}`);
        $("listMsg").className = "form-msg ok";
        $("listMsg").textContent = `Deleted ${u.name}.`;
      }
      await refresh();
    } catch (err) {
      $("listMsg").className = "form-msg";
      $("listMsg").textContent = err.message;
    }
  });

  // suggest a username from the name
  $("newName").addEventListener("input", () => {
    if ($("newUsername").dataset.touched) return;
    $("newUsername").value = $("newName").value.trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 30);
  });
  $("newUsername").addEventListener("input", () => ($("newUsername").dataset.touched = "1"));
  $("genBtn").addEventListener("click", () => ($("newPassword").value = makePassword()));

  $("addForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const body = {
      name: $("newName").value.trim(),
      username: $("newUsername").value.trim().toLowerCase(),
      password: $("newPassword").value,
      role: $("newRole").value,
    };
    $("addMsg").className = "form-msg";
    $("addMsg").textContent = "";
    $("addBtn").disabled = true;
    try {
      const u = await api("POST", "/api/admin/users", body);
      showCreds($("credsBox"), `Account created for ${u.name}`, u, body.password);
      $("addForm").reset();
      delete $("newUsername").dataset.touched;
      await refresh();
    } catch (err) {
      $("addMsg").textContent = err.message;
    }
    $("addBtn").disabled = false;
  });

  MP.me().then((u) => {
    me = u;
    refresh();
  });
}
