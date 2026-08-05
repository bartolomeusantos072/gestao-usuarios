const defaultUsers = [
    {
      id: "1",
      firstName: "Admin",
      lastName: "Sistema",
      alias: "admin",
      email: "admin@exemplo.com",
      username: "admin@exemplo.com",
      license: "Salesforce",
      profile: "Administrador do Sistema",
      role: "Suporte TI",
      password: "admin123",
      status: "Ativo"
    }
  ];

  function getUsers() {
    const data = localStorage.getItem("sys_users");
    return data ? JSON.parse(data) : defaultUsers;
  }

  function saveUsers(users) {
    localStorage.setItem("sys_users", JSON.stringify(users));
  }

  if (!localStorage.getItem("sys_users")) {
    saveUsers(defaultUsers);
  }

  // Controle de Sessão e Navegação
  let loggedUser = null;

  function navigateTo(page) {
    const pageHome = document.getElementById("pageHome");
    const pageUsers = document.getElementById("pageUsers");
    const navHome = document.getElementById("navHome");
    const navUsers = document.getElementById("navUsers");

    if (page === 'users') {
      pageHome.classList.add("hidden");
      pageUsers.classList.remove("hidden");
      navHome.classList.remove("active");
      navUsers.classList.add("active");
      renderUsers();
    } else {
      pageHome.classList.remove("hidden");
      pageUsers.classList.add("hidden");
      navHome.classList.add("active");
      navUsers.classList.remove("active");
      updateDashboard();
    }
  }

  function updateDashboard() {
    const users = getUsers();
    document.getElementById("totalUsersCount").innerText = users.length;
    document.getElementById("activeUsersCount").innerText = users.filter(u => u.status === "Ativo").length;
  }

  // Login
  document.getElementById("loginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value;
    const pass = document.getElementById("loginPassword").value;

    const users = getUsers();
    const user = users.find(u => u.username === email && u.password === pass);

    if (!user) {
      alert("Credenciais inválidas!");
      return;
    }

    if (user.status !== "Ativo") {
      alert(`Acesso Negado: Sua conta está com o status [${user.status}].`);
      return;
    }

    if (user.profile !== "Administrador do Sistema") {
      alert("Acesso negado: Apenas administradores podem gerenciar o sistema.");
      return;
    }

    loggedUser = user;
    document.getElementById("loginSection").classList.add("hidden");
    document.getElementById("appSection").classList.remove("hidden");
    document.getElementById("currentUserDisplay").innerText = `${user.firstName} (${user.profile})`;
    
    navigateTo('home');
  });

  function logout() {
    loggedUser = null;
    document.getElementById("loginSection").classList.remove("hidden");
    document.getElementById("appSection").classList.add("hidden");
  }

  // Criação de Usuário
  document.getElementById("createUserForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const users = getUsers();
    const usernameInput = document.getElementById("username").value;

    if (users.some(u => u.username === usernameInput)) {
      alert("Erro: O Nome de Usuário (Username) deve ser único!");
      return;
    }

    const firstName = document.getElementById("firstName").value;
    const lastName = document.getElementById("lastName").value;
    const alias = (firstName.charAt(0) + lastName.slice(0, 4)).toLowerCase();

    const newUser = {
      id: Date.now().toString(),
      firstName,
      lastName,
      alias,
      email: document.getElementById("email").value,
      username: usernameInput,
      license: document.getElementById("license").value,
      profile: document.getElementById("profile").value,
      role: document.getElementById("role").value,
      password: document.getElementById("password").value,
      status: "Ativo"
    };

    users.push(newUser);
    saveUsers(users);
    renderUsers();
    e.target.reset();
    alert("Usuário adicionado com sucesso!");
  });

  // Alteração de Status
  function setStatus(userId, newStatus) {
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex !== -1) {
      if (users[userIndex].id === loggedUser.id && newStatus !== "Ativo") {
        alert("Você não pode congelar/desativar sua própria conta logada!");
        return;
      }
      users[userIndex].status = newStatus;
      saveUsers(users);
      renderUsers();
    }
  }

  // Renderização da Tabela
  function renderUsers() {
    const users = getUsers();
    const tbody = document.getElementById("userTableBody");
    tbody.innerHTML = "";

    users.forEach(u => {
      let badgeClass = "badge-active";
      if (u.status === "Desativado") badgeClass = "badge-inactive";
      if (u.status === "Congelado") badgeClass = "badge-frozen";
      if (u.status === "Bloqueado") badgeClass = "badge-blocked";

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>
          <b>${u.firstName} ${u.lastName}</b><br>
          <small style="color:#666;">Alias: ${u.alias}</small>
        </td>
        <td>${u.username}</td>
        <td>
          ${u.profile}<br>
          <small style="color:#666;">Licença: ${u.license}</small>
        </td>
        <td><span class="badge ${badgeClass}">${u.status}</span></td>
        <td>
          ${u.status === "Ativo" ? `
            <button class="btn btn-warning btn-sm" onclick="setStatus('${u.id}', 'Congelado')">Congelar</button>
            <button class="btn btn-danger btn-sm" onclick="setStatus('${u.id}', 'Desativado')">Desativar</button>
            <button class="btn btn-secondary btn-sm" onclick="setStatus('${u.id}', 'Bloqueado')">Bloquear</button>
          ` : `
            <button class="btn btn-primary btn-sm" onclick="setStatus('${u.id}', 'Ativo')">Ativar / Desbloquear</button>
          `}
        </td>
      `;
      tbody.appendChild(tr);
    });
  }
