
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Card,
  Row,
  Col,
  Statistic,
  Button,
  Alert,
  Table,
  Tag,
  Space,
  Typography,
  Tooltip,
  message,
  Input,
  Select,
  Pagination,
  Modal,
  Divider,
} from "antd";

import {
  BookCheck,
  CheckCircle2,
  Clock,
  XCircle,
  Check,
  X,
  Search,
  Filter,
  Eye,
  BookOpen,
  User,
  CalendarDays,
} from "lucide-react";

import bookBanner from "../../assets/reques-banner.png";
import api from "../../services/api";

const { Title, Text } = Typography;

const BookRequests = () => {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingId, setLoadingId] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);

  // =====================================
  // FETCH REQUESTS
  // =====================================

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/library/requests");

      setRequests(
        Array.isArray(response.data)
          ? response.data
          : response.data.requests || []
      );
    } catch (err) {
      console.error("Fetch requests error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load book requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // =====================================
  // STATISTICS
  // =====================================

  const stats = useMemo(() => {
    const total = requests.length;

    const approved = requests.filter((r) =>
      ["approved", "issued"].includes(
        String(r.status).toLowerCase()
      )
    ).length;

    const pending = requests.filter(
      (r) => String(r.status).toLowerCase() === "pending"
    ).length;

    const rejectedCancelled = requests.filter((r) =>
      ["rejected", "cancelled"].includes(
        String(r.status).toLowerCase()
      )
    ).length;

    return {
      total,
      approved,
      pending,
      rejectedCancelled,
    };
  }, [requests]);

  // =====================================
  // APPROVE / REJECT REQUEST
  // =====================================

  const updateRequest = async (id, action) => {
    try {
      setLoadingId(id);
      setError("");

      const response = await api.patch(
        `/library/requests/${id}/${action}`,
        {
          adminNote:
            action === "approve"
              ? "Request approved by admin."
              : "Request rejected by admin.",
        }
      );

      message.success(
        response.data.message ||
          `Request ${action}d successfully.`
      );

      await fetchRequests();
    } catch (err) {
      console.error(`${action} request error:`, err);

      message.error(
        err.response?.data?.message ||
          `Unable to ${action} request.`
      );
    } finally {
      setLoadingId("");
    }
  };

  // =====================================
  // ISSUE BOOK
  // =====================================

  const issueBook = async (id) => {
    try {
      setLoadingId(id);

      const response = await api.post(
        `/library/borrow/issue/${id}`
      );

      message.success(
        response.data.message || "Book issued successfully."
      );

      await fetchRequests();
    } catch (err) {
      console.error("Issue book error:", err);

      message.error(
        err.response?.data?.message ||
          "Unable to issue book."
      );
    } finally {
      setLoadingId("");
    }
  };

  // =====================================
  // DATE FORMAT
  // =====================================

  const formatDate = (date) => {
    return date
      ? new Date(date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "-";
  };

  // =====================================
  // STATUS TAG
  // =====================================

  const getStatusTag = (status) => {
    const value = String(status || "").toLowerCase();

    const config = {
      pending: {
        color: "blue",
        label: "Pending",
      },
      approved: {
        color: "green",
        label: "Approved",
      },
      issued: {
        color: "success",
        label: "Issued",
      },
      rejected: {
        color: "red",
        label: "Rejected",
      },
      cancelled: {
        color: "default",
        label: "Cancelled",
      },
    };

    const item = config[value];

    return (
      <Tag
        color={item?.color || "default"}
        className="!rounded-full !px-3 !py-1 !font-medium"
      >
        {item?.label || value || "Unknown"}
      </Tag>
    );
  };

  // =====================================
  // FILTER REQUESTS
  // =====================================

  const filteredRequests = useMemo(() => {
    return requests.filter((record) => {
      const studentName = (
        record.student?.name || ""
      ).toLowerCase();

      const studentId = (
        record.student?.studentId || ""
      ).toLowerCase();

      const bookName = (
        record.book?.title || "Book unavailable"
      ).toLowerCase();

      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        studentName.includes(searchValue) ||
        studentId.includes(searchValue) ||
        bookName.includes(searchValue);

      const matchesStatus =
        statusFilter === "all" ||
        String(record.status).toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [requests, search, statusFilter]);

  // =====================================
  // PAGINATION
  // =====================================

  const paginatedRequests = filteredRequests.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  // =====================================
  // OPEN VIEW MODAL
  // =====================================

  const handleView = (record) => {
    setSelectedRequest(record);
    setViewModalOpen(true);
  };

  // =====================================
  // TABLE COLUMNS
  // =====================================

  const columns = [
    {
      title: "#",
      key: "index",
      width: 60,
      render: (_, __, index) =>
        (page - 1) * pageSize + index + 1,
    },

    {
      title: "STUDENT",
      key: "student",
      width: 180,
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
            <User size={18} />
          </div>

          <div>
            <Text strong className="!text-slate-800">
              {record.student?.name || "Unknown Student"}
            </Text>
          </div>
        </div>
      ),
    },

    {
      title: "STUDENT ID",
      key: "studentId",
      width: 130,
      render: (_, record) => (
        <Text className="!text-slate-600">
          {record.student?.studentId || "-"}
        </Text>
      ),
    },

    {
      title: "BOOK",
      key: "book",
      width: 200,
      render: (_, record) => (
        <div className="flex items-center gap-2">
          <BookOpen
            size={17}
            className="shrink-0 text-violet-600"
          />

          <Text className="!text-slate-700">
            {record.book?.title || "Book unavailable"}
          </Text>
        </div>
      ),
    },

    {
      title: "REQUEST DATE",
      key: "requestDate",
      width: 140,
      render: (_, record) => (
        <Text className="!text-slate-600">
          {formatDate(record.createdAt)}
        </Text>
      ),
    },

    {
      title: "DUE DATE",
      key: "dueDate",
      width: 140,
      render: (_, record) => (
        <Text className="!text-slate-600">
          {formatDate(record.dueDate)}
        </Text>
      ),
    },

    {
      title: "STATUS",
      key: "status",
      width: 130,
      render: (_, record) =>
        getStatusTag(record.status),
    },

    {
      title: "ACTIONS",
      key: "actions",
      width: 220,
      render: (_, record) => {
        const status = String(
          record.status || ""
        ).toLowerCase();

        const isProcessing = loadingId === record._id;

        // Pending requests
        if (status === "pending") {
          return (
            <Space size={8} wrap>
              <Tooltip title="Approve request">
                <Button
                  type="primary"
                  size="small"
                  icon={<Check size={14} />}
                  loading={isProcessing}
                  disabled={!!loadingId && !isProcessing}
                  onClick={() =>
                    updateRequest(record._id, "approve")
                  }
                  style={{
                    background: "#16A34A",
                    borderColor: "#16A34A",
                  }}
                >
                  Approve
                </Button>
              </Tooltip>

              <Tooltip title="Reject request">
                <Button
                  danger
                  size="small"
                  icon={<X size={14} />}
                  loading={isProcessing}
                  disabled={!!loadingId && !isProcessing}
                  onClick={() =>
                    updateRequest(record._id, "reject")
                  }
                >
                  Reject
                </Button>
              </Tooltip>
            </Space>
          );
        }

        // Approved requests
        if (status === "approved") {
          return (
            <Button
              type="primary"
              size="small"
              icon={<BookCheck size={14} />}
              loading={isProcessing}
              disabled={!!loadingId && !isProcessing}
              onClick={() => issueBook(record._id)}
            >
              Issue Book
            </Button>
          );
        }

        // Issued requests
        if (status === "issued") {
          return (
            <Tag
              color="success"
              className="!rounded-full !px-3 !py-1"
            >
              <Check size={12} className="mr-1 inline" />
              Book Issued
            </Tag>
          );
        }

        // Rejected and cancelled requests
        if (
          status === "rejected" ||
          status === "cancelled"
        ) {
          return (
            <Button
              size="small"
              icon={<Eye size={14} />}
              onClick={() => handleView(record)}
              className="!rounded-lg"
            >
              View
            </Button>
          );
        }

        return "-";
      },
    },
  ];

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <div className="w-full min-w-0 space-y-6 pb-6">

      {/* PAGE HEADER */}
{/* PAGE HEADER BANNER */}

<div
  className="relative overflow-hidden rounded-2xl shadow-md"
  style={{
    backgroundImage: `url(${bookBanner})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    minHeight: "180px",
  }}
>
  {/* Overlay */}
  <div className="absolute inset-0 bg-gradient-to-r from-indigo-950/90 via-indigo-900/75 to-transparent"></div>

  {/* Content */}
  <div className="relative z-10 flex min-h-[180px] items-center gap-4 px-6 py-6 sm:px-8">
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-white backdrop-blur-sm">
      <BookCheck size={30} />
    </div>

    <div>
      <Title level={3} className="!mb-1 !text-white">
        Book Requests
      </Title>
    </div>
  </div>
</div>

      {/* ERROR */}

      {error && (
        <Alert
          message={error}
          type="error"
          showIcon
          closable
          onClose={() => setError("")}
        />
      )}

      {/* STATISTICS */}

      <Row gutter={[16, 16]}>

        {/* TOTAL */}

        <Col xs={24} sm={12} xl={6}>
          <Card
            className="h-full !rounded-2xl shadow-sm"
            bordered={false}
          >
            <div className="flex items-center justify-between">
              <div>
                <Text strong className="!text-slate-700">
                  Total Requests
                </Text>

                <Statistic
                  value={stats.total}
                  valueStyle={{
                    fontSize: 30,
                    fontWeight: 700,
                    color: "#0F172A",
                    marginTop: 8,
                  }}
                />
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                <BookCheck size={27} />
              </div>
            </div>
          </Card>
        </Col>

        {/* APPROVED */}

        <Col xs={24} sm={12} xl={6}>
          <Card
            className="h-full !rounded-2xl shadow-sm"
            bordered={false}
          >
            <div className="flex items-center justify-between">
              <div>
                <Text strong className="!text-slate-700">
                  Approved Requests
                </Text>

                <Statistic
                  value={stats.approved}
                  valueStyle={{
                    fontSize: 30,
                    fontWeight: 700,
                    color: "#0F172A",
                    marginTop: 8,
                  }}
                />
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={27} />
              </div>
            </div>
          </Card>
        </Col>

        {/* PENDING */}

        <Col xs={24} sm={12} xl={6}>
          <Card
            className="h-full !rounded-2xl shadow-sm"
            bordered={false}
          >
            <div className="flex items-center justify-between">
              <div>
                <Text strong className="!text-slate-700">
                  Pending Requests
                </Text>

                <Statistic
                  value={stats.pending}
                  valueStyle={{
                    fontSize: 30,
                    fontWeight: 700,
                    color: "#0F172A",
                    marginTop: 8,
                  }}
                />
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <Clock size={27} />
              </div>
            </div>
          </Card>
        </Col>

        {/* REJECTED / CANCELLED */}

        <Col xs={24} sm={12} xl={6}>
          <Card
            className="h-full !rounded-2xl shadow-sm"
            bordered={false}
          >
            <div className="flex items-center justify-between">
              <div>
                <Text strong className="!text-slate-700">
                  Rejected / Cancelled
                </Text>

                <Statistic
                  value={stats.rejectedCancelled}
                  valueStyle={{
                    fontSize: 30,
                    fontWeight: 700,
                    color: "#0F172A",
                    marginTop: 8,
                  }}
                />
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <XCircle size={27} />
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* REQUEST TABLE */}

      <Card
        bordered={false}
        className="!rounded-2xl shadow-sm"
        styles={{
          body: {
            padding: 0,
          },
        }}
      >
        {/* TABLE HEADER */}

        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">

          <Title
            level={4}
            className="!mb-0 !text-slate-900"
          >
            All Book Requests
          </Title>

          {/* SEARCH AND FILTER */}

          <div className="flex flex-col gap-3 sm:flex-row">

            <Input
              prefix={
                <Search
                  size={17}
                  className="text-slate-400"
                />
              }
              placeholder="Search by student, book or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              allowClear
              className="!h-10 !rounded-lg sm:!w-72"
            />

            <Select
              prefix={<Filter size={15} />}
              value={statusFilter}
              onChange={setStatusFilter}
              className="!min-w-[150px]"
              options={[
                { value: "all", label: "All Status" },
                { value: "pending", label: "Pending" },
                { value: "approved", label: "Approved" },
                { value: "issued", label: "Issued" },
                { value: "rejected", label: "Rejected" },
                { value: "cancelled", label: "Cancelled" },
              ]}
            />
          </div>
        </div>

        {/* TABLE */}

        <div className="w-full overflow-x-auto">
  <Table
    className="book-requests-table"
    columns={columns}
    dataSource={paginatedRequests}
    rowKey="_id"
    loading={loading}
    pagination={false}
    scroll={{ x: 1150 }}
    size="middle"
    locale={{
      emptyText: "No book requests found",
    }}
    rowClassName={() =>
      "transition-colors hover:bg-slate-50"
    }
  />
</div>

        {/* PAGINATION */}

        <div className="flex flex-col gap-4 border-t border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">

          <Text className="!text-slate-500">
            Showing{" "}
            {filteredRequests.length === 0
              ? 0
              : (page - 1) * pageSize + 1}{" "}
            to{" "}
            {Math.min(
              page * pageSize,
              filteredRequests.length
            )}{" "}
            of {filteredRequests.length} requests
          </Text>

          <Pagination
            current={page}
            pageSize={pageSize}
            total={filteredRequests.length}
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

      {/* VIEW REJECTED / CANCELLED MODAL */}

      <Modal
        title={
          <div className="flex items-center gap-2">
            <Eye size={20} className="text-violet-600" />
            <span>Request Details</span>
          </div>
        }
        open={viewModalOpen}
        onCancel={() => {
          setViewModalOpen(false);
          setSelectedRequest(null);
        }}
        footer={[
          <Button
            key="close"
            onClick={() => {
              setViewModalOpen(false);
              setSelectedRequest(null);
            }}
          >
            Close
          </Button>,
        ]}
        width={650}
      >
        {selectedRequest && (
          <div className="space-y-5">

            {/* STUDENT */}

            <div className="rounded-xl bg-blue-50 p-4">
              <div className="mb-3 flex items-center gap-2 text-blue-700">
                <User size={18} />

                <Text strong className="!text-blue-700">
                  Student Details
                </Text>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <Text type="secondary">
                    Student Name
                  </Text>

                  <p className="font-semibold text-slate-800">
                    {selectedRequest.student?.name ||
                      "Unknown Student"}
                  </p>
                </div>

                <div>
                  <Text type="secondary">
                    Student ID
                  </Text>

                  <p className="font-semibold text-slate-800">
                    {selectedRequest.student?.studentId ||
                      "-"}
                  </p>
                </div>
              </div>
            </div>

            {/* BOOK */}

            <div className="rounded-xl bg-violet-50 p-4">
              <div className="mb-3 flex items-center gap-2 text-violet-700">
                <BookOpen size={18} />

                <Text strong className="!text-violet-700">
                  Book Details
                </Text>
              </div>

              <div>
                <Text type="secondary">
                  Book Title
                </Text>

                <p className="font-semibold text-slate-800">
                  {selectedRequest.book?.title ||
                    "Book unavailable"}
                </p>
              </div>
            </div>

            {/* DATES */}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div className="rounded-xl bg-slate-50 p-4">
                <div className="mb-2 flex items-center gap-2">
                  <CalendarDays
                    size={17}
                    className="text-blue-600"
                  />

                  <Text strong>
                    Request Date
                  </Text>
                </div>

                <p className="font-semibold text-slate-800">
                  {formatDate(selectedRequest.createdAt)}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <div className="mb-2 flex items-center gap-2">
                  <CalendarDays
                    size={17}
                    className="text-rose-600"
                  />

                  <Text strong>
                    Due Date
                  </Text>
                </div>

                <p className="font-semibold text-slate-800">
                  {formatDate(selectedRequest.dueDate)}
                </p>
              </div>
            </div>

            {/* STATUS */}

            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
              <Text strong>
                Request Status
              </Text>

              {getStatusTag(selectedRequest.status)}
            </div>

            {/* REASON */}

            <div className="rounded-xl bg-rose-50 p-4">
              <Text
                strong
                className="!text-rose-700"
              >
                {String(selectedRequest.status).toLowerCase() ===
                "rejected"
                  ? "Rejection Reason"
                  : "Cancellation Details"}
              </Text>

              <p className="mt-2 text-slate-700">
                {selectedRequest.adminNote ||
                  selectedRequest.rejectionReason ||
                  selectedRequest.cancelReason ||
                  selectedRequest.reason ||
                  "No reason was provided."}
              </p>
            </div>

          </div>
        )}
      </Modal>
    </div>
  );
};

export default BookRequests;
