import { useState } from "react";
import { Card, Button, Tag } from "antd";

import {
  BookOpen,
  CheckCircle2,
} from "lucide-react";

const BookCard = ({ book, onRequest, requestStatus }) => {
  const [requesting, setRequesting] = useState(false);

  const title = book.title || "Untitled Book";
  const author = book.author || "Unknown Author";
  const category = book.category || "General";

  const availableCopies =
    book.availableCopies ??
    book.copiesAvailable ??
    book.quantity ??
    0;

  const image =
    book.coverImage ||
    book.imageUrl ||
    book.image ||
    book.thumbnail ||
    "";

  const activeStatuses = ["pending", "approved", "issued"];

  const hasActiveRequest = activeStatuses.includes(requestStatus);

  const handleRequest = async () => {
    try {
      setRequesting(true);
      await onRequest(book._id);
    } finally {
      setRequesting(false);
    }
  };

  // STATUS LABEL
  const getStatusLabel = () => {
    switch (requestStatus) {
      case "pending":
        return "Request Pending";

      case "approved":
        return "Approved";

      case "issued":
        return "Borrowed";

      case "rejected":
        return "Rejected";

      case "cancelled":
        return "Cancelled";

      default:
        return "Request Book";
    }
  };

  // BUTTON TYPE
  const getButtonType = () => {
    switch (requestStatus) {
      case "pending":
      case "approved":
      case "issued":
        return "default";

      default:
        return "primary";
    }
  };

  // STATUS COLOR
  const getStatusColor = () => {
    switch (requestStatus) {
      case "pending":
        return "orange";

      case "approved":
        return "green";

      case "issued":
        return "blue";

      case "rejected":
        return "red";

      case "cancelled":
        return "default";

      default:
        return "purple";
    }
  };

  return (
    <Card
      hoverable
      className="group h-full overflow-hidden !rounded-xl !border-slate-200 !shadow-sm transition-all duration-300 hover:!shadow-md"
      styles={{
        body: {
          padding: 0,
          height: "100%",
        },
      }}
    >
      <div className="flex h-full flex-col">

        {/* BOOK IMAGE */}
        <div className="relative h-[180px] w-full overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-3">

          {/* CATEGORY */}
          <div className="absolute left-3 top-3 z-10">
            <Tag
              color="purple"
              className="!m-0 !rounded-full !border-0 !px-3 !py-1 !text-xs !font-medium !shadow-sm"
            >
              {category}
            </Tag>
          </div>

          {/* IMAGE */}
          {image ? (
            <img
              src={image}
              alt={title}
              className="h-full w-full rounded-md object-contain transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-indigo-300">
              <BookOpen size={45} />

              <span className="text-xs font-medium">
                Book Cover
              </span>
            </div>
          )}

          {/* IMAGE OVERLAY */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/[0.03] to-transparent" />
        </div>

        {/* BOOK DETAILS */}
        <div className="flex flex-1 flex-col p-3">

          {/* TITLE */}
          <h3
            title={title}
            className="line-clamp-1 text-sm font-semibold text-slate-900 sm:text-base"
          >
            {title}
          </h3>

          {/* AUTHOR */}
          <p
            title={author}
            className="mt-1 line-clamp-1 text-xs text-slate-500 sm:text-sm"
          >
            By {author}
          </p>

          {/* DIVIDER */}
          <div className="my-3 border-t border-slate-100" />

          {/* AVAILABILITY */}
          <div className="mb-3 flex items-center justify-between gap-2">

            <span className="text-xs text-slate-500 sm:text-sm">
              Availability
            </span>

            <div
              className={`flex items-center gap-1 text-xs font-medium sm:text-sm ${
                availableCopies > 0
                  ? "text-emerald-600"
                  : "text-rose-600"
              }`}
            >
              {availableCopies > 0 && (
                <CheckCircle2 size={15} />
              )}

              <span>
                {availableCopies > 0
                  ? `${availableCopies} ${
                      availableCopies === 1
                        ? "Copy"
                        : "Copies"
                    }`
                  : "Unavailable"}
              </span>
            </div>
          </div>

          {/* REQUEST STATUS */}
          {requestStatus && (
            <div className="mb-2">
              <Tag
                color={getStatusColor()}
                className="!rounded-full !px-2 !py-1 !text-xs"
              >
                {getStatusLabel()}
              </Tag>
            </div>
          )}

          {/* REQUEST BUTTON */}
          <div className="mt-auto">
            <Button
              type={getButtonType()}
              block
              size="middle"
              loading={requesting}
              disabled={
                availableCopies <= 0 ||
                hasActiveRequest
              }
              onClick={handleRequest}
              className="!h-9 !rounded-lg !text-sm !font-semibold !shadow-none"
            >
              {hasActiveRequest
                ? getStatusLabel()
                : availableCopies > 0
                  ? requestStatus === "rejected" ||
                    requestStatus === "cancelled"
                    ? "Request Again"
                    : "Request Book"
                  : "Unavailable"}
            </Button>
          </div>

        </div>
      </div>
    </Card>
  );
};

export default BookCard;