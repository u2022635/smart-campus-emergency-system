import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://13.62.102.179:8000";

function App() {
  const [page, setPage] = useState("Home");
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({});
  const [trackId, setTrackId] = useState("");
  const [tracked, setTracked] = useState(null);
  const [loggedIn, setLoggedIn] = useState("Guest");

  const [login, setLogin] = useState({
    name: "Zainab Bilal",
    email: "",
    role: "Student",
    password: "",
  });

  const [form, setForm] = useState({
    name: "",
    email: "",
    user_type: "Student",
    category: "Medical Emergency",
    location: "",
    priority: "Medium",
    description: "",
  });

  const userTypes = [
    "Student",
    "Faculty Member",
    "Staff Member",
    "Visitor",
    "Admin Officer",
    "Security Officer",
    "Medical Response Team",
    "Maintenance Department",
    "IT Department",
    "Fire & Safety Team",
  ];

  const nav = [
    "Home",
    "Project Overview",
    "Login",
    "Report Incident",
    "Track Incident",
    "Admin Dashboard",
    "Analytics",
    "Generate Report",
  ];

  const loadData = async () => {
    try {
      const incRes = await fetch(`${API_URL}/incidents`);
      const incData = await incRes.json();
      setIncidents(Array.isArray(incData) ? incData : []);

      const statRes = await fetch(`${API_URL}/dashboard`);
      const statData = await statRes.json();
      setStats(statData);
    } catch (err) {
      console.log("Backend not connected yet", err);
    }
  };

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 5000);
    return () => clearInterval(timer);
  }, []);

  const total = stats.total_incidents ?? incidents.length;
  const pending = stats.pending ?? incidents.filter((i) => i.status === "Pending").length;
  const progress = stats.in_progress ?? incidents.filter((i) => i.status === "In Progress").length;
  const resolved = stats.resolved ?? incidents.filter((i) => i.status === "Resolved").length;
  const critical = stats.critical ?? incidents.filter((i) => i.priority === "Critical").length;

  const changeForm = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const changeLogin = (e) => setLogin({ ...login, [e.target.name]: e.target.value });

  const submitLogin = (e) => {
    e.preventDefault();
    if (!login.email || !login.password) return alert("Please enter email and password");
    setLoggedIn(login.name);
    alert(`Logged in as ${login.role}`);
  };

  const submitIncident = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/incidents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      alert(`Incident submitted successfully. ID: ${data.incident.id}`);
      setForm({
        name: "",
        email: "",
        user_type: "Student",
        category: "Medical Emergency",
        location: "",
        priority: "Medium",
        description: "",
      });
      loadData();
    } catch {
      alert("Backend not connected. Start FastAPI first.");
    }
  };

  const trackIncident = async () => {
    if (!trackId) return alert("Enter Incident ID");
    try {
      const res = await fetch(`${API_URL}/incidents/${trackId}`);
      const data = await res.json();
      if (data.error) {
        alert("Incident not found");
        setTracked(null);
      } else {
        setTracked(data);
      }
    } catch {
      alert("Backend not connected. Start FastAPI first.");
    }
  };

  const updateIncident = async (id, status, assigned) => {
    await fetch(
      `${API_URL}/incidents/${id}?status=${encodeURIComponent(status)}&assigned_to=${encodeURIComponent(assigned)}`,
      { method: "PUT" }
    );
    loadData();
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span>🚨</span>
          <div>
            <h1>Smart Campus</h1>
            <p>Emergency & Incident Response</p>
          </div>
        </div>

        <p className="nav-heading">Navigation</p>
        {nav.map((item) => (
          <button key={item} className={`nav ${page === item ? "active" : ""}`} onClick={() => setPage(item)}>
            <span className="dot"></span>{item}
          </button>
        ))}

        <div className="line"></div>
        <div className="login-status">
          <b>Logged in: {loggedIn}</b>
          <p>{loggedIn === "Guest" ? "Not logged in" : login.role}</p>
        </div>

        <div className="chips">
          <span>AWS Ready</span><span>Real-Time Demo</span><span>Campus Safety</span>
        </div>
      </aside>

      <main className="main">
        <div className="topbar"><span></span><button>Deploy</button></div>
        <div className="content">
          {page === "Home" && <Home total={total} pending={pending} progress={progress} resolved={resolved} critical={critical} />}

          {page === "Project Overview" && (
            <>
              <Title text="Project Overview" />
              <div className="grid2">
                <Card wide title="💡 Project Title">
                  <p>Cloud-Based Smart Campus Emergency & Incident Response System</p>
                  <h3>🧩 Problem Statement</h3>
                  <p>Manual complaint and emergency reporting is slow, unstructured and difficult to track.</p>
                  <h3>✅ Proposed Solution</h3>
                  <p>A React frontend with FastAPI backend to report, track, assign and resolve campus incidents.</p>
                </Card>
                <Card title="☁️ AWS Services Planned">
                  <div className="tag-list">
                    <span>EC2 Hosting</span><span>S3 Evidence Storage</span><span>RDS/DynamoDB</span><span>SNS Alerts</span><span>CloudWatch</span><span>IAM Roles</span>
                  </div>
                </Card>
              </div>
            </>
          )}

          {page === "Login" && (
            <>
              <Title text="Login Portal" />
              <div className="grid2 login-grid">
                <div>
                  <Card title="🔐 Secure Access">
                    <p>Enter your name and email. For this frontend demo, any password works. Later this can be replaced with real authentication and IAM-style role control.</p>
                  </Card>
                  <form className="form" onSubmit={submitLogin}>
                    <label>Select Name</label>
                    <select name="name" value={login.name} onChange={changeLogin}>
                      <option>Zainab Bilal</option><option>Mariam</option><option>Rukh-e-Zahra</option><option>Admin Officer</option>
                    </select>
                    <label>Email Address</label>
                    <input name="email" type="email" placeholder="example@campus.edu" value={login.email} onChange={changeLogin} />
                    <label>Login Role</label>
                    <select name="role" value={login.role} onChange={changeLogin}>{userTypes.map((u) => <option key={u}>{u}</option>)}</select>
                    <label>Password</label>
                    <input name="password" type="password" value={login.password} onChange={changeLogin} />
                    <button className="gradient">Login</button>
                  </form>
                </div>
                <div>
                  <Card title="👥 Type of Users">
                    <div className="user-list">{userTypes.map((u) => <span key={u}>• {u}</span>)}</div>
                  </Card>
                  <Card title="📧 Email Option Added"><p>Email helps future features like incident confirmation, status notification and admin alerts.</p></Card>
                </div>
              </div>
            </>
          )}

          {page === "Report Incident" && (
            <>
              <Title text="Report a New Incident" />
              <Card>
                <form className="incident-form" onSubmit={submitIncident}>
                  <input name="name" placeholder="Full Name" value={form.name} onChange={changeForm} required />
                  <input name="email" type="email" placeholder="Email Address" value={form.email} onChange={changeForm} required />
                  <select name="user_type" value={form.user_type} onChange={changeForm}><option>Student</option><option>Faculty Member</option><option>Staff Member</option><option>Visitor</option></select>
                  <select name="category" value={form.category} onChange={changeForm}><option>Medical Emergency</option><option>Security Issue</option><option>Fire Emergency</option><option>Maintenance</option><option>IT Issue</option><option>Harassment Complaint</option><option>Lost Item</option><option>Other</option></select>
                  <input name="location" placeholder="Incident Location" value={form.location} onChange={changeForm} required />
                  <select name="priority" value={form.priority} onChange={changeForm}><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select>
                  <textarea name="description" placeholder="Describe the incident clearly" value={form.description} onChange={changeForm} required></textarea>
                  <button className="gradient wide">Submit Incident</button>
                </form>
              </Card>
            </>
          )}

          {page === "Track Incident" && (
            <>
              <Title text="Track Your Incident" />
              <Card>
                <div className="track-row"><input placeholder="Example: INC-1001" value={trackId} onChange={(e) => setTrackId(e.target.value)} /><button className="gradient" onClick={trackIncident}>Track Incident</button></div>
                <div className="help"><h3>🔎 Tracking Guide</h3><p>Enter your incident ID to view assigned department, priority and latest status. Try INC-1001 or INC-1002.</p></div>
                {tracked && <Result incident={tracked} />}
              </Card>
            </>
          )}

          {page === "Admin Dashboard" && (
            <>
              <Title text="Admin / Security Dashboard" />
              <Stats total={total} pending={pending} progress={progress} resolved={resolved} critical={critical} />
              <div className="grid2">
                <Card wide title="📊 Incident Status Overview"><div className="chart"><Bar label="Pending" value={pending || 1} /><Bar label="Progress" value={progress || 1} /><Bar label="Resolved" value={resolved || 1} /><Bar label="Critical" value={critical || 1} /></div></Card>
                <Card title="🔔 Live Notifications"><div className="tag-list"><span>Dashboard refreshes every 5 seconds.</span><span>New incidents appear in real time.</span><span>Admin can assign and resolve cases.</span></div></Card>
              </div>
              <IncidentTable incidents={incidents} updateIncident={updateIncident} />
            </>
          )}

          {page === "Analytics" && (
            <>
              <Title text="Analytics Summary" />
              <div className="analytics">
                <Card title="Project Purpose"><p>This system replaces manual complaint handling with a centralized cloud-ready incident management platform.</p></Card>
                <Card title="Type of Users"><p>Student, Faculty Member, Staff Member, Visitor, Admin Officer, Security Officer, Medical Response Team, Maintenance Department, IT Department and Fire & Safety Team.</p></Card>
                <Card title="Cloud Integration"><p>AWS EC2 for hosting, S3 for evidence, RDS/DynamoDB for data, SNS for alerts, and CloudWatch for monitoring.</p></Card>
              </div>
            </>
          )}

          {page === "Generate Report" && (
            <>
              <Title text="Generate Report" />
              <Card title="📄 Incident Report Summary">
                <p>Total Incidents: {total}</p><p>Pending: {pending}</p><p>In Progress: {progress}</p><p>Resolved: {resolved}</p><p>Critical: {critical}</p>
                <button className="gradient" onClick={() => window.print()}>Print / Save as PDF</button>
              </Card>
            </>
          )}

          <p className="footer">Smart Campus Emergency & Incident Response System • React Frontend • FastAPI Backend</p>
        </div>
      </main>
    </div>
  );
}

