
import { TrendingUp } from "lucide-react";

const StatCard = ({
  title,
  value,
  icon: Icon,
  color = "indigo",
  subtitle = "Library statistics"
}) => {
  const colors = {
    indigo: "bg-indigo-50 text-indigo-600",
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    orange: "bg-orange-50 text-orange-600",
    red: "bg-rose-50 text-rose-600",
    purple: "bg-purple-50 text-purple-600"
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          
          <p className="text-sm font-medium text-black">
            {title}
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value ?? 0}
          </h2>

          {/* <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
            <TrendingUp size={14} />
            {subtitle}
          </p> */}
        </div>

        <div className={`rounded-xl p-3 ${colors[color] || colors.indigo}`}>
          {Icon && <Icon size={25} />}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
