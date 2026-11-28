import { useEffect, useState } from "react";
import { History, CheckCircle2 } from "lucide-react";
import api from "../../services/api";

const MyHistory = () => {
  const [records, setRecords] = useState([]);

  useEffect(() => {
    api
      .get("/library/borrow/my")
      .then((response) => {
        setRecords(
          response.data.filter((record) => record.status === "returned"),
        );
      })
      .catch(console.error);
  }, []);

  return (
    <div className="space-y-7">
      <div className="surface-card">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <History size={22} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Completed Returns</h2>
            <p className="text-xs text-slate-400">
              {records.length} returned books
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead>
              <tr className="border-b border-blue-700 bg-blue-600 text-s font-bold uppercase text-white">
                <th className="p-4">Book</th>
                <th className="p-4">Author</th>
                <th className="p-4">Issue Date</th>
                <th className="p-4">Return Date</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>

            <tbody>
              {records.map((record) => (
                <tr
                  key={record._id}
                  className="border-b border-slate-100 text-sm"
                >
                  <td className="p-4 font-semibold">{record.book?.title}</td>
                  <td className="p-4 text-slate-500">{record.book?.author}</td>
                  <td className="p-4">
                    {new Date(record.issueDate).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    {new Date(record.returnDate).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <span className="status-badge gap-1 bg-emerald-100 text-emerald-700">
                      <CheckCircle2 size={13} />
                      Returned
                    </span>
                  </td>
                </tr>
              ))}

              {records.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-slate-400">
                    No return history available.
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

export default MyHistory;
