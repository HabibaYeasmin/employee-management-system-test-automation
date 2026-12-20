
import { useState, useEffect, useCallback } from 'react';

const API_URL = 'http://localhost:5000/api/employees';

function Dashboard({ token, onLogout }) {

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [salary, setSalary] = useState('');

  const [employees, setEmployees] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  // GET: Retrieve employees with JWT token
  const fetchEmployees = useCallback(async () => {

    const response = await fetch(API_URL, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!response.ok) {
      const data = await response.json();

      throw new Error(
        data.message || 'Failed to load employees.'
      );
    }

    const data = await response.json();
    setEmployees(data);

  }, [token]);

  // Load employees when dashboard opens
  useEffect(() => {
    fetchEmployees()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [fetchEmployees]);

  // Clear form
  function resetForm() {
    setName('');
    setEmail('');
    setDepartment('');
    setSalary('');
    setEditingId(null);
  }

  // POST and PUT: Add or update employee
  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setSuccess('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedDepartment = department.trim();
    const numericSalary = Number(salary);

    if (!trimmedName || trimmedName.length > 100) {
      setError('Enter a name between 1 and 100 characters.');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      !emailPattern.test(trimmedEmail) ||
      trimmedEmail.length > 150
    ) {
      setError('Enter a valid email address.');
      return;
    }

    if (!trimmedDepartment || trimmedDepartment.length > 100) {
      setError('Enter a valid department.');
      return;
    }

    if (
      salary.trim() === '' ||
      !Number.isFinite(numericSalary) ||
      numericSalary <= 0 ||
      numericSalary > 99999999.99
    ) {
      setError('Enter a valid positive salary.');
      return;
    }

    const employeeData = {
      name: trimmedName,
      email: trimmedEmail,
      department: trimmedDepartment,
      salary: numericSalary
    };

    const isEditing = editingId !== null;

    setBusy(true);

    try {
      const response = await fetch(
        isEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(employeeData)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Operation failed.');
      }

      setSuccess(
        isEditing
          ? 'Employee updated successfully.'
          : 'Employee added successfully.'
      );

      resetForm();

      await fetchEmployees();

    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  // Populate form for editing
  function handleEdit(employee) {
    setEditingId(employee.id);
    setName(employee.name);
    setEmail(employee.email);
    setDepartment(employee.department);
    setSalary(String(employee.salary));

    setError('');
    setSuccess('');
  }

  // DELETE: Remove employee
  async function handleDelete(id) {

    const confirmed = window.confirm(
      'Are you sure you want to delete this employee?'
    );

    if (!confirmed) return;

    setError('');
    setSuccess('');
    setBusy(true);

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Delete failed.');
      }

      if (editingId === id) {
        resetForm();
      }

      setSuccess('Employee deleted successfully.');

      await fetchEmployees();

    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="dashboard">

      <header className="dashboard-header">
        <h2>Employee Management System</h2>
        <span>Admin</span>
      </header>

      <main className="dashboard-content">

        <div className="dashboard-title">
          <h1>Employee Dashboard</h1>

          <button
            className="logout-btn"
            onClick={onLogout}
          >
            Logout
          </button>
        </div>

        <div className="stat-card">
          <p>Total Employees</p>
          <h2>{employees.length}</h2>
        </div>

        <form
          className="employee-form"
          onSubmit={handleSubmit}
          noValidate
        >

          <h2>
            {editingId !== null
              ? 'Edit Employee'
              : 'Add Employee'}
          </h2>

          <div className="form-grid">

            <div>
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                type="text"
                placeholder="Enter name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="employeeEmail">
                Email Address
              </label>
              <input
                id="employeeEmail"
                type="email"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="department">Department</label>
              <input
                id="department"
                type="text"
                placeholder="Enter department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="salary">Salary</label>
              <input
                id="salary"
                type="number"
                placeholder="Enter salary"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                min="0.01"
                step="0.01"
                required
              />
            </div>

            <button
              className="add-btn"
              type="submit"
              disabled={busy}
            >
              {busy
                ? 'Please wait...'
                : editingId !== null
                  ? 'Update Employee'
                  : '+ Add Employee'}
            </button>

            {editingId !== null && (
              <button
                type="button"
                className="cancel-btn"
                onClick={resetForm}
                disabled={busy}
              >
                Cancel
              </button>
            )}

          </div>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className="success" role="status">
              {success}
            </p>
          )}

        </form>

        <div className="table-card">

          <h2>Employee Directory</h2>

          {loading && <p>Loading employees...</p>}

          <div className="table-wrapper">
            <table className="employee-table">

              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Salary</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {employees.map((employee) => (
                  <tr key={employee.id}>

                    <td>{employee.name}</td>
                    <td>{employee.email}</td>
                    <td>{employee.department}</td>
                    <td>
                      ${Number(employee.salary).toFixed(2)}
                    </td>

                    <td>
                      <button
                        className="edit-btn"
                        onClick={() => handleEdit(employee)}
                        disabled={busy}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(employee.id)}
                        disabled={busy}
                      >
                        Delete
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>

          {!loading && employees.length === 0 && !error && (
            <p className="empty-message">
              No employees added yet.
            </p>
          )}

        </div>

      </main>
    </div>
  );
}

export default Dashboard;
