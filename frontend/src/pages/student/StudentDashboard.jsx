import { useCallback, useEffect, useState } from "react";
import { Card, Pagination } from "antd";

import {
  BookOpen,
  BookCheck,
  Clock,
  AlertTriangle,
  CalendarDays,
  GraduationCap,
} from "lucide-react";

import api from "../../services/api";
import StatCard from "../../components/StatCard";

import dashbanner from "../../assets/dashbanner.png";

const statusStyles = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-indigo-100 text-indigo-700",
  rejected: "bg-rose-100 text-rose-700",
  issued: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-slate-100 text-slate-600",
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [statusFilter, setStatusFilter] = useState("all");

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/library/dashboard/student");

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Dashboard data was not returned.",
        );
      }

      setData(response.data);
    } catch (err) {
      console.error("Student dashboard error:", err);
      console.error("Backend response:", err.response?.data);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load dashboard.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const requests = data?.myRequests || [];

  const filteredRequests = requests.filter((request) => {
    if (statusFilter === "all") return true;

    return request.status?.toLowerCase() === statusFilter;
  });

  const paginatedRequests = filteredRequests.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-100 bg-rose-50 p-5 text-rose-600">
        <p className="font-medium">{error}</p>

        <button
          type="button"
          onClick={fetchDashboard}
          className="mt-3 font-semibold underline"
        >
          Try Again
        </button>
      </div>
    );
  }

  const stats = data?.statistics || {};
  const student = data?.student || {};
  const upcomingReturns = data?.upcomingReturns || [];

  const cards = [
    {
      title: "Borrowed Books",
      value: stats.borrowedBooks ?? 0,
      icon: BookOpen,
      color: "indigo",
    },
    {
      title: "Returned Books",
      value: stats.returnedBooks ?? 0,
      icon: BookCheck,
      color: "green",
    },
    {
      title: "Pending Requests",
      value: stats.pendingRequests ?? 0,
      icon: Clock,
      color: "orange",
    },
    {
      title: "Overdue Books",
      value: stats.overdueBooks ?? 0,
      icon: AlertTriangle,
      color: "red",
    },
  ];

  return (
    <div className="space-y-5">
      {/* STUDENT INFORMATION */}

      <div
        className="relative mb-6 min-h-[220px] w-full overflow-hidden rounded-2xl bg-cover bg-center bg-no-repeat p-5 sm:p-8"
        style={{
          backgroundImage: `url(${dashbanner})`,
        }}
      >
        {/* Background Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-950/40 via-blue-900/10 to-transparent" />

        {/* Student Info Card */}
        <Card
          className="student-info-card relative z-10 !w-full !max-w-[380px] !rounded-2xl !border-blue-600 !shadow-xl"
          style={{
            background: "#2563eb",
            color: "#ffffff",
          }}
          styles={{
            body: {
              padding: "20px",
              background: "#2563eb",
              borderRadius: "16px",
            },
          }}
        >
          {/* Student Header */}
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-400 text-white">
              <GraduationCap size={28} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-white">
                Welcome, {student.name || "Student"}
              </h2>

              <p className="text-sm text-blue-100">
                {student.department || "Student Department"}
              </p>
            </div>
          </div>

          {/* Student Details */}
          <div className="mt-4 grid grid-cols-2 gap-4 border-t border-white/20 pt-4">
            <div>
              <p className="text-xs font-medium text-blue-100">Student ID</p>

              <p className="mt-1 font-bold text-white">
                {student.studentId || "Not assigned"}
              </p>
            </div>

            <div className="border-l border-white/20 pl-4">
              <p className="text-xs font-medium text-blue-100">Email Address</p>

              <p className="mt-1 break-all text-sm font-semibold text-white">
                {student.email || "—"}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* STATISTICS */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </div>

      {/* MY BOOK REQUESTS + UPCOMING RETURNS */}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]">
        {/* MY BOOK REQUESTS */}

        <Card
          className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm"
          styles={{
            body: {
              padding: 0,
            },
          }}
        >
          {/* REQUEST HEADER */}

          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                My Book Requests
              </h2>
            </div>

            {/* STATUS DROPDOWN */}

            <div className="flex items-center gap-3">
              <select
                id="requestStatus"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="all">All Status</option>
                <option value="rejected">Rejected</option>
                <option value="cancelled">Cancelled</option>
                <option value="issued">Issued</option>
              </select>
            </div>
          </div>

          {/* REQUEST TABLE */}

          <div className="w-full overflow-hidden px-3 py-3 sm:px-4">
            <table className="w-full table-fixed text-left">
              <thead>
                <tr className="border-b border-blue-700 bg-blue-600 text-xs uppercase font-semibold text-white">
                  <th className="w-[23%] px-2 py-2.5 sm:px-3">Book</th>

                  <th className="w-[15%] px-2 py-2.5 sm:px-3">Author</th>

                  <th className="w-[18%] px-2 py-2.5 sm:px-3">Request Date</th>

                  <th className="w-[16%] px-2 py-2.5 sm:px-3">Status</th>

                  <th className="w-[28%] px-2 py-2.5 sm:px-3">Admin Note</th>
                </tr>
              </thead>

              <tbody>
                {/* PAGINATED DATA */}

                {paginatedRequests.map((request) => (
                  <tr
                    key={request._id}
                    className="border-b border-slate-100 text-xs sm:text-sm transition hover:bg-slate-50/70"
                  >
                    {/* BOOK */}

                    <td className="break-words px-2 py-4 font-semibold text-slate-900 sm:px-3">
                      {request.book?.title || "Book unavailable"}
                    </td>

                    {/* AUTHOR */}

                    <td className="break-words px-2 py-4 text-slate-500 sm:px-3">
                      {request.book?.author || "—"}
                    </td>

                    {/* REQUEST DATE */}

                    <td className="break-words px-2 py-4 text-slate-500 sm:px-3">
                      {formatDate(request.createdAt)}
                    </td>

                    {/* STATUS */}

                    <td className="px-2 py-4 sm:px-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-[10px] sm:text-xs font-bold capitalize ${
                          statusStyles[request.status] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {request.status || "unknown"}
                      </span>
                    </td>

                    {/* ADMIN NOTE */}

                    <td className="break-words px-2 py-4 text-slate-500 sm:px-3">
                      {request.adminNote || "Waiting for review"}
                    </td>
                  </tr>
                ))}

                {/* EMPTY STATE */}

                {filteredRequests.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-8 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-500">
                          <BookOpen size={24} />
                        </div>

                        <p className="font-medium text-slate-700">
                          No requests found
                        </p>

                        <p className="text-sm text-slate-400">
                          No books match the selected status.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* ANT DESIGN PAGINATION */}

            {filteredRequests.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                {/* PAGE INFO */}

                <span className="text-xs sm:text-sm text-slate-600">
                  Page {currentPage} of{" "}
                  {Math.ceil(filteredRequests.length / pageSize)}
                </span>

                {/* PAGINATION */}

                <Pagination
                  current={currentPage}
                  pageSize={pageSize}
                  total={filteredRequests.length}
                  onChange={(page) => setCurrentPage(page)}
                  showSizeChanger={false}
                  showTotal={() => null}
                  simple
                  size="small"
                />
              </div>
            )}
          </div>
        </Card>

        {/* UPCOMING RETURNS */}

        <Card
          className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm"
          styles={{
            body: {
              padding: 0,
            },
          }}
        >
          {/* RETURNS HEADER */}

          <div className="flex items-center gap-3 border-b border-slate-100 p-4">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <CalendarDays size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Upcoming Returns
              </h2>
            </div>
          </div>

          {/* RETURNS TABLE */}

          <div className="w-full overflow-hidden px-3 py-3 sm:px-4">
            <table className="w-full table-fixed text-left">
              <thead>
                <tr className="border-b border-blue-700 bg-blue-600 text-xs uppercase font-semibold text-white">
                  <th className="w-[28%] px-2 py-3">Book</th>

                  <th className="w-[24%] px-2 py-3">Author</th>

                  <th className="w-[24%] px-2 py-3">Issue Date</th>

                  <th className="w-[24%] px-2 py-3">Due Date</th>
                </tr>
              </thead>

              <tbody>
                {upcomingReturns.map((record) => (
                  <tr
                    key={record._id}
                    className="border-b border-slate-100 text-xs sm:text-sm transition hover:bg-slate-50/70"
                  >
                    <td className="break-words px-2 py-4 font-semibold text-slate-900">
                      {record.book?.title || "—"}
                    </td>

                    <td className="break-words px-2 py-4 text-slate-500">
                      {record.book?.author || "—"}
                    </td>

                    <td className="break-words px-2 py-4 text-slate-600">
                      {formatDate(record.issueDate)}
                    </td>

                    <td className="break-words px-2 py-4 font-semibold text-indigo-600">
                      {formatDate(record.dueDate)}
                    </td>
                  </tr>
                ))}

                {/* EMPTY STATE */}

                {upcomingReturns.length === 0 && (
                  <tr>
                    <td colSpan="4" className="p-8 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-500">
                          <CalendarDays size={24} />
                        </div>

                        <p className="font-medium text-slate-700">
                          No upcoming returns
                        </p>

                        <p className="text-sm text-slate-400">
                          You have no active borrowed books.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default StudentDashboard;
