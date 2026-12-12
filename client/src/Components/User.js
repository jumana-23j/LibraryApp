import { useSelector } from "react-redux";
import Location from "./Location";
import * as ENV from "../config";

const User = () => {
  const user = useSelector((state) => state.users.user);
  // profile pictures are served by the server from the /uploads folder
  const picURL = `${ENV.SERVER_URL}/uploads/${user.profilePic}`;

  return (
    <div>
      <img src={picURL} className="userImage center" alt="profile" />

      <p className="userInfos">
        <b>{user.name}</b>
        <br />
        {user.email}
        <Location />
      </p>
    </div>
  );
};

export default User;
