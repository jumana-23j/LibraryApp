import React from "react"; // Ensure this line is present if necessary
import userImage from "../Images/user.png"; // Import a default user image
import logo from "../Images/logo-t.png";


const About = () => {
  return (
    <div>
      <h1>About this project</h1>
      <p>This project is developed by: Jasmin Estudillo.</p>
      <p>Email: jasmin.estudillo@utas.edu.om</p>
      <img src={userImage} alt="devimage" 
 style={{
    width: "100px",
    height: "100px",
    borderRadius: "50%",
  }}/>
  <img src={logo} alt="aaa" className="userImage"/>
      <button>Contact developer</button>
    </div>
  );
};

export default About;


