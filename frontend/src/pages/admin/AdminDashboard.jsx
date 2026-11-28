import { useEffect, useState } from "react";
import dashboardBg from "../../assets/Allpage-bg.png";

import {
  Library,
  Users,
  BookOpen,
  BookCheck,
  AlertTriangle,
  ClipboardList,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import api from "../../services/api";
import StatCard from "../../components/StatCard";

// Dynamic category color generator
const getCategoryColor = (categoryName) => {
  const name = String(categoryName || "Uncategorized");

  let hash = 0;

  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
    hash |= 0;
  }

  const hue = Math.abs(hash) % 360;
  const saturation = 65 + (Math.abs(hash >> 8) % 20);
  const lightness = 48 + (Math.abs(hash >> 16) % 10);

  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
};

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/library/dashboard/admin");
        setData(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load dashboard"
        );
      }
    };

    fetchDashboard();
  }, []);

  // Error state
  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
        {error}
      </div>
    );
  }

  // Loading state
  if (!data) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  const stats = data.statistics;

  // Statistic cards
  const cards = [
    {
      title: "Total Books",
      value: stats.totalBooks,
      icon: Library,
      color: "indigo",
    },
    {
      title: "Total Students",
      value: stats.totalStudents,
      icon: Users,
      color: "blue",
    },
    {
      title: "Available Books",
      value: stats.availableBooks,
      icon: BookOpen,
      color: "green",
    },
    {
      title: "Issued Books",
      value: stats.issuedBooks,
      icon: BookCheck,
      color: "purple",
    },
    {
      title: "Pending Requests",
      value: stats.pendingRequests,
      icon: ClipboardList,
      color: "orange",
    },
    {
      title: "Overdue Books",
      value: stats.overdueBooks,
      icon: AlertTriangle,
      color: "red",
    },
  ];

  // Monthly borrowing chart data
  const months = data.monthlyStats.map((item) => ({
    month: `${item._id.month}/${item._id.year}`,
    issued: item.issued,
    returned: item.returned,
  }));

  // Category chart data
  const categories = data.categoryStats.map((item) => ({
    name: item._id || "Uncategorized",
    value: item.count,
  }));

  // Total books in all categories
  const totalCategoryBooks = categories.reduce(
    (total, item) => total + item.value,
    0
  );

  return (
    <div className="space-y-6 rounded-2xl bg-cover bg-center bg-fixed p-4 sm:p-6">

      {/* DASHBOARD HEADER */}
     
      {/* TWO COMPACT CHART BOXES */}
      <div className="mx-auto grid w-full !max-w-[1100px] grid-cols-1 gap-13 xl:grid-cols-2">

        {/* BOX 1: BOOKS BY CATEGORY */}
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">

          {/* HEADER */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-black-900">
                Books by Category
              </h3>
            </div>

            <span className="shrink-0 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white">
              {categories.length} Categories
            </span>
          </div>

          {/* CHART CONTENT */}
          {categories.length > 0 ? (
            <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">

              {/* DONUT CHART */}
              <div className="relative h-[190px] w-full shrink-0 sm:w-[45%]">

                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>

                    <Pie
                      data={categories}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {categories.map((item) => (
                        <Cell
                          key={item.name}
                          fill={getCategoryColor(item.name)}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value, name) => [
                        `${value} Books`,
                        name,
                      ]}
                      contentStyle={{
                        borderRadius: "10px",
                        border: "1px solid #E2E8F0",
                        boxShadow: "0 4px 15px rgba(0,0,0,0.06)",
                        fontSize: "12px",
                      }}
                    />

                  </PieChart>
                </ResponsiveContainer>

                {/* CENTER TOTAL */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

                  <span className="text-[11px] font-medium text-slate-600">
                    Total Books
                  </span>

                  <span className="mt-1 text-2xl font-bold text-slate-900">
                    {totalCategoryBooks}
                  </span>

                </div>
              </div>

              {/* CATEGORY DETAILS */}
              <div className="w-full flex-1 space-y-1">

                {categories.map((item) => {
                  const percentage =
                    totalCategoryBooks > 0
                      ? (item.value / totalCategoryBooks) * 100
                      : 0;

                  const categoryColor = getCategoryColor(item.name);

                  return (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-2 rounded-lg px-2 py-2 transition hover:bg-slate-50"
                    >

                      {/* CATEGORY NAME */}
                      <div className="flex min-w-0 items-center gap-2">

                        <span
                          className="h-3 w-3 shrink-0 rounded-sm"
                          style={{
                            backgroundColor: categoryColor,
                          }}
                        />

                        <span className="truncate text-xs font-medium text-slate-700">
                          {item.name}
                        </span>

                      </div>

                      {/* BOOK COUNT AND PERCENTAGE */}
                      <div className="flex shrink-0 items-center gap-2">

                        <span className="whitespace-nowrap text-xs font-bold text-slate-800">
                          {item.value} Books
                        </span>

                        <span className="min-w-[36px] border-l border-slate-200 pl-2 text-right text-xs font-bold text-slate-600">
                          {percentage.toFixed(0)}%
                        </span>

                      </div>

                    </div>
                  );
                })}

              </div>

            </div>
          ) : (
            <div className="flex min-h-[220px] items-center justify-center text-sm text-slate-400">
              No category data available
            </div>
          )}

        </div>

        {/* BOX 2: MONTHLY BORROWING ACTIVITY */}
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">

          {/* HEADER */}
          <div className="mb-3">
            <h3 className="text-base font-bold text-black-900">
              Monthly Borrowing Activity
            </h3>
          </div>

          {/* BAR CHART */}
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={months}
              margin={{
                top: 5,
                right: 8,
                left: -18,
                bottom: 5,
              }}
              barGap={8}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E2E8F0"
              />

              <XAxis
                dataKey="month"
                tick={{ fill: "#64748b", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                dy={8}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fill: "#64748b", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #E2E8F0",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.06)",
                  fontSize: "12px",
                }}
              />

              <Legend
                verticalAlign="top"
                align="right"
                iconType="circle"
                wrapperStyle={{
                  paddingBottom: "10px",
                  fontSize: "11px",
                }}
              />

              <Bar
                dataKey="issued"
                name="Books Issued"
                fill="#6366F1"
                radius={[5, 5, 0, 0]}
                maxBarSize={35}
              />

              <Bar
                dataKey="returned"
                name="Books Returned"
                fill="#14B8A6"
                radius={[5, 5, 0, 0]}
                maxBarSize={35}
              />

            </BarChart>
          </ResponsiveContainer>

        </div>

      </div>

      {/* LIBRARY STATISTICS */}
      <div>

        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900">
            Library Statistics
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <StatCard key={card.title} {...card} />
          ))}
        </div>

      </div>

    </div>
  );
};

export default AdminDashboard;