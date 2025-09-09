import React from 'react';
import { Link } from 'react-router-dom';


function Home() {
  return (
    <div className="container mt-5">
      <h1>Welcome to sample app</h1>
      <p>Manage your data efficiently using our web app.</p>
      <Link to="/registration" className="btn btn-primary me-2">Register</Link>
      <Link to="/about" className="btn btn-secondary">About</Link>
      <Link to="/users" className="btn btn-outline-primary ms-2">View Users</Link>
    </div>
  );
}

export default Home;