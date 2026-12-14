import Books from "./Books";
import AddBook from "./AddBook";
import User from "./User";
import { Row, Col } from "reactstrap"; //import the Reactstrap Components
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

const Home = () => {
  const email = useSelector((state) => state.users.user.email);
  const navigate = useNavigate();

const user = useSelector((state) => state.users.user);


<User userData={user} />
  // if nobody is logged in, send the visitor to the login page
  useEffect(() => {
    if (!email) {
      navigate("/login");
    }
  }, [email, navigate]);

  return (
    <>
      <Row>
        <Col md={3}>
          <User />
        </Col>
        <Col md={9}>
          <AddBook />
        </Col>
      </Row>
      <Row>
        <Col md={3}></Col>
        <Col md={9}>
          <Books />
        </Col>
      </Row>
    </>
  );
};

export default Home;
