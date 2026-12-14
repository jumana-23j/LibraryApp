import { Navbar, Nav, NavItem } from "reactstrap";
import logo from "../Images/logo-t.png";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../Features/UserSlice";
import { useDispatch, useSelector } from "react-redux";
import { FaHome, FaUserAlt, FaSignOutAlt, FaUsersCog } from "react-icons/fa";
const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
const user = useSelector((state) => state.users.user);


  const handlelogout = async () => {
    dispatch(logout());
    //ensure that the state update from the logout action has been processed before proceeding to the next step.
    await new Promise((resolve) => setTimeout(resolve, 100));

    navigate("/login"); //redirect to login page route.
  };

  return (
    <>
      <Navbar className="header">
        <Nav>
          <NavItem>
            <Link to="/">
              <img src={logo} className="logo" alt="Library" />
            </Link>
          </NavItem>
          <NavItem>
            <Link to="/">
              <FaHome id="homeLink" />
            </Link>
          </NavItem>
          <NavItem>
            <Link to="/profile">
              <FaUserAlt id="homeLink" />
            </Link>
          </NavItem>
          {user.userType === "admin" && (                   
            <NavItem>
              <Link to="/manage">
                <FaUsersCog id="manage" />
              </Link>
            </NavItem>
          )}
          <NavItem>
            <Link to="/login" onClick={handlelogout}>
              <FaSignOutAlt id="homeLink" />
            </Link>
          </NavItem>
        </Nav>
      </Navbar>
    </>
  );
};

export default Header;
