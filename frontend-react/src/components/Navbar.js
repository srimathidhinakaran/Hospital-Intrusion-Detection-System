import { NavLink } from 'react-router-dom';
import './Navbar.css';

function Navbar({ auth, onLogout }) {
  return (
    <nav className='navbar'>
      <div className='navbar-brand'>
        <span className='navbar-logo'>🏥 Hospital IDS</span>
      </div>
      <div className='navbar-links'>
        <NavLink to='/' className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} end>
          🏠 Home
        </NavLink>
        
        {!auth && (
          <>
            <NavLink to='/login' className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              🔐 Login
            </NavLink>
            <NavLink to='/signup' className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              📝 Sign Up
            </NavLink>
          </>
        )}
        
        {auth && (
          <>
            <NavLink to='/dashboard' className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              📊 Dashboard
            </NavLink>
            <NavLink to='/traffic' className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              🌐 Traffic
            </NavLink>
            <NavLink to='/patients' className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              👥 Patients
            </NavLink>
            <button className='logout-button' onClick={onLogout}>
              🚪 Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
