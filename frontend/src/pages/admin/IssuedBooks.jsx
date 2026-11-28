import { useEffect, useMemo, useState } from "react";
import { Select } from "antd";
import { Card, Statistic, Button } from "antd";
import {
  RotateCcw,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  CalendarDays,
  Search,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import api from "../../services/api";

const IssuedBooks = () => {
  const [records, setRecords] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [returningId, setReturningId] = useState(null);

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // FETCH RECORDS
  const fetchRecords = async () => {
    try {
      setError("");
      const response = await api.get("/library/borrow");
      setRecords(response.data);
    } catch {
      setError("Unable to load borrowing records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  // CONFIRM RETURN
  const confirmReturn = async (id) => {
    if (!window.confirm("Have you physically received this book?")) {
      return;
    }

    try {
      setReturningId(id);
      setError("");
      setSuccess("");

      await api.patch(`/library/borrow/${id}/return`);

      setSuccess("Book returned successfully.");
      await fetchRecords();
    } catch (err) {
      setError(err.response?.data?.message || "Return failed.");
    } finally {
      setReturningId(null);
    }
  };

  // CALCULATE STATUS
  const getStatus = (record) => {
    if (record.status === "returned") return "Returned";

    const today = new Date();
    const due = new Date(record.dueDate);

    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);

    if (due < today) return "Overdue";
    if (due.getTime() === today.getTime()) return "Due Today";

    return "Borrowed";
  };

  // DYNAMIC COUNTS
  const stats = useMemo(() => {
    return {
      borrowed: records.filter((record) => getStatus(record) === "Borrowed")
        .length,

      returned: records.filter((record) => getStatus(record) === "Returned")
        .length,

      overdue: records.filter((record) => getStatus(record) === "Overdue")
        .length,

      dueToday: records.filter((record) => getStatus(record) === "Due Today")
        .length,
    };
  }, [records]);

  // SEARCH + FILTER
  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const status = getStatus(record);

      const studentName = record.student?.name || "";
      const bookTitle = record.book?.title || "";

      const searchMatch =
        studentName.toLowerCase().includes(search.toLowerCase()) ||
        bookTitle.toLowerCase().includes(search.toLowerCase());

      const statusMatch = filterStatus === "All" || status === filterStatus;

      return searchMatch && statusMatch;
    });
  }, [records, search, filterStatus]);

  // PAGINATION
  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));

  const paginatedRecords = filteredRecords.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterStatus]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // DATE FORMAT
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // STATUS STYLES
  const badgeClass = {
    Returned: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    Overdue: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
    "Due Today": "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
    Borrowed: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200",
  };

  // STAT CARD
  const StatCard = ({ title, value, description, icon: Icon, iconStyle }) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${iconStyle}`}>
          <Icon size={22} />
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">{description}</p>
    </div>
  );

  return (
    <div className="space-y-7">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Issued Books
          </h1>
        </div>
      </div>

      {/* ALERTS */}
      {error && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span>{error}</span>

          <button onClick={() => setError("")} className="font-semibold">
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <span>{success}</span>

          <button onClick={() => setSuccess("")} className="font-semibold">
            ×
          </button>
        </div>
      )}

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Borrowed"
          value={stats.borrowed}
          icon={BookOpen}
          iconStyle="bg-indigo-50 text-indigo-600"
        />

        <StatCard
          title="Returned"
          value={stats.returned}
          icon={CheckCircle2}
          iconStyle="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title="Overdue"
          value={stats.overdue}
          icon={AlertTriangle}
          iconStyle="bg-rose-50 text-rose-600"
        />

        <StatCard
          title="Due Today"
          value={stats.dueToday}
          icon={CalendarDays}
          iconStyle="bg-amber-50 text-amber-600"
        />
      </div>

      {/* TABLE CARD */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* TABLE HEADER */}
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Borrowing Records
              </h2>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              {/* SEARCH */}
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  placeholder="Search student or book..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50 sm:w-64"
                />
              </div>

              {/* STATUS FILTER */}
              <Select
                value={filterStatus}
                onChange={(value) => setFilterStatus(value)}
                options={[
                  { label: "All Statuses", value: "All" },
                  { label: "Borrowed", value: "Borrowed" },
                  { label: "Returned", value: "Returned" },
                  { label: "Overdue", value: "Overdue" },
                  { label: "Due Today", value: "Due Today" },
                ]}
                size="large"
                className="w-44"
              />
            </div>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead>
              <tr className="border-b border-blue-600 bg-blue-600">
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-white">
                  Student
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-white">
                  Book
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-white">
                  Issue Date
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-white">
                  Due Date
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-white">
                  Status
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-white">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {/* LOADING */}
              {loading && (
                <tr>
                  <td colSpan="6" className="py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <Loader2
                        size={28}
                        className="animate-spin text-indigo-600"
                      />

                      <p className="text-sm text-slate-500">
                        Loading borrowing records...
                      </p>
                    </div>
                  </td>
                </tr>
              )}

              {/* RECORDS */}
              {!loading &&
                paginatedRecords.map((record) => {
                  const status = getStatus(record);

                  return (
                    <tr
                      key={record._id}
                      className="transition hover:bg-slate-50/70"
                    >
                      {/* STUDENT */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                            {(record.student?.name || "U")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <p className="font-semibold text-slate-800">
                              {record.student?.name || "Unknown Student"}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              Student
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* BOOK */}
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-slate-800">
                            {record.book?.title || "Unknown Book"}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Library Book
                          </p>
                        </div>
                      </td>

                      {/* ISSUE DATE */}
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {formatDate(record.issueDate)}
                      </td>

                      {/* DUE DATE */}
                      <td className="px-6 py-4">
                        <div
                          className={`text-sm font-medium ${
                            status === "Overdue"
                              ? "text-rose-600"
                              : status === "Due Today"
                                ? "text-amber-600"
                                : "text-slate-600"
                          }`}
                        >
                          {formatDate(record.dueDate)}
                        </div>

                        {status === "Overdue" && (
                          <p className="mt-1 text-xs text-rose-500">
                            Past due date
                          </p>
                        )}
                      </td>

                      {/* STATUS */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold ${badgeClass[status]}`}
                        >
                          {status}
                        </span>
                      </td>

                      {/* ACTION */}
                      <td className="px-6 py-4">
                        {record.status === "borrowed" ? (
                          <Button
                            type="primary"
                            onClick={() => confirmReturn(record._id)}
                            loading={returningId === record._id}
                            icon={<RotateCcw size={16} />}
                            className="!border-0 !shadow-none"
                            style={{
                              backgroundColor: "#ecfdf5",
                              color: "#047857",
                              height: 42,
                              borderRadius: 12,
                              fontWeight: 600,
                            }}
                          >
                            Return Book
                          </Button>
                        ) : (
                          <div className="inline-flex items-center gap-2 text-sm font-medium text-emerald-600">
                            <CheckCircle2 size={16} />
                            Completed
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}

              {/* EMPTY */}
              {!loading && filteredRecords.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-16">
                    <div className="flex flex-col items-center justify-center text-center">
                      <div className="rounded-2xl bg-slate-100 p-4 text-slate-400">
                        <BookOpen size={28} />
                      </div>

                      <h3 className="mt-4 font-semibold text-slate-800">
                        No records found
                      </h3>

                      <p className="mt-2 text-sm text-slate-500">
                        Try changing your search or filter.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default IssuedBooks;