function Title({ text }) { return <h2 className="title">{text}</h2>; }
function Card({ title, children, wide }) { return <div className={`card-box ${wide ? "wide" : ""}`}>{title && <h2>{title}</h2>}{children}</div>; }
function Stats({ total, pending, progress, resolved, critical }) { return <div className="stats"><div><p>Total Incidents</p><b>{total}</b></div><div><p>Pending</p><b>{pending}</b></div><div><p>In Progress</p><b>{progress}</b></div><div><p>Resolved</p><b>{resolved}</b></div><div className="danger"><p>Critical</p><b>{critical}</b></div></div>; }
function Home({ total, pending, progress, resolved, critical }) { return <><div className="hero"><div><h2>Cloud-Based Smart Campus Emergency & Incident Response System</h2><p>A cloud-ready platform for reporting, tracking, and managing campus emergencies and incidents.</p><div className="badges"><span>Real-time Reporting</span><span>Admin Dashboard</span><span>Incident Tracking</span><span>AWS Ready</span></div></div><div className="live-card"><h2>Live System</h2><p>Frontend: React</p><p>Backend: FastAPI</p><p>Status: Running</p></div></div><Stats total={total} pending={pending} progress={progress} resolved={resolved} critical={critical} /><div className="grid2"><Card wide title="📌 What our project is doing"><p>The system replaces manual complaint handling with a centralized online platform. Users can report incidents, track progress, and admins can assign and resolve cases.</p><div className="workflow"><span>1. User reports incident</span><span>2. Backend stores record</span><span>3. Admin reviews case</span><span>4. Department resolves it</span></div></Card><Card title="⚡ Quick Response Teams"><div className="tag-list"><span>Security Officer</span><span>Medical Response Team</span><span>Maintenance Department</span><span>IT Department</span><span>Fire & Safety Team</span></div></Card></div></>; }
function Bar({ label, value }) { return <div className="bar-wrap"><div className="bar" style={{ height: `${Math.max(45, value * 55)}px` }}></div><span>{label}</span></div>; }
function Result({ incident }) { return <div className="result"><h2>{incident.id}</h2><p><b>Name:</b> {incident.name}</p><p><b>Email:</b> {incident.email}</p><p><b>User Type:</b> {incident.user_type}</p><p><b>Category:</b> {incident.category}</p><p><b>Location:</b> {incident.location}</p><p><b>Priority:</b> {incident.priority}</p><p><b>Status:</b> {incident.status}</p><p><b>Assigned To:</b> {incident.assigned_to}</p><p><b>Description:</b> {incident.description}</p></div>; }
function IncidentTable({ incidents, updateIncident }) { return <Card title="📁 Incident Records"><div className="table-wrap"><table><thead><tr><th>ID</th><th>Category</th><th>Location</th><th>Priority</th><th>Status</th><th>Assigned To</th><th>Action</th></tr></thead><tbody>{incidents.map((i) => <tr key={i.id}><td>{i.id}</td><td>{i.category}</td><td>{i.location}</td><td><span className={`priority ${String(i.priority).toLowerCase()}`}>{i.priority}</span></td><td>{i.status}</td><td>{i.assigned_to}</td><td><button className="small" onClick={() => updateIncident(i.id, "In Progress", "Security Officer")}>Assign</button><button className="small cyan" onClick={() => updateIncident(i.id, "Resolved", i.assigned_to)}>Resolve</button></td></tr>)}</tbody></table></div></Card>; }

export default App;
