
import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import bookBanner from "../../assets/reques-banner.png";

import {
  Card,
  Table,
  Tag,
  Button,
  Typography,
  Space,
  Alert,
  Empty,
  Popconfirm,
  Statistic,
  Row,
  Col,
  Tooltip,
  Pagination,
  Select,
} from "antd";

import {
  BookOutlined,
  ReloadOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CalendarOutlined,
  HistoryOutlined,
} from "@ant-design/icons";

import api from "../../services/api";

const { Title, Text } = Typography;

const MyRequests = () => {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);

  // FILTER + PAGINATION + SORT
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 5;

  // FETCH REQUESTS
  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/library/requests/my");

      setRequests(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error(err);
      setError("Unable to load requests. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // CANCEL REQUEST
  const cancelRequest = async (id) => {
    try {
      setCancellingId(id);
      setError("");

      await api.patch(`/library/requests/${id}/cancel`);

      await fetchRequests();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to cancel request"
      );
    } finally {
      setCancellingId(null);
    }
  };

  // REQUEST COUNTS
  const pendingRequests = requests.filter(
    (r) => r.status?.toLowerCase() === "pending"
  ).length;

  const approvedRequests = requests.filter(
    (r) => r.status?.toLowerCase() === "approved"
  ).length;

  const issuedRequests = requests.filter(
    (r) => r.status?.toLowerCase() === "issued"
  ).length;

  // FILTER REQUESTS
  const filteredRequests = requests.filter((request) => {
    if (statusFilter === "all") return true;

    return request.status?.toLowerCase() === statusFilter;
  });

  // SORT REQUESTS
  const sortedRequests = [...filteredRequests].sort((a, b) => {
    const dateA = new Date(a.createdAt || 0).getTime();
    const dateB = new Date(b.createdAt || 0).getTime();

    return sortOrder === "newest"
      ? dateB - dateA
      : dateA - dateB;
  });

  // PAGINATION
  const paginatedRequests = sortedRequests.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // STATUS TAG
  const getStatusTag = (status) => {
    const statusColors = {
      issued: "success",
      approved: "processing",
      pending: "warning",
      rejected: "error",
      cancelled: "default",
    };

    return (
      <Tag
        color={statusColors[status?.toLowerCase()] || "default"}
        style={{
          borderRadius: 20,
          padding: "4px 12px",
          fontWeight: 600,
          border: "none",
        }}
      >
        {status || "Unknown"}
      </Tag>
    );
  };

  // TABLE COLUMNS
  const columns = [
    {
      title: "#",
      key: "index",
      width: 65,
      align: "center",
      render: (_, __, index) => (
        <Text strong style={{ color: "#64748b" }}>
          {(currentPage - 1) * pageSize + index + 1}
        </Text>
      ),
    },

    {
      title: "BOOK DETAILS",
      key: "book",
      width: 280,
      render: (_, record) => (
        <Space size={12} align="center">
          <div
            style={{
              width: 42,
              height: 42,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#eef2ff",
              borderRadius: 12,
              color: "#2563eb",
              flexShrink: 0,
            }}
          >
            <BookOpen size={21} strokeWidth={1.8} />
          </div>

          <div style={{ minWidth: 0 }}>
            <Text
              strong
              style={{
                display: "block",
                color: "#0f172a",
                fontWeight: 600,
                fontSize: 14,
              }}
            >
              {record.book?.title || "Book unavailable"}
            </Text>
          </div>
        </Space>
      ),
    },

    {
      title: "AUTHOR",
      dataIndex: ["book", "author"],
      key: "author",
      width: 170,
      render: (author) => (
        <Text style={{ color: "#475569" }}>
          {author || "Unknown"}
        </Text>
      ),
    },

    {
      title: "REQUEST DATE",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 180,
      render: (date) => (
        <Space size={7}>
          <CalendarOutlined style={{ color: "#94a3b8" }} />

          <Text style={{ color: "#475569" }}>
            {date
              ? new Date(date).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "N/A"}
          </Text>
        </Space>
      ),
    },

    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      width: 140,
      render: (status) => getStatusTag(status),
    },

    {
      title: "ACTION",
      key: "action",
      width: 130,
      align: "center",
      render: (_, record) =>
        record.status?.toLowerCase() === "pending" ? (
          <Popconfirm
            title="Cancel Book Request?"
            description="Are you sure you want to cancel this request?"
            onConfirm={() => cancelRequest(record._id)}
            okText="Yes, Cancel"
            cancelText="Keep Request"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="Cancel this request">
              <Button
                danger
                type="text"
                size="middle"
                icon={<CloseCircleOutlined />}
                loading={cancellingId === record._id}
              >
                Cancel
              </Button>
            </Tooltip>
          </Popconfirm>
        ) : (
          <Text type="secondary">—</Text>
        ),
    },
  ];

  return (
    <div className="space-y-6">

      {/* PROFESSIONAL BANNER */}
     
<div
  className="relative mb-6 h-[180px] overflow-hidden rounded-2xl bg-cover bg-center"
  style={{
    backgroundImage: `url(${bookBanner})`,
  }}
>
  <div className="absolute inset-0 bg-gradient-to-r from-blue-950/80 via-blue-900/50 to-transparent"></div>

  <div className="relative z-10 flex h-full flex-col justify-center px-8">
    <h1 className="text-3xl font-bold text-white">
      Book Requests
    </h1>
  </div>
</div>

      {/* ERROR */}
      {error && (
        <Alert
          message={error}
          type="error"
          showIcon
          closable
        />
      )}

      {/* STATISTICS CARDS - TOTAL CARD REMOVED */}
      <Row gutter={[16, 16]}>

        {/* PENDING */}
        <Col xs={24} sm={12} xl={8}>
          <Card
            bordered={false}
            style={{
              borderRadius: 18,
              boxShadow: "0 4px 14px rgba(249,115,22,0.06)",
              border: "1px solid #ffedd5",
            }}
          >
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-500">
                <ClockCircleOutlined style={{ fontSize: 25 }} />
              </div>

              <div>
                <Text strong style={{ color: "#172554" }}>
                  Pending Requests
                </Text>

                <Statistic
                  value={pendingRequests}
                  valueStyle={{
                    fontSize: 28,
                    fontWeight: 700,
                    color: "#172554",
                  }}
                />
              </div>
            </div>
          </Card>
        </Col>

        {/* APPROVED */}
        <Col xs={24} sm={12} xl={8}>
          <Card
            bordered={false}
            style={{
              borderRadius: 18,
              boxShadow: "0 4px 14px rgba(16,185,129,0.06)",
              border: "1px solid #d1fae5",
            }}
          >
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                <CheckCircleOutlined style={{ fontSize: 25 }} />
              </div>

              <div>
                <Text strong style={{ color: "#172554" }}>
                  Approved Requests
                </Text>

                <Statistic
                  value={approvedRequests}
                  valueStyle={{
                    fontSize: 28,
                    fontWeight: 700,
                    color: "#172554",
                  }}
                />

              
              </div>
            </div>
          </Card>
        </Col>

        {/* BORROWED */}
        <Col xs={24} sm={12} xl={8}>
          <Card
            bordered={false}
            style={{
              borderRadius: 18,
              boxShadow: "0 4px 14px rgba(124,58,237,0.06)",
              border: "1px solid #ddd6fe",
            }}
          >
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
                <BookOutlined style={{ fontSize: 25 }} />
              </div>

              <div>
                <Text strong style={{ color: "#172554" }}>
                  Borrowed Books
                </Text>

                <Statistic
                  value={issuedRequests}
                  valueStyle={{
                    fontSize: 28,
                    fontWeight: 700,
                    color: "#172554",
                  }}
                />
{/* 
                <Text type="secondary">
                  Currently issued
                </Text> */}
              </div>
            </div>
          </Card>
        </Col>

      </Row>

      {/* REQUEST HISTORY */}
      <Card
        bordered={false}
        style={{
          borderRadius: 20,
          boxShadow: "0 8px 24px rgba(15,23,42,0.05)",
          border: "1px solid #e8eef8",
          overflow: "hidden",
        }}
        styles={{
          body: {
            padding: 0,
          },
        }}
      >

        {/* HEADER + FILTER + SORT */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-6">

          {/* TITLE */}
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ClockCircleOutlined style={{ fontSize: 23 }} />
            </div>

            <div>
              <Title
                level={4}
                style={{
                  margin: 0,
                  color: "#172554",
                  fontWeight: 700,
                }}
              >
                Request History
              </Title>

              <Text type="secondary">
                Review all your submitted book requests.
              </Text>
            </div>
          </div>

          {/* FILTER + SORT */}
          <Space wrap size={12}>

            {/* STATUS FILTER */}
            <Select
              value={statusFilter}
              onChange={(value) => {
                setStatusFilter(value);
                setCurrentPage(1);
              }}
              style={{ width: 145 }}
              options={[
                { label: "All Status", value: "all" },
                { label: "Pending", value: "pending" },
                { label: "Approved", value: "approved" },
                { label: "Issued", value: "issued" },
                { label: "Rejected", value: "rejected" },
                { label: "Cancelled", value: "cancelled" },
              ]}
            />

            {/* SORT */}
            <Select
              value={sortOrder}
              onChange={(value) => {
                setSortOrder(value);
                setCurrentPage(1);
              }}
              style={{ width: 145 }}
              options={[
                { label: "Newest First", value: "newest" },
                { label: "Oldest First", value: "oldest" },
              ]}
            />

          </Space>
        </div>

        {/* TABLE */}
        <div className="px-3 pb-2 sm:px-5">
          <Table
            className="custom-request-table"
            columns={columns}
            dataSource={paginatedRequests}
            rowKey="_id"
            loading={loading}
            pagination={false}
            scroll={{ x: 900 }}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={
                    <div>
                      <Text strong style={{ display: "block" }}>
                        No book requests found
                      </Text>

                      <Text type="secondary">
                        Your book requests will appear here.
                      </Text>
                    </div>
                  }
                />
              ),
            }}
          />
        </div>

        {/* PAGINATION */}
        {sortedRequests.length > 0 && (
          <div className="flex flex-col justify-between gap-4 border-t border-slate-100 px-5 py-5 sm:flex-row sm:items-center">

            <Text type="secondary">
              Showing{" "}
              {(currentPage - 1) * pageSize + 1} -{" "}
              {Math.min(currentPage * pageSize, sortedRequests.length)}{" "}
              of {sortedRequests.length} requests
            </Text>

            <Pagination
              current={currentPage}
              pageSize={pageSize}
              total={sortedRequests.length}
              onChange={(page) => setCurrentPage(page)}
              showSizeChanger={false}
              showTotal={() => null}
              simple
            />
          </div>
        )}

      </Card>
    </div>
  );
};

export default MyRequests;
