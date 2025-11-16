"use client";

import { apiUrl } from "@/lib/api";
import { useEffect, useState } from "react";

type Employee = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  position?: string;
  departmentId?: number;
  active?: boolean;
  salary?: number;
};

type EmployeeForm = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  position: string;
  departmentId: string;
  active?: boolean;
};

const createEmptyForm = (): EmployeeForm => ({
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  position: "",
  departmentId: "",
});

const EditIcon = () => (
  <svg
    className="w-3.5 h-3.5"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden
  >
    <path
      d="M18.37 3.64a2 2 0 0 0-2.83 0l-8.8 8.8a1 1 0 0 0-.26.46l-.99 3.48a.5.5 0 0 0 .61.61l3.48-.99a1 1 0 0 0 .46-.26l8.8-8.8a2 2 0 0 0 0-2.83Z"
      fill="currentColor"
    />
    <path
      d="M13.5 6.5l4 4"
      stroke="#fff"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const DeleteIcon = () => (
  <svg
    className="w-3.5 h-3.5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M6 7h12" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" />
    <path d="M8 7l.8 11.2A1.5 1.5 0 0 0 10.3 19.5h3.4a1.5 1.5 0 0 0 1.5-1.3L16 7" />
  </svg>
);

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showCreate, setShowCreate] = useState(false);
  const [newEmployee, setNewEmployee] = useState<EmployeeForm>(
    createEmptyForm()
  );
  const [showEdit, setShowEdit] = useState(false);
  const [editingEmployeeId, setEditingEmployeeId] = useState<number | null>(
    null
  );
  const [editEmployee, setEditEmployee] = useState<EmployeeForm>(
    createEmptyForm()
  );
  const [initialSalary, setInitialSalary] = useState("");
  const [editSalary, setEditSalary] = useState("");
  const [currentSalary, setCurrentSalary] = useState("");

  const loadEmployees = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/login";
        return;
      }

      const res = await fetch(apiUrl("/api/employees"), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401 || res.status === 403) {
        console.error("==>", res);

        window.location.href = "/login";
        return;
      }

      if (!res.ok) {
        setError("Failed to load employees");
        return;
      }

      const data = await res.json();
      setEmployees(data);
    } catch (err) {
      console.error(err);
      setError("Cannot connect to server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/login";
        return;
      }

      const res = await fetch(apiUrl("/api/employees"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...newEmployee,
          departmentId: newEmployee.departmentId
            ? Number(newEmployee.departmentId)
            : null,
          initialSalary: initialSalary.trim() ? Number(initialSalary) : null,
        }),
      });

      if (!res.ok) {
        setError("Failed to create employee");
        return;
      }

      setNewEmployee(createEmptyForm());
      setInitialSalary("");
      setShowCreate(false);
      loadEmployees();
    } catch (err) {
      console.error(err);
      setError("Cannot connect to server");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this employee?")) return;

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/login";
        return;
      }

      const res = await fetch(apiUrl(`/api/employees/${id}`), {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        setError("Failed to delete employee");
        return;
      }

      setEmployees((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      console.error(err);
      setError("Cannot connect to server");
    }
  };

  const openEditModal = (employee: Employee) => {
    setEditingEmployeeId(employee.id);
    setEditEmployee({
      firstName: employee.firstName || "",
      lastName: employee.lastName || "",
      email: employee.email || "",
      phone: employee.phone || "",
      position: employee.position || "",
      departmentId: employee.departmentId ? String(employee.departmentId) : "",
      active: employee.active ?? true,
    });
    const salaryValue =
      typeof employee.salary === "number" ? String(employee.salary) : "";
    setEditSalary(salaryValue);
    setCurrentSalary(salaryValue);
    setShowEdit(true);
  };

  const closeEditModal = () => {
    setShowEdit(false);
    setEditingEmployeeId(null);
    setEditEmployee(createEmptyForm());
    setEditSalary("");
    setCurrentSalary("");
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingEmployeeId === null) return;
    setError("");

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/login";
        return;
      }

      const res = await fetch(apiUrl(`/api/employees/${editingEmployeeId}`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id: editingEmployeeId,
          ...editEmployee,
          departmentId: editEmployee.departmentId
            ? Number(editEmployee.departmentId)
            : null,
          active: editEmployee.active ?? true,
        }),
      });

      if (res.status === 401 || res.status === 403) {
        window.location.href = "/login";
        return;
      }

      if (!res.ok) {
        setError("Failed to update employee");
        return;
      }

      if (editSalary.trim() && editSalary.trim() !== currentSalary) {
        const salaryRes = await fetch(
          apiUrl(`/api/employees/${editingEmployeeId}/salary`),
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              newSalary: Number(editSalary),
              note: "Updated via edit modal",
            }),
          }
        );

        if (!salaryRes.ok) {
          setError("Failed to update salary");
          return;
        }
      }

      closeEditModal();
      loadEmployees();
    } catch (err) {
      console.error(err);
      setError("Cannot connect to server");
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8 bg-gray-400 rounded-xl shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-indigo-50">Employees</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition shadow-sm cursor-pointer"
          >
            Add Employee
          </button>
          <button
            onClick={() => {
              //Clear token and redirect to login
              localStorage.removeItem("token");
              window.location.href = "/login";
            }}
            className="inline-flex items-center px-3 py-2 rounded-lg text-xs font-medium  bg-slate-200 text-slate-700 hover:bg-slate-300 transition cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>

      {error && (
        <p className="mb-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-slate-600">Loading...</p>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-slate-600">
                  ID
                </th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">
                  Name
                </th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">
                  Email
                </th>
                <th className="px-4 py-3 text-left font-medium text-slate-600">
                  Position
                </th>
                <th className="px-4 py-3 text-center font-medium text-slate-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {employees.map((e, idx) => (
                <tr
                  key={e.id}
                  className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/50"}
                >
                  <td className="px-4 py-3 text-slate-700">{e.id}</td>
                  <td className="px-4 py-3 text-slate-800">
                    {e.firstName} {e.lastName}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{e.email}</td>
                  <td className="px-4 py-3 text-slate-700">
                    {e.position || "-"}
                  </td>
                  <td className="px-4 py-3 flex items-center justify-center gap-3">
                    <button
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-white bg-orange-500 hover:bg-orange-600 transition cursor-pointer"
                      onClick={() => openEditModal(e)}
                    >
                      <EditIcon />
                      Edit
                    </button>
                    <button
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-white bg-red-600 hover:bg-red-700 transition cursor-pointer"
                      onClick={() => handleDelete(e.id)}
                    >
                      <DeleteIcon />
                      Delete
                    </button>
                  
                  </td>
                </tr>
              ))}

              {employees.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-6 text-center text-slate-500 text-sm"
                  >
                    No employees found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-lg p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">
              Add Employee
            </h2>
            <form className="space-y-3" onSubmit={handleCreate}>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    First Name
                  </label>
                  <input
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newEmployee.firstName}
                    onChange={(e) =>
                      setNewEmployee((prev) => ({
                        ...prev,
                        firstName: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Last Name
                  </label>
                  <input
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newEmployee.lastName}
                    onChange={(e) =>
                      setNewEmployee((prev) => ({
                        ...prev,
                        lastName: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={newEmployee.email}
                  onChange={(e) =>
                    setNewEmployee((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Phone
                  </label>
                  <input
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newEmployee.phone}
                    onChange={(e) =>
                      setNewEmployee((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Position
                  </label>
                  <input
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newEmployee.position}
                    onChange={(e) =>
                      setNewEmployee((prev) => ({
                        ...prev,
                        position: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Department ID
                </label>
                <input
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-400 bg-slate-100 cursor-not-allowed"
                  value={newEmployee.departmentId}
                  readOnly
                  disabled
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Department assignment will be handled later.
                </p>
              </div>

              {/* <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Initial Salary
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={initialSalary}
                  onChange={(e) => setInitialSalary(e.target.value)}
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Used to record the employee&apos;s starting salary.
                </p>
              </div> */}

              <div className="mt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEdit && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-lg p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">
              Edit Employee
            </h2>
            <form className="space-y-3" onSubmit={handleUpdate}>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    First Name
                  </label>
                  <input
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={editEmployee.firstName}
                    onChange={(e) =>
                      setEditEmployee((prev) => ({
                        ...prev,
                        firstName: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Last Name
                  </label>
                  <input
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={editEmployee.lastName}
                    onChange={(e) =>
                      setEditEmployee((prev) => ({
                        ...prev,
                        lastName: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={editEmployee.email}
                  onChange={(e) =>
                    setEditEmployee((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Phone
                  </label>
                  <input
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={editEmployee.phone}
                    onChange={(e) =>
                      setEditEmployee((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Position
                  </label>
                  <input
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={editEmployee.position}
                    onChange={(e) =>
                      setEditEmployee((prev) => ({
                        ...prev,
                        position: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Department ID
                </label>
                <input
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={editEmployee.departmentId}
                  onChange={(e) =>
                    setEditEmployee((prev) => ({
                      ...prev,
                      departmentId: e.target.value,
                    }))
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Update Salary
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Salary"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={editSalary}
                  onChange={(e) => setEditSalary(e.target.value)}
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Enter a salary.
                </p>
              </div>

              <div className="mt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
                >
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
