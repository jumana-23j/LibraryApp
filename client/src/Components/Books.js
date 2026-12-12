import { useSelector, useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import { getBooks, borrowBook, deleteBook } from "../Features/BookSlice";
import { FaBook, FaTrash } from "react-icons/fa";
import { Table, Badge, Button, Input } from "reactstrap";


const Books = () => {
  const books = useSelector((state) => state.books.books);
  const userId = useSelector((state) => state.users.user._id);

  const [search, setSearch] = useState(""); // text typed in the search box

  const dispatch = useDispatch();

  const handleBorrowBook = (bookId) => {
    const bookData = {
      bookId: bookId,
      userId: userId,
    };
    dispatch(borrowBook(bookData));
  };
  const handleDeleteBook = (bookId) => {
    if (window.confirm("Delete this book?")) {
      dispatch(deleteBook(bookId));
    }
  };
  // load the books from the server when the component is displayed
  useEffect(() => {
    dispatch(getBooks());
  }, [dispatch]);

  // keep only the books that match the search text (title, author or category)
  const filteredBooks = books.filter((book) =>
    `${book.title} ${book.author} ${book.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="postsContainer">
      <Input
        placeholder="Search books by title, author or category..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-2"
      />
      <Table className="table table-striped">
        <thead></thead>
        <tbody>
          {filteredBooks.map((book) => {
            // did the logged in member already borrow this book?
            const iBorrowedIt = book.borrowers.some((b) => b.userId === userId);

            return (
              <tr key={book._id}>
                {/* Ensure to add a unique key for each row */}
                <td style={{ width: "50px", fontSize: "28px" }}>
                  <FaBook />
                </td>
                <td>
                  <b>{book.title}</b>
                  <p className="postTime">
                    by {book.author} · {book.category}
                  </p>
                </td>
                <td>
                  {book.available > 0 ? (
                    <Badge color="success">Available</Badge>
                  ) : (
                    <Badge color="danger">Borrowed</Badge>
                  )}
                  <p className="postTime">
                    {book.available} / {book.copies} copies
                  </p>
                </td>
                               <td style={{ width: "200px" }}>
                  {iBorrowedIt ? (
                    <Button
                      className="button"
                      onClick={() => handleBorrowBook(book._id)}
                    >
                      Return
                    </Button>
                  ) : (
                    <Button
                      className="button"
                      disabled={book.available <= 0}
                      onClick={() => handleBorrowBook(book._id)}
                    >
                      {book.available > 0 ? "Borrow" : "Unavailable"}
                    </Button>
                  )}{" "}
                  <Button
                    size="sm"
                    color="danger"
                    onClick={() => handleDeleteBook(book._id)}
                  >
                    <FaTrash />
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div> /* End of books */
  );
};

export default Books;
