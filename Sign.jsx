import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Sign.css';

function Sign() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate(); 

  const handleAuth = (e) => {
    e.preventDefault(); 
    console.log("NAVIGATING NOW..."); // Check your browser console for this!
    navigate('/Main'); 
  };

  return (
    <div className="login">
      <h1>Amazon</h1>
      <div className="login__container">
        <h1>Sign-in</h1>
        <form onSubmit={handleAuth}>
          <h5>E-mail</h5>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          <h5>Password</h5>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          <button type="submit" className="login__signInButton">Sign In</button>
        </form>
      </div>
    </div>
  );
}

export default Sign;