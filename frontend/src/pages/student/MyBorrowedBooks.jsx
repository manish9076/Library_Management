
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  UserRound,
  Layers3,
  Clock,
  Search,
  Filter,
  CircleCheck,
} from "lucide-react";

import { Card, Input, Select, Tag, Progress, Empty, Spin, Alert } from "antd";
import api from "../../services/api";
import bookBanner from "../../assets/reques-banner.png";

const { Option } = Select;

const MyBorrowedBooks = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  // =====================================
  // FETCH STUDENT BORROWED BOOKS
  // =====================================
  const fetchRecords = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/library/borrow/my");

      const borrowedRecords = Array.isArray(response.data)
        ? response.data.filter((record) => record.status === "borrowed")
        : [];

      setRecords(borrowedRecords);
    } catch (err) {
      console.error("Fetch borrowed books error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load borrowed books."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchRecords();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [fetchRecords]);

  // =====================================
  // BOOK STATUS
  // =====================================
  const getStatus = (record) => {
    const today = new Date();
    const due = new Date(record.dueDate);

    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);

    const diffTime = due.getTime() - today.getTime();
    const remainingDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (remainingDays < 0) {
      return {
        label: "Overdue",
        type: "overdue",
        remainingDays,
      };
    }

    if (remainingDays === 0) {
      return {
        label: "Due Today",
        type: "today",
        remainingDays,
      };
    }

    if (remainingDays <= 3) {
      return {
        label: "Due Soon",
        type: "soon",
        remainingDays,
      };
    }

    return {
      label: "Currently Borrowed",
      type: "borrowed",
      remainingDays,
    };
  };

  // =====================================
  // FILTER & SEARCH
  // =====================================
  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const title = record.book?.title || "";
      const author = record.book?.author || "";

      const searchMatch =
        title.toLowerCase().includes(search.toLowerCase()) ||
        author.toLowerCase().includes(search.toLowerCase());

      const status = getStatus(record);

      let statusMatch = true;

      if (filterStatus === "borrowed") {
        statusMatch = status.type === "borrowed";
      } else if (filterStatus === "soon") {
        statusMatch = status.type === "soon";
      } else if (filterStatus === "today") {
        statusMatch = status.type === "today";
      } else if (filterStatus === "overdue") {
        statusMatch = status.type === "overdue";
      }

      return searchMatch && statusMatch;
    });
  }, [records, search, filterStatus]);

  // =====================================
  // BORROWING PROGRESS
  // =====================================
  const getProgress = (record) => {
    const issueDate = new Date(record.issueDate);
    const dueDate = new Date(record.dueDate);
    const today = new Date();

    const totalDays =
      (dueDate.getTime() - issueDate.getTime()) /
      (1000 * 60 * 60 * 24);

    const elapsedDays =
      (today.getTime() - issueDate.getTime()) /
      (1000 * 60 * 60 * 24);

    if (totalDays <= 0) return 100;

    return Math.min(
      100,
      Math.max(0, Math.round((elapsedDays / totalDays) * 100))
    );
  };

  // =====================================
  // STATUS STYLES
  // =====================================
  const getStatusTag = (status) => {
    const styles = {
      borrowed: {
        color: "green",
        text: "Currently Borrowed",
      },
      soon: {
        color: "orange",
        text: "Due Soon",
      },
      today: {
        color: "gold",
        text: "Due Today",
      },
      overdue: {
        color: "red",
        text: "Overdue",
      },
    };

    const style = styles[status.type];

    return (
      <Tag
        color={style.color}
        className="rounded-full px-3 py-1 text-xs font-semibold"
      >
        {style.text}
      </Tag>
    );
  };

  // =====================================
  // MAIN UI
  // =====================================
  return (
    <div className="space-y-6">

      {/* ================================
          BANNER
      ================================= */}
      <div
        className="relative mb-6 flex min-h-[170px] overflow-hidden rounded-2xl bg-cover bg-center shadow-sm"
        style={{
          backgroundImage: `url(${bookBanner})`,
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-950/80 via-indigo-900/50 to-transparent" />

        <div className="relative z-10 flex items-center gap-4 px-8 py-7">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md">
            <BookOpen size={34} className="text-white" />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-white">
              Borrowed Books
            </h1>
          </div>
        </div>
      </div>

      {/* ================================
          ERROR
      ================================= */}
      {error && (
        <Alert
          message={error}
          type="error"
          showIcon
          closable
        />
      )}

      {/* ================================
          BOOKS SECTION
      ================================= */}
      <Card
        className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm"
        styles={{
          body: {
            padding: 0,
          },
        }}
      >

        {/* SECTION HEADER */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <BookOpen size={25} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Borrowed Books
              </h2>
            </div>
          </div>

          {/* SEARCH + FILTER */}
          <div className="flex flex-col gap-3 sm:flex-row">

            <Input
              size="large"
              prefix={
                <Search
                  size={18}
                  className="text-slate-400"
                />
              }
              placeholder="Search by book title or author..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl sm:w-[340px]"
            />

            <Select
              size="large"
              value={filterStatus}
              onChange={setFilterStatus}
              prefix={<Filter size={16} />}
              className="w-full sm:w-[190px]"
            >
              <Option value="all">All Books</Option>
              <Option value="borrowed">Currently Borrowed</Option>
              <Option value="soon">Due Soon</Option>
              <Option value="today">Due Today</Option>
              <Option value="overdue">Overdue</Option>
            </Select>

          </div>
        </div>

        {/* ================================
            BOOK CARDS
        ================================= */}
        <div className="bg-slate-50/50 p-5">

          {loading ? (
            <div className="flex min-h-[250px] items-center justify-center">
              <Spin size="large" />
            </div>
          ) : filteredRecords.length > 0 ? (

            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-2">

              {filteredRecords.map((record) => {
                const status = getStatus(record);
                const progress = getProgress(record);

                return (
                  <Card
                    key={record._id}
                    className="rounded-2xl border border-slate-200 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                    styles={{
                      body: {
                        padding: 20,
                      },
                    }}
                  >

                    {/* BOOK INFORMATION */}
                    <div className="flex flex-col gap-4 sm:flex-row">

                      {/* BOOK COVER */}
                      <div className="h-[180px] w-full shrink-0 overflow-hidden rounded-xl bg-indigo-50 sm:h-[180px] sm:w-[140px]">
                        {record.book?.coverImage ? (
                          <img
                            src={record.book.coverImage}
                            alt={record.book.title || "Book cover"}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-indigo-400">
                            <BookOpen size={50} />
                          </div>
                        )}
                      </div>

                      {/* DETAILS */}
                      <div className="min-w-0 flex-1">

                        <div className="flex flex-wrap items-start justify-between gap-3">

                          <div>
                            <h3 className="text-lg font-bold text-slate-900">
                              {record.book?.title || "Book unavailable"}
                            </h3>

                            <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                              <UserRound size={16} />
                              {record.book?.author || "Unknown author"}
                            </p>

                            <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                              <Layers3 size={16} />
                              {record.book?.category || "Uncategorized"}
                            </p>
                          </div>

                          {/* REMAINING DAYS */}
                          <div
                            className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                              status.type === "overdue"
                                ? "bg-red-50 text-red-600"
                                : status.type === "soon" ||
                                  status.type === "today"
                                ? "bg-orange-50 text-orange-600"
                                : "bg-blue-50 text-blue-700"
                            }`}
                          >
                            <CalendarDays
                              size={14}
                              className="mr-1 inline"
                            />

                            {status.type === "overdue"
                              ? `${Math.abs(status.remainingDays)} days overdue`
                              : status.remainingDays === 0
                              ? "Due today"
                              : `${status.remainingDays} days left`}
                          </div>
                        </div>

                        {/* STATUS */}
                        <div className="mt-4">
                          {getStatusTag(status)}
                        </div>
                      </div>
                    </div>

                    {/* DATE DETAILS */}
                    <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">

                      {/* ISSUE DATE */}
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <CalendarDays size={18} />
                        </div>

                        <div>
                          <p className="text-xs text-slate-500">
                            Issue Date
                          </p>

                          <p className="mt-1 font-semibold text-slate-900">
                            {new Date(
                              record.issueDate
                            ).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                      </div>

                      {/* DUE DATE */}
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                          <CalendarDays size={18} />
                        </div>

                        <div>
                          <p className="text-xs text-slate-500">
                            Due Date
                          </p>

                          <p
                            className={`mt-1 font-semibold ${
                              status.type === "overdue"
                                ? "text-red-600"
                                : "text-indigo-600"
                            }`}
                          >
                            {new Date(
                              record.dueDate
                            ).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* BORROWING PROGRESS */}
                    <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/70 p-4">

                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                          <BookOpen size={16} className="text-blue-600" />
                          Borrowing Period
                        </div>

                        <span className="text-xs font-medium text-slate-500">
                          {Math.max(
                            0,
                            Math.ceil(
                              (new Date(record.dueDate).getTime() -
                                new Date(record.issueDate).getTime()) /
                                (1000 * 60 * 60 * 24)
                            )
                          )}{" "}
                          days
                        </span>
                      </div>

                      <Progress
                        percent={progress}
                        showInfo={false}
                        strokeColor={
                          status.type === "overdue"
                            ? "#ef4444"
                            : status.type === "soon" ||
                              status.type === "today"
                            ? "#f59e0b"
                            : "#2563eb"
                        }
                        trailColor="#dbeafe"
                        strokeWidth={10}
                      />

                      <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                        <span>
                          <Clock size={13} className="mr-1 inline" />
                          Borrowed
                        </span>

                        <span>
                          {progress}% completed
                        </span>
                      </div>
                    </div>

                  </Card>
                );
              })}

            </div>

          ) : (

            /* EMPTY STATE */
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">

              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-400">
                <BookOpen size={35} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-800">
                {search || filterStatus !== "all"
                  ? "No books found"
                  : "No Borrowed Books"}
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-500">
                {search || filterStatus !== "all"
                  ? "Try changing your search or filter to find your borrowed books."
                  : "Your borrowed books will appear here after the admin issues them."}
              </p>

              {(search || filterStatus !== "all") && (
                <button
                  onClick={() => {
                    setSearch("");
                    setFilterStatus("all");
                  }}
                  className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  Clear Filters
                </button>
              )}

            </div>
          )}
        </div>

      </Card>
    </div>
  );
};

export default MyBorrowedBooks;
