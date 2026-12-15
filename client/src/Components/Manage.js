
import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  getUsers,
  deleteUser,
} from "../Features/ManageUserSlice";
import * as ENV from "../config";

const Manage = () => {
  const user = useSelector((state) => state.users.user);
  const allUsers = useSelector(
    (state) => state.manageUsers.allUsers
  );

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const picURL = ENV.SERVER_URL + "/uploads/";

  useEffect(() => {
    if (!user?.email || user.userType !== "admin") {
      navigate("/login");
      return;
    }

    dispatch(getUsers());
  }, [user, navigate, dispatch]);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      await dispatch(deleteUser(id));
    }
  };

  const handleUpdate = (id) => {
    navigate("/manageProfile/" + id);
  };

  return (
    <div>
      <h4>Manage Users</h4>

      <table className="table">
        <thead>
          <tr>
            <th>Profile Picture</th>
            <th>Name</th>
            <th>Email</th>
            <th>User Type</th>
            <th colSpan="2">Actions</th>
          </tr>
        </thead>

        <tbody>
          {allUsers.map((user) => (
            <tr key={user._id}>
              <td>
                <img
                  src={picURL + user.profilePic}
                  className="userImage"
                  alt="User profile"
                />
              </td>

              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.userType}</td>

              <td>
                <button onClick={() => handleDelete(user._id)}>
                  Delete
                </button>
              </td>

              <td>
                <button onClick={() => handleUpdate(user._id)}>
                  Update
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Manage;
