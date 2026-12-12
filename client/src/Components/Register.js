import { Form, FormGroup, Label, Button, Container, Row, Col } from "reactstrap";

import { userSchemaValidation } from "../Validations/UserValidations";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch } from "react-redux";
import { registerUser } from "../Features/UserSlice";
import { useNavigate } from "react-router-dom";

const Register = () => {
  //For form validation using react-hook-form
  const {
    register,
    handleSubmit, // Submit the form when this is called
    formState: { errors },
  } = useForm({
    resolver: yupResolver(userSchemaValidation), //Associate your Yup validation schema using the resolver
  });

  const dispatch = useDispatch(); //every time we want to call an action, make an action happen
  const navigate = useNavigate(); //used to redirect to another route

  // Handle form submission (only runs if the validation is good)
  const onSubmit = async (data) => {
    try {
      const userData = {
        name: data.name,
        email: data.email,
        password: data.password,
      };

      // wait until the server has saved the member, then go to login
      await dispatch(registerUser(userData)).unwrap();
      alert("Account created. Please login.");
      navigate("/login"); //redirect to login component
    } catch (error) {
      console.log("Error.");
    }
  };

  return (
    <Container fluid>
  <Row className="justify-content-center">
    <Col md="8" lg="6">
          {/* Execute first the validation and if it is good execute the onSubmit function */}
          <Form className="div-form " onSubmit={handleSubmit(onSubmit)}>
            <div className="appTitle">
              <h3>Create Library Account</h3>
            </div>
            <section className="form">
              <div className="form-group">
                <FormGroup >
                  <Label for="name">Name</Label>
                  <input
                    type="text"
                    className="form-control"
                    id="name"
                    placeholder="Enter your name..."
                    {...register("name")}
                  />
                  <p className="error">{errors.name?.message}</p>
                </FormGroup>
              </div>
              <div className="form-group">
                <FormGroup>
                  <Label for="email">Email</Label>
                  <input
                    type="text"
                    className="form-control"
                    id="email"
                    placeholder="Enter your email..."
                    {...register("email")}
                  />
                  <p className="error">{errors.email?.message}</p>
                </FormGroup>
              </div>
              <div className="form-group">
                <FormGroup>
                  <Label for="password">Password</Label>
                  <input
                    type="password"
                    className="form-control"
                    id="password"
                    placeholder="Enter your password..."
                    {...register("password")}
                  />
                  <p className="error">{errors.password?.message}</p>
                </FormGroup>
              </div>
              <div className="form-group">
                <FormGroup>
                  <Label for="confirmPassword">Confirm Password</Label>
                  <input
                    type="password"
                    className="form-control"
                    id="confirmPassword"
                    placeholder="Confirm your password..."
                    {...register("confirmPassword")}
                  />
                  <p className="error">{errors.confirmPassword?.message}</p>
                </FormGroup>
              </div>
              <Button color="primary" className="button">
                Register
              </Button>
            </section>
          </Form>
        </Col>
       
      </Row>
    </Container>
  );
};

export default Register;
