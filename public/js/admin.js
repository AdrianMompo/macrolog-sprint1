import {
  checkUserActive,
  deleteUser,
  getUsers,
  logoutUser
} from "./apiClient.js";
import { requireUser } from "./session.js";

const emailElement = document.querySelector("#user-email");
const logoutButton = document.querySelector("#logout-button");
const tableBody = document.querySelector("#users-table-body");
const pageMessage = document.querySelector("#page-message");

let currentUser = null;
let listVersion = 0;

const statusLabels = {
  active: "Activo",
  pending: "Pendiente",
  deleted: "Eliminado"
};

function createCell(text) {
  const cell = document.createElement("td");
  cell.textContent = text;
  return cell;
}

function showMessage(text, type = "error") {
  if (!currentUser) return;
  pageMessage.textContent = text;
  pageMessage.className =
    type === "success"
      ? "form-message form-message-success"
      : "form-message form-message-error";
}

function handleAdminError(error) {
  if (error.status === 401 || error.status === 403) {
    currentUser = null;
    tableBody.replaceChildren();
    emailElement.textContent = "";
    pageMessage.textContent = "";
    window.location.replace(error.status === 401 ? "/login.html" : "/dashboard.html");
    return;
  }

  showMessage(error.status ? error.message : "No se pudo conectar con el servidor. Inténtalo de nuevo.");
}

function createUserRow(user) {
  const row = document.createElement("tr");

  row.append(createCell(user.email));
  row.append(createCell(user.role === "admin" ? "Administrador" : "Usuario"));

  const statusCell = createCell(
    statusLabels[user.status] ?? user.status
  );

  statusCell.classList.add(`status-${user.status}`);
  row.append(statusCell);

  const checkCell = document.createElement("td");
  const checkButton = document.createElement("button");

  checkButton.type = "button";
  checkButton.className = "table-button";
  checkButton.textContent = "Comprobar";
  checkButton.setAttribute("aria-label", `Comprobar ${user.email}`);
  checkButton.disabled = user.status === "deleted";

  checkButton.addEventListener("click", async () => {
    const version = listVersion;
    checkButton.disabled = true;

    try {
      const result = await checkUserActive(user.id);
      if (version !== listVersion || !row.isConnected) return;

      showMessage(
        result.active
          ? `${user.email} está activo.`
          : `${user.email} no está activo.`,
        "success"
      );
    } catch (error) {
      handleAdminError(error);
    } finally {
      checkButton.disabled = user.status === "deleted";
    }
  });

  checkCell.append(checkButton);
  row.append(checkCell);

  const actionsCell = document.createElement("td");
  const deleteButton = document.createElement("button");

  deleteButton.type = "button";
  deleteButton.className = "table-button table-button-danger";
  deleteButton.textContent = "Eliminar";
  deleteButton.setAttribute("aria-label", `Eliminar ${user.email}`);
  deleteButton.disabled = user.status === "deleted";

  deleteButton.addEventListener("click", async () => {
    const confirmed = window.confirm(
      `¿Seguro que quieres eliminar a ${user.email}?`
    );

    if (!confirmed) {
      return;
    }

    deleteButton.disabled = true;

    try {
      await deleteUser(user.id, currentUser.id);
      if (!currentUser) return;

      if (user.id === currentUser.id) {
        await logoutUser();
        window.location.replace("/");
        return;
      }

      showMessage("Usuario eliminado correctamente.", "success");
      await loadUsers();
    } catch (error) {
      handleAdminError(error);
      deleteButton.disabled = false;
    }
  });

  actionsCell.append(deleteButton);
  row.append(actionsCell);

  return row;
}

async function loadUsers() {
  const version = ++listVersion;
  try {
    const result = await getUsers();
    if (!currentUser || version !== listVersion) return;
    tableBody.replaceChildren();

    result.users.forEach((user) => {
      tableBody.append(createUserRow(user));
    });
  } catch (error) {
    handleAdminError(error);
  }
}

async function loadAdminPage() {
  currentUser = await requireUser("admin");

  if (!currentUser) {
    return;
  }

  emailElement.textContent = currentUser.email;
  logoutButton.disabled = false;
  await loadUsers();
}

logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;

  try {
    await logoutUser();
    window.location.replace("/");
  } catch (error) {
    handleAdminError(error);
    logoutButton.disabled = false;
  }
});

loadAdminPage();