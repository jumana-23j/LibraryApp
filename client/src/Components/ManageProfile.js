import {
  Form,
  FormGroup,
  Input,
  Label,
  Button,
  Container,
  Row,
  Col,
  Table,
  Badge,
} from "reactstrap";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import moment from "moment";
import User from "./User";
import { updateUserProfile } from "../Features/UserSlice";
import { getBooks } from "../Features/BookSlice";
import axios from "axios";
import * as ENV from "../config";

const ManageProfile = () => {
  // const user = useSelector((state) => state.users.user); //from Redux Store
  const [user, setUser] = useState({});
  const id = useParams().id;
  const admin = useSelector((state) => state.users.user); // the logged in admin
  const books = useSelector((state) => state.books.books);

  // Create state variables
  const [userName, setUserName] = useState("");
  const [pwd, setPwd] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profilePic, setProfilePic] = useState("");
  const [userType, setuserType] = useState();

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleUpdate = (event) => {
    // Prevent the default form submission behavior
    event.preventDefault();

    if (pwd !== confirmPassword) {
      alert("Passwords don't match.");
      return;
    }

    // Prepare the user data object with the current user's email and updated details
    const userData = {
      email: user.email, // Retrieve email from the Redux store
      name: userName, // Get the updated name from the state variable
      password: pwd, // Get the updated password from the state variable
      profilePic: profilePic,
      userType: userType,
    };
    console.log(userData);

    // Dispatch the updateUserProfile action to update the profile
    dispatch(updateUserProfile(userData));
    alert("Profile Updated.");
    // Navigate back to the manage page after the update is completed
    navigate("/manage");
  };

  // Function to handle file input change
  const handleFileChange = (event) => {
    // Use e.target.files[0] to get the file itself
    const uploadFile = event.target.files[0];
    if (!uploadFile) alert("No file uploaded");
    else setProfilePic(uploadFile);
  };

  const getUser = async () => {
    try {
      const response = await axios.get(`${ENV.SERVER_URL}/getUser/${id}`);
      const user = response.data.user;
      //console.log(user);
      setUserName(user.name);
      setPwd(user.password);
      setProfilePic(user.profilePic);
      setConfirmPassword(user.password);
      setuserType(user.userType);
      setUser(user);
      console.log(user);
    } catch (error) {
      console.log(user);
    }
  };

  useEffect(() => {
  const getUser = async () => {
    try {
      // Keep your existing user-fetching code here.
    } catch (error) {
      console.error("Error fetching user:", error);
    }
  };

  getUser();
}, [id]);

  useEffect(() => {
    if (!admin.email) {
      navigate("/login");
    } else {
      dispatch(getBooks()); // needed to show the borrowed books
    }
  }, [admin.email, navigate, dispatch]);

  // books that the selected member currently has
  const myBooks = books
    .map((book) => ({
      book: book,
      borrow: book.borrowers.find((b) => b.userId === user._id),
    }))
    .filter((item) => item.borrow);

  return (
    <Container fluid>
      <Row>
        <Col md={3}>
          <User userData={user} />
        </Col>
        <Col md={4}>
          <Form onSubmit={handleUpdate}>
            Upload Photo
            <br />
            <input type="file" name="profilePic" onChange={handleFileChange} />
            <FormGroup>
              <Label for="name">Name</Label>
              <Input
                id="name"
                name="name"
                placeholder="Name..."
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
              />
            </FormGroup>
            <FormGroup>
              <Label for="email">Email</Label>
              <Input
                id="email"
                name="email"
                placeholder="Email..."
                type="email"
                value={user.email}
                disabled
              />
            </FormGroup>
            <FormGroup>
              <Label for="password">Password</Label>
              <Input
                id="password"
                name="password"
                placeholder="Password..."
                type="password"
                value={pwd}
                onChange={(e) => setPwd(e.target.value)}
              />
            </FormGroup>
            <FormGroup>
              <Label for="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                placeholder="Confirm Password..."
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </FormGroup>
            <FormGroup>
              <Label for="usertype">User Type</Label>
              <select
                id="usertype"
                name="usertype"
                value={userType}
                onChange={(e) => setuserType(e.target.value)}
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </FormGroup>
            <FormGroup>
              <Button color="primary" className="button" type="submit">
                Update Profile
              </Button>
            </FormGroup>
          </Form>
        </Col>
        <Col md={5}>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h5 className="mb-0">Borrowed Books</h5>
            <Badge color="success" pill>
              Books borrowed now: {myBooks.length}
            </Badge>
          </div>
          <Table className="table table-striped">
            <tbody>
              {myBooks.length === 0 ? (
                <tr>
                  <td>No borrowed books.</td>
                </tr>
              ) : (
                myBooks.map((item) => (
                  <tr key={item.book._id}>
                    <td>{item.book.title}</td>
                    <td className="postTime">
                      Borrowed:{" "}
                      {moment(item.borrow.borrowedAt).format("DD MMM YYYY")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Col>
      </Row>
    </Container>
  );
};

export default ManageProfile;
