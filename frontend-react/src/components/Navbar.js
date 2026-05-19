import { NavLink } from 'react-router-dom';
import './Navbar.css';

function Navbar({ auth, onLogout }) {
  return (
    <nav className='navbar'>
      <div className='navbar-brand'>
        <span className='navbar-logo'>Hospital IDS</span>
      </div>
      <div className='navbar-links'>
        <NavLink to='/' className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} end>
          Home
        </NavLink>
        
        {!auth && (
          <>
            <NavLink to='/login' className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Login
            </NavLink>
            <NavLink to='/signup' className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Sign Up
            </NavLink>
          </>
        )}
        
        {auth && (
          <>
            <NavLink to='/dashboard' className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Dashboard
            </NavLink>
            <NavLink to='/traffic' className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Network Traffic Detection
            </NavLink>
            <NavLink to='/patients' className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Patient Records Management
            </NavLink>
            <NavLink to='/data-sharing' className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Secure Data Share
            </NavLink>
            <NavLink to='/model-intelligence' className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Threat Intelligence Model
            </NavLink>
            <button className='logout-button' onClick={onLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
