import { useEffect, useState } from "react";
import { Input, Select, Spin, Empty, Alert, Button, Tooltip } from "antd";

import {
  Search,
  SlidersHorizontal,
  BookOpen,
  Layers,
  Bookmark,
  Users,
  Grid2X2,
  List,
  UserRound,
  CheckCircle2,
} from "lucide-react";

import api from "../../services/api";
import BookCard from "../../components/BookCard";

import hero from "../../assets/hero1.png";

const BrowseBooks = () => {
  const [books, setBooks] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [myBorrowRecords, setMyBorrowRecords] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("grid");

  // FETCH BOOKS
  const fetchBooks = async () => {
    try {
      const response = await api.get("/books", {
        params: {
          search,
          category,
          available: true,
          limit: 50,
        },
      });

      setBooks(response.data.books || []);
    } catch (err) {
      setError("Unable to fetch books");
    }
  };

  // FETCH STUDENT REQUESTS
  const fetchMyRequests = async () => {
    try {
      const response = await api.get("/library/requests/my");
      setMyRequests(response.data || []);
    } catch (err) {
      console.error("Unable to fetch student requests:", err);
    }
  };

  // FETCH BORROW RECORDS
  const fetchMyBorrowRecords = async () => {
    try {
      const response = await api.get("/library/borrow/my");
      setMyBorrowRecords(response.data || []);
    } catch (err) {
      console.error("Unable to fetch borrow records:", err);
    }
  };

  // FETCH PAGE DATA
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      await Promise.all([
        fetchBooks(),
        fetchMyRequests(),
        fetchMyBorrowRecords(),
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, category]);

  // REQUEST BOOK
  const requestBook = async (bookId) => {
    setMessage("");
    setError("");

    try {
      const response = await api.post("/library/requests", {
        bookId,
      });

      setMessage(
        response.data.message || "Book request submitted successfully.",
      );

      await Promise.all([
        fetchMyRequests(),
        fetchMyBorrowRecords(),
        fetchBooks(),
      ]);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to request book");
    }
  };

  // CHECK BOOK REQUEST STATUS
  const getBookRequestStatus = (bookId) => {
    const activeBorrow = myBorrowRecords.find(
      (record) =>
        record.status === "borrowed" &&
        (record.book?._id === bookId || record.book === bookId),
    );

    if (activeBorrow) {
      return "borrowed";
    }

    const activeRequest = myRequests.find(
      (request) =>
        (request.book?._id === bookId || request.book === bookId) &&
        ["pending", "approved"].includes(request.status),
    );

    if (activeRequest) {
      return activeRequest.status;
    }

    return null;
  };

  // DYNAMIC CATEGORY COUNT
  const categoryCount = [
    ...new Set(books.map((book) => book.category).filter(Boolean)),
  ].length;

  // DYNAMIC CATEGORY OPTIONS
  const categoryOptions = [
    { value: "", label: "All Categories" },
    ...[...new Set(books.map((book) => book.category).filter(Boolean))].map(
      (cat) => ({
        value: cat,
        label: cat,
      }),
    ),
  ];

  // STATISTICS
  const statistics = [
    {
      title: "Available Books",
      value: books.length,
      description: "Books ready to borrow",
      icon: <BookOpen size={22} />,
      color: "blue",
      bg: "bg-blue-50",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Categories",
      value: categoryCount,
      description: "Explore different subjects",
      icon: <Layers size={22} />,
      color: "purple",
      bg: "bg-purple-50",
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
    },
    {
      title: "My Requests",
      value: myRequests.length,
      description: "Your book request history",
      icon: <Bookmark size={22} />,
      color: "green",
      bg: "bg-green-50",
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },
  ];

  return (
    <div className="w-full space-y-6">
      {/* HERO BANNER */}
      <section className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-100 via-indigo-100 to-purple-200 shadow-sm">
        <div className="absolute inset-0">
          <img
            src={hero}
            alt="Library hero"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="relative z-10 min-h-[230px] px-6 py-7 sm:px-8 sm:py-8 lg:px-10">
          <div className="max-w-[650px]">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/70 px-4 py-2 text-sm font-semibold text-slate-700 backdrop-blur-sm">
              <BookOpen size={16} />
              Library Collection
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              Explore Our Library
            </h1>
          </div>

          {/* STATISTICS */}

          <div className="mt-6 grid max-w-[650px] grid-cols-1 gap-3 sm:grid-cols-3">
            {statistics.map((stat) => (
              <div
                key={stat.title}
                className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/80 px-4 py-3 shadow-sm backdrop-blur-md transition hover:-translate-y-1 hover:shadow-md"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor}`}
                >
                  {stat.icon}
                </div>

                <div className="min-w-0">
                  <p className="text-xl font-bold text-slate-900">
                    {stat.value}
                  </p>

                  <p className="text-xs font-medium text-slate-600">
                    {stat.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SEARCH & FILTER SECTION */}
      <section className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* SEARCH */}
        <div className="w-full flex-1">
          <Input
            size="large"
            allowClear
            prefix={<Search size={18} className="mr-2 text-slate-400" />}
            placeholder="Search by title, author or keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="!h-12 !rounded-xl !border-slate-200 !bg-white"
          />
        </div>

        {/* CATEGORY FILTER */}
        <div className="w-full lg:w-[260px]">
          <Select
            size="large"
            value={category}
            onChange={setCategory}
            options={categoryOptions}
            className="w-full"
            suffixIcon={
              <SlidersHorizontal size={16} className="text-slate-400" />
            }
          />
        </div>
      </section>

      {/* SUCCESS MESSAGE */}
      {message && (
        <Alert
          type="success"
          showIcon
          closable
          message={message}
          className="mb-5 !rounded-xl"
          onClose={() => setMessage("")}
        />
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <Alert
          type="error"
          showIcon
          closable
          message={error}
          className="mb-5 !rounded-xl"
          onClose={() => setError("")}
        />
      )}

      {/* AVAILABLE BOOKS SECTION */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:p-8">
        {/* HEADER */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Layers size={26} />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Available Books
              </h2>
            </div>
          </div>
        </div>

        {/* BOOK CONTENT */}
        {/* BOOK CONTENT */}

{loading ? (

  <div className="flex min-h-[300px] items-center justify-center">
    <Spin size="large" />
  </div>

) : books.length > 0 ? (

  <div
    className={
      viewMode === "grid"
        ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        : "flex flex-col gap-4"
    }
  >

    {books.map((book) => (
      <BookCard
        key={book._id}
        book={book}
        onRequest={requestBook}
        requestStatus={getBookRequestStatus(book._id)}
      />
    ))}

  </div>

) : (

  <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50">

    <Empty
      image={
        <BookOpen
          size={48}
          className="mx-auto text-slate-300"
        />
      }
      description={
        <div>
          <h3 className="font-semibold text-slate-800">
            No Books Found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Try another search or category.
          </p>
        </div>
      }
    />

  </div>

)}
      </section>
    </div>
  );
};

export default BrowseBooks;
