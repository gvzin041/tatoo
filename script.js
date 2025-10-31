(function () {
  const $ = (id) => document.getElementById(id);
  const KEY = "appointments_v2";
  const form = $("bookingForm"),
    list = $("appointmentsList"),
    msg = $("message");
  const year = $("year");
  year.textContent = new Date().getFullYear();

  const load = () => JSON.parse(localStorage.getItem(KEY) || "[]");
  const save = (arr) => localStorage.setItem(KEY, JSON.stringify(arr));

  function render() {
    const apps = load().sort((a, b) =>
      a.date + a.time > b.date + b.time ? 1 : -1
    );
    list.innerHTML = "";
    if (apps.length === 0) {
      list.innerHTML = '<p class="app-meta">Nenhum agendamento ainda.</p>';
      return;
    }
    apps.forEach((a, i) => {
      const div = document.createElement("div");
      div.className = "app-item";
      div.innerHTML = `<div><strong>${escapeHtml(
        a.name
      )}</strong><div class="app-meta">${escapeHtml(a.artist)} — ${formatDate(
        a.date
      )} ${a.time}</div><div class="app-meta">${escapeHtml(
        a.description
      )}</div></div>`;
      const btn = document.createElement("button");
      btn.className = "small-btn";
      btn.textContent = "Cancelar";
      btn.onclick = () => {
        if (confirm("Cancelar esse agendamento?")) {
          remove(i);
        }
      };
      div.appendChild(btn);
      list.appendChild(div);
    });
  }

  const escapeHtml = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (m) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        }[m])
    );
  const formatDate = (iso) =>
    new Date(iso + "T00:00:00").toLocaleDateString("pt-BR");
  const showMessage = (t, ok = true) => {
    msg.textContent = t;
    msg.style.color = ok ? "var(--muted)" : "#ff8a8a";
  };

  const remove = (i) => {
    const a = load();
    a.splice(i, 1);
    save(a);
    render();
    showMessage("Agendamento cancelado.");
  };

  form.onsubmit = (e) => {
    e.preventDefault();
    const name = form.name.value.trim(),
      email = form.email.value.trim(),
      artist = form.artist.value,
      date = form.date.value,
      time = form.time.value;
    if (name.length < 2) return showMessage("Informe seu nome", false);
    if (!email.includes("@")) return showMessage("E-mail inválido", false);
    if (!artist) return showMessage("Selecione um artista", false);
    if (!date || !time) return showMessage("Escolha data e horário", false);

    const apps = load();
    if (
      apps.some(
        (a) => a.artist === artist && a.date === date && a.time === time
      )
    )
      return showMessage("Horário já reservado para este artista.", false);

    apps.push({
      name,
      email,
      artist,
      date,
      time,
      description: form.description.value.trim(),
    });
    save(apps);
    render();
    form.reset();
    showMessage("Agendamento realizado com sucesso!");
  };

  $("clearBtn").onclick = () => {
    if (confirm("Limpar formulário?")) form.reset();
  };
  render();
})();
