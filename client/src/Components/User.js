
import { useSelector } from "react-redux";
import Location from "./Location";
import * as ENV from "../config";

const User = ({ userData }) => {
  const loggedInUser = useSelector(
    (state) => state.users.user
  );

  // Show selected member when editing.
  // Otherwise, show the logged-in member.
  const user = userData || loggedInUser || {};

  const picURL =
    `${ENV.SERVER_URL}/uploads/${user.profilePic || "user.png"}`;

  return (
    <div>
      <img
        src={picURL}
        className="userImage center"
        alt="profile"
      />

      <p className="userInfos">
        <b>{user.name || ""}</b>
        <br />
        {user.email || ""}
        {!userData && <Location />}
      </p>
    </div>
  );
};

export default User;
