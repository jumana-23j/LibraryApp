import { Form, Input, FormGroup, Label, Container, Button, Col, Row } from "reactstrap";

import logo from "../Images/logo-t.png";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { login } from "../Features/UserSlice";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [email, setemail] = useState();
  const [password, setpassword] = useState();

  const dispatch = useDispatch();
  const navigate = useNavigate();

  //Retrieve the current value of the state from the store, name of state is users with a property user
  const user = useSelector((state) => state.users.user);
  const isSuccess = useSelector((state) => state.users.isSuccess);
  const isError = useSelector((state) => state.users.isError);

  const handleLogin = (e) => {
    e.preventDefault(); // stop the browser from reloading the page
    const userData = {
      email: email,
      password: password,
    };
    dispatch(login(userData));
  };

  useEffect(() => {
    if (isError) {
      navigate("/login");
    }
    if (isSuccess) {
      navigate("/");
    }
  }, [user, isError, isSuccess, navigate]);

    useEffect(() => {
    if (isError) {
      navigate("/login");
    } else if (isSuccess) {
      if (user && user.userType === "user") {
        navigate("/");
      } else {
        navigate("/manage");
      }
    }
  }, [user, isError, isSuccess, navigate]);
  
  return (
    <div>
      <Container>
        <Form onSubmit={handleLogin}>
          <Row>
            <Col md={3} className="center">
              <img src={logo} alt="Library" />
            </Col>
          </Row>
          <Row>
            <Col md={3} className="center">
              <FormGroup>
                <Label for="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  placeholder="Enter email..."
                  type="email"
                  onChange={(e) => setemail(e.target.value)}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col md={3} className="center">
              <FormGroup>
                <Label for="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  placeholder="Enter password..."
                  type="password"
                  onChange={(e) => setpassword(e.target.value)}
                />
              </FormGroup>
            </Col>
          </Row>
          <br></br>
          <Row>
            <Col md={3} className="center">
              <Button className="button " type="submit">
                
                Login
              </Button>
            </Col>
          </Row>
        </Form>
        <br></br>
        <p style={{ textAlign: "center" }}>
          No Account? <Link  to="/register">Sign Up now.</Link>
        </p>
      </Container>
    </div>
  );
};

export default Login;
