import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Input,
  Modal,
  Pagination,
  Select,
  Table,
  Tag,
  message,
} from "antd";

import {
  BookOpen,
  Clock,
  Coins,
  CheckCircle,
  Users,
  Search,
  PlusCircle,
  Check,
  History,
  AlertTriangle,
  Wallet,
} from "lucide-react";

import overdueBanner from "../../assets/Overdue-banner.png";

import api from "../../services/api";

const FINE_PER_DAY = 10;

const OverdueBooks = () => {
  const [records, setRecords] = useState([]);
  const [penalties, setPenalties] = useState([]);
  const [summary, setSummary] = useState({});
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("overdue");
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [penaltyAmount, setPenaltyAmount] = useState(0);
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [loading, setLoading] = useState(false);

  // =========================================
  // FETCH OVERDUE RECORDS
  // =========================================
  const fetchOverdueRecords = async () => {
    try {
      const response = await api.get("/library/borrow/overdue");

      const data = response.data;

      setRecords(
        Array.isArray(data) ? data : data.records || data.borrowRecords || [],
      );

      setError("");
    } catch (error) {
      console.error("Overdue records error:", error);

      setError("Unable to load overdue records.");
    }
  };

  // =========================================
  // FETCH PENALTIES
  // =========================================
  const fetchPenalties = async () => {
    try {
      const response = await api.get("/penalties");

      setPenalties(response.data.penalties || []);
    } catch (error) {
      console.error("Penalty fetch error:", error);
    }
  };

  // =========================================
  // FETCH SUMMARY
  // =========================================
  const fetchSummary = async () => {
    try {
      const response = await api.get("/penalties/summary");

      setSummary(response.data.summary || {});
    } catch (error) {
      console.error("Penalty summary error:", error);
    }
  };

  // =========================================
  // INITIAL FETCH
  // =========================================
  const fetchData = async () => {
    setLoading(true);

    await Promise.all([
      fetchOverdueRecords(),
      fetchPenalties(),
      fetchSummary(),
    ]);

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // =========================================
  // DAYS OVERDUE
  // =========================================
  const getDaysOverdue = (record) => {
    if (!record?.dueDate) return 0;

    const today = new Date();
    const dueDate = new Date(record.dueDate);

    const todayDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );

    const dueDateOnly = new Date(
      dueDate.getFullYear(),
      dueDate.getMonth(),
      dueDate.getDate(),
    );

    return Math.max(0, Math.floor((todayDate - dueDateOnly) / 86400000));
  };

  // =========================================
  // FIND EXISTING PENALTY
  // =========================================
  const getPenaltyForRecord = (record) => {
    return penalties.find(
      (penalty) =>
        penalty.borrowRecord?._id === record._id ||
        penalty.borrowRecord === record._id,
    );
  };

  // =========================================
  // CLASS / COURSE LABEL
  // =========================================
  const getStudentAcademicInfo = (student) => {
    if (!student) return "Student";

    if (student.className) {
      return `Class ${student.className}${
        student.section ? ` - Section ${student.section}` : ""
      }`;
    }

    const course = student.course || student.department || "";

    if (course && student.semester) {
      return `${course} - Sem ${student.semester}`;
    }

    return course || "Student";
  };

  // =========================================
  // OPEN ASSIGN PENALTY MODAL
  // =========================================
  const handleOpenPenalty = (record) => {
    const days = getDaysOverdue(record);

    setSelectedRecord(record);
    setPenaltyAmount(days * FINE_PER_DAY);
    setRemarks("");
    setModalOpen(true);
  };

  // =========================================
  // ASSIGN PENALTY
  // =========================================
  const handleAssignPenalty = async () => {
    if (!selectedRecord) return;

    if (!penaltyAmount || Number(penaltyAmount) <= 0) {
      message.error("Please enter a valid penalty amount.");
      return;
    }

    setSubmitting(true);

    try {
      await api.post("/penalties", {
        borrowRecordId: selectedRecord._id,
        amount: Number(penaltyAmount),
        remarks,
      });

      message.success("Penalty assigned successfully.");

      setModalOpen(false);
      setSelectedRecord(null);

      await fetchData();
    } catch (error) {
      message.error(
        error.response?.data?.message || "Unable to assign penalty.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // =========================================
  // MARK PENALTY AS PAID
  // =========================================
  const handleMarkPaid = (penalty) => {
    Modal.confirm({
      title: "Confirm Penalty Payment",
      content: `Confirm that ₹${penalty.amount} has been received?`,
      okText: "Confirm Payment",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await api.patch(`/penalties/${penalty._id}/pay`, {
            paymentMethod: "cash",
            remarks: "Payment confirmed by administrator",
          });

          message.success("Penalty marked as paid.");

          await fetchData();
        } catch (error) {
          message.error(
            error.response?.data?.message || "Unable to confirm payment.",
          );
        }
      },
    });
  };

  // =========================================
  // FILTER OVERDUE RECORDS
  // =========================================
  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const student = record.student || {};
      const book = record.book || {};

      const searchText = search.toLowerCase();

      const matchesSearch =
        student.name?.toLowerCase().includes(searchText) ||
        student.studentId?.toLowerCase().includes(searchText) ||
        book.title?.toLowerCase().includes(searchText);

      const academicInfo = getStudentAcademicInfo(student);

      const matchesClass =
        classFilter === "all" || academicInfo === classFilter;

      const existingPenalty = getPenaltyForRecord(record);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "pending" && existingPenalty?.status === "pending") ||
        (statusFilter === "paid" && existingPenalty?.status === "paid") ||
        (statusFilter === "noPenalty" && !existingPenalty);

      return (
        matchesSearch &&
        matchesClass &&
        matchesStatus &&
        getDaysOverdue(record) > 0
      );
    });
  }, [records, penalties, search, classFilter, statusFilter]);

  // =========================================
  // FILTER PENALTY RECORDS
  // =========================================
  const filteredPenalties = useMemo(() => {
    return penalties.filter((penalty) => {
      const student = penalty.student || {};
      const book = penalty.book || {};

      const searchText = search.toLowerCase();

      const matchesSearch =
        student.name?.toLowerCase().includes(searchText) ||
        student.studentId?.toLowerCase().includes(searchText) ||
        book.title?.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" || penalty.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [penalties, search, statusFilter]);

  // =========================================
  // CLASS FILTER OPTIONS
  // =========================================
  const classOptions = useMemo(() => {
    const uniqueValues = [
      ...new Set(
        records.map((record) => getStudentAcademicInfo(record.student)),
      ),
    ];

    return [
      { value: "all", label: "All Classes/Courses" },
      ...uniqueValues.map((value) => ({
        value,
        label: value,
      })),
    ];
  }, [records]);

  // =========================================
  // PAGINATION
  // =========================================
  const currentData =
    activeTab === "overdue" ? filteredRecords : filteredPenalties;

  const paginatedData = currentData.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  useEffect(() => {
    setPage(1);
  }, [search, classFilter, statusFilter, activeTab]);

  // =========================================
  // TABLE COLUMNS
  // =========================================
  const overdueColumns = [
    {
      title: "#",
      width: 55,
      render: (_, __, index) => (page - 1) * pageSize + index + 1,
    },
    {
      title: "Student",
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
            {record.student?.name?.charAt(0)?.toUpperCase() || "S"}
          </div>

          <div>
            <p className="font-semibold text-slate-900">
              {record.student?.name || "Unknown Student"}
            </p>

            <p className="text-xs text-slate-500">
              {getStudentAcademicInfo(record.student)}
            </p>
          </div>
        </div>
      ),
    },
    {
      title: "Student ID",
      dataIndex: ["student", "studentId"],
    },
    {
      title: "Book",
      render: (_, record) => (
        <div className="font-medium text-white-800">
          {record.book?.title || "Unknown Book"}
        </div>
      ),
    },
    {
      title: "Due Date",
      render: (_, record) =>
        record.dueDate ? new Date(record.dueDate).toLocaleDateString() : "-",
    },
    {
      title: "Days Overdue",
      render: (_, record) => (
        <Tag color="red">{getDaysOverdue(record)} days</Tag>
      ),
    },
    {
      title: "Penalty (₹)",
      render: (_, record) => {
        const penalty = getPenaltyForRecord(record);

        return penalty ? `₹ ${penalty.amount}` : "—";
      },
    },
    {
      title: "Status",
      render: (_, record) => {
        const penalty = getPenaltyForRecord(record);

        if (!penalty) {
          return <Tag color="default">Not Assigned</Tag>;
        }

        return penalty.status === "paid" ? (
          <Tag color="success">Paid</Tag>
        ) : (
          <Tag color="warning">Pending</Tag>
        );
      },
    },
    {
      title: "Actions",
      render: (_, record) => {
        const penalty = getPenaltyForRecord(record);

        if (penalty?.status === "paid") {
          return (
            <Tag color="success">
              <Check size={12} className="mr-1 inline" />
              Paid
            </Tag>
          );
        }

        if (penalty?.status === "pending") {
          return (
            <Button size="small" danger onClick={() => handleMarkPaid(penalty)}>
              Mark as Paid
            </Button>
          );
        }

        return (
          <Button
            type="primary"
            ghost
            size="small"
            icon={<PlusCircle size={14} />}
            onClick={() => handleOpenPenalty(record)}
          >
            Add Penalty
          </Button>
        );
      },
    },
  ];

  const penaltyColumns = [
    {
      title: "#",
      width: 55,
      render: (_, __, index) => (page - 1) * pageSize + index + 1,
    },
    {
      title: "Student",
      render: (_, record) => (
        <div>
          <p className="font-semibold text-slate-900">
            {record.student?.name || "Unknown Student"}
          </p>

          <p className="text-xs text-slate-500">
            {getStudentAcademicInfo(record.student)}
          </p>
        </div>
      ),
    },
    {
      title: "Student ID",
      render: (_, record) => record.student?.studentId || "-",
    },
    {
      title: "Book",
      render: (_, record) => record.book?.title || "-",
    },
    {
      title: "Days Overdue",
      dataIndex: "daysOverdue",
      render: (days) => <Tag color="red">{days} days</Tag>,
    },
    {
      title: "Penalty",
      dataIndex: "amount",
      render: (amount) => <span className="font-semibold">₹ {amount}</span>,
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (status) =>
        status === "paid" ? (
          <Tag color="success">Paid</Tag>
        ) : (
          <Tag color="error">Unpaid</Tag>
        ),
    },
    {
      title: "Payment",
      render: (_, record) =>
        record.status === "pending" ? (
          <Button
            size="small"
            type="primary"
            ghost
            onClick={() => handleMarkPaid(record)}
          >
            Mark as Paid
          </Button>
        ) : (
          <Tag color="success">Completed</Tag>
        ),
    },
  ];

  // =========================================
  // MAIN UI
  // =========================================
  return (
    <div className="space-y-6 pb-6">
      {/* BANNER */}
      <div
        className="relative overflow-hidden rounded-2xl bg-cover bg-center bg-no-repeat px-6 py-8 text-white shadow-lg sm:px-10"
        style={{
          backgroundImage: `url(${overdueBanner})`,
        }}
      >
        {/* Overlay for readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 via-blue-800/60 to-transparent" />

        <div className="relative z-10">
          <h1 className="text-2xl font-bold sm:text-3xl">
            Overdue Books & Penalties
          </h1>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* OVERDUE BOOKS */}
        <Card
          bordered={false}
          className="!rounded-2xl !bg-gradient-to-r shadow-sm"
        >
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-rose-100 p-4 text-rose-600">
              <BookOpen size={27} />
            </div>

            <div>
              <p className="text-sm font-bold text-slate-700">Overdue Books</p>

              <h2 className="text-2xl font-bold text-slate-900">
                {records.filter((record) => getDaysOverdue(record) > 0).length}
              </h2>
            </div>
          </div>
        </Card>

        {/* PENDING PENALTY */}
        <Card
          bordered={false}
          className="!rounded-2xl !bg-gradient-to-r shadow-sm"
        >
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-amber-100 p-4 text-amber-600">
              <Coins size={27} />
            </div>

            <div>
              <p className="text-sm font-bold text-black-700">
                Pending Penalty
              </p>

              <h2 className="text-2xl font-bold text-slate-900">
                ₹ {summary.pendingAmount || 0}
              </h2>
            </div>
          </div>
        </Card>

        {/* PAID PENALTY */}
        <Card
          bordered={false}
          className="!rounded-2xl !bg-gradient-to-r shadow-sm"
        >
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-emerald-100 p-4 text-emerald-600">
              <CheckCircle size={27} />
            </div>

            <div>
              <p className="text-sm font-semibold text-black-700">
                Paid Penalty
              </p>

              <h2 className="text-2xl font-bold text-slate-900">
                ₹ {summary.paidAmount || 0}
              </h2>
            </div>
          </div>
        </Card>

        {/* STUDENTS BLOCKED */}
        <Card
          bordered={false}
          className="!rounded-2xl !bg-gradient-to-r !from-blue-50 !to-indigo-50 shadow-sm"
        >
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-100 p-4 text-blue-600">
              <Users size={27} />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-700">
                Students Blocked
              </p>

              <h2 className="text-2xl font-bold text-slate-900">
                {summary.blockedStudents || 0}
              </h2>
            </div>
          </div>
        </Card>
      </div>

      {/* TABS */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab("overdue")}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 font-semibold transition ${
            activeTab === "overdue"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-indigo-600"
          }`}
        >
          <Clock size={18} />
          Overdue Books ({filteredRecords.length})
        </button>

        <button
          onClick={() => setActiveTab("penalties")}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 font-semibold transition ${
            activeTab === "penalties"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-indigo-600"
          }`}
        >
          <Wallet size={18} />
          Penalty Payments
        </button>
      </div>

      {/* FILTERS */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Input
          prefix={<Search size={16} className="text-slate-400" />}
          placeholder="Search by student, ID or book..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="!h-10 !rounded-lg lg:max-w-sm"
          allowClear
        />

        <div className="flex flex-col gap-3 sm:flex-row">
          {activeTab === "overdue" && (
            <Select
              value={classFilter}
              onChange={setClassFilter}
              options={classOptions}
              className="min-w-[200px]"
            />
          )}

          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            className="min-w-[150px]"
            options={[
              { value: "all", label: "All Status" },
              ...(activeTab === "overdue"
                ? [
                    {
                      value: "pending",
                      label: "Pending",
                    },
                    {
                      value: "paid",
                      label: "Paid",
                    },
                    {
                      value: "noPenalty",
                      label: "No Penalty",
                    },
                  ]
                : [
                    {
                      value: "pending",
                      label: "Unpaid",
                    },
                    {
                      value: "paid",
                      label: "Paid",
                    },
                  ]),
            ]}
          />
        </div>
      </div>

      {/* ERROR */}
      {error && <Alert type="error" showIcon message={error} />}

      {/* TABLE */}
      <Card bordered={false} className="overflow-hidden !rounded-2xl shadow-sm">
        <div className="overflow-x-auto">
          <Table
            className="overdue-table"
            columns={activeTab === "overdue" ? overdueColumns : penaltyColumns}
            dataSource={paginatedData}
            rowKey={(record) => record._id}
            loading={loading}
            pagination={false}
            scroll={{ x: 1000 }}
            locale={{
              emptyText:
                activeTab === "overdue"
                  ? "No overdue books found!"
                  : "No penalty records found!",
            }}
          />
        </div>

        {/* PAGINATION */}
        <div className="mt-5 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row">
          <p className="text-sm text-slate-500">
            Showing {currentData.length === 0 ? 0 : (page - 1) * pageSize + 1}{" "}
            to {Math.min(page * pageSize, currentData.length)} of{" "}
            {currentData.length} records
          </p>

          <Pagination
            current={page}
            pageSize={pageSize}
            total={currentData.length}
            showSizeChanger
            pageSizeOptions={["5", "10", "20"]}
            onChange={(newPage, newPageSize) => {
              setPage(newPage);
              setPageSize(newPageSize);
            }}
            size="small"
          />
        </div>
      </Card>

      {/* ASSIGN PENALTY MODAL */}
      <Modal
        title="Assign Penalty"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleAssignPenalty}
        okText="Assign Penalty"
        confirmLoading={submitting}
        destroyOnClose
      >
        {selectedRecord && (
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Student</p>

              <p className="font-semibold text-slate-900">
                {selectedRecord.student?.name}
              </p>

              <p className="text-sm text-slate-500">
                {selectedRecord.student?.studentId}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Book</p>

              <p className="font-semibold text-slate-900">
                {selectedRecord.book?.title}
              </p>
            </div>

            <div className="rounded-xl bg-rose-50 p-4">
              <p className="text-sm text-rose-600">Days Overdue</p>

              <p className="font-bold text-rose-700">
                {getDaysOverdue(selectedRecord)} days
              </p>
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Penalty Amount (₹)
              </label>

              <Input
                type="number"
                min={1}
                value={penaltyAmount}
                onChange={(e) => setPenaltyAmount(e.target.value)}
              />

              <p className="mt-1 text-xs text-slate-500">
                Suggested amount: ₹
                {getDaysOverdue(selectedRecord) * FINE_PER_DAY}
              </p>
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Remarks (Optional)
              </label>

              <Input.TextArea
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Add penalty remarks..."
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default OverdueBooks;
