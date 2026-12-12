import { Button, Col, Container, Row, Input } from "reactstrap";
import { useDispatch } from "react-redux";
import { useState } from "react";
import { saveBook } from "../Features/BookSlice";
import { bookSchemaValidation } from "../Validations/UserValidations";

const AddBook = () => {
  // one state variable for each field of the form
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("");
  const [copies, setCopies] = useState(1);
  const [error, setError] = useState(""); // validation message

  const dispatch = useDispatch();

  const handleAddBook = async () => {
    const bookData = {
      title: title,
      author: author,
      category: category,
      copies: copies,
    };

    // Validate the fields with the yup schema
    try {
      await bookSchemaValidation.validate(bookData);
      setError("");
    } catch (err) {
      setError(err.message); // e.g. "Title is required"
      return; // Exit the function early if validation fails
    }

    dispatch(saveBook(bookData)); // Dispatch the saveBook thunk from the Book Slice.

    //clear the form after adding the book
    setTitle("");
    setAuthor("");
    setCategory("");
    setCopies(1);
  };

  return (
    <Container>
      <Row>
        <Col className="sharePosts">
          <Input
            placeholder="Book title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="me-2"
          />
          <Input
            placeholder="Author..."
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="me-2"
          />
          <Input
            placeholder="Category..."
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="me-2"
          />
          <Input
            type="number"
            min="1"
            value={copies}
            onChange={(e) => setCopies(e.target.value)}
            style={{ width: "90px" }}
          />
          <Button className="button postButton" onClick={() => handleAddBook()}>
            Add Book
          </Button>
        </Col>
      </Row>
      <Row>
        <Col>
          <p className="error">{error}</p>
        </Col>
      </Row>
    </Container>
  );
};

export default AddBook;
